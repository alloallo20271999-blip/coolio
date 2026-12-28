"""Daily member check-in rewards, settled atomically in the existing ledger."""
from datetime import datetime
from zoneinfo import ZoneInfo

from psycopg.types.json import Jsonb

import auth_backend as db
from financial_policy import DAILY_CHECKIN_REWARD_FCFA
from withdrawals import available_balance

MOROCCO = ZoneInfo("Africa/Casablanca")


def _today_iso(cur):
    cur.execute("SELECT clock_timestamp() AS now")
    now = cur.fetchone()["now"]
    if not isinstance(now, datetime):
        raise db.AuthError(503, "Horloge serveur indisponible.")
    return now.astimezone(MOROCCO).date().isoformat()


def _account(cur, user_id):
    cur.execute(
        "SELECT id, is_banned, is_blocked FROM shineray_users WHERE id=%s FOR NO KEY UPDATE",
        (user_id,),
    )
    user = cur.fetchone()
    if not user or user["is_banned"] or user["is_blocked"]:
        raise db.AuthError(403, "Compte indisponible.")


def _state(cur, user_id, today_iso):
    cur.execute(
        """SELECT provider_reference, amount_fcfa
           FROM shineray_transactions
           WHERE user_id=%s AND kind='bonus' AND details->>'source'='checkin'""",
        (user_id,),
    )
    rows = cur.fetchall()
    today_ref = f"checkin:{user_id}:{today_iso}"
    checked_in_today = any(row["provider_reference"] == today_ref for row in rows)
    total_bonus = sum(int(row["amount_fcfa"]) for row in rows)
    return {
        "ok": True,
        "enabled": True,
        "reward_fcfa": DAILY_CHECKIN_REWARD_FCFA,
        "total_bonus_fcfa": total_bonus,
        "checkin_days": len(rows),
        "checked_in_today": checked_in_today,
        "today": today_iso,
        "balance_fcfa": available_balance(cur, user_id),
    }


def summary(user_id):
    with db.connect() as conn, conn.cursor() as cur:
        _account(cur, user_id)
        today_iso = _today_iso(cur)
        return _state(cur, user_id, today_iso)


def perform(user_id):
    with db.connect() as conn, conn.cursor() as cur:
        _account(cur, user_id)
        today_iso = _today_iso(cur)
        reference = f"checkin:{user_id}:{today_iso}"
        cur.execute(
            "SELECT amount_fcfa FROM shineray_transactions WHERE provider_reference=%s",
            (reference,),
        )
        prior = cur.fetchone()
        if prior:
            state = _state(cur, user_id, today_iso)
            return {
                **state,
                "already_checked_in": True,
                "amount_fcfa": int(prior["amount_fcfa"]),
            }
        cur.execute(
            """INSERT INTO shineray_transactions
               (user_id, kind, label, amount_fcfa, provider_reference, details)
               VALUES (%s, 'bonus', %s, %s, %s, %s)""",
            (
                user_id,
                "Bonus de pointage quotidien",
                DAILY_CHECKIN_REWARD_FCFA,
                reference,
                Jsonb({"source": "checkin", "checkin_date": today_iso}),
            ),
        )
        state = _state(cur, user_id, today_iso)
        return {
            **state,
            "already_checked_in": False,
            "amount_fcfa": DAILY_CHECKIN_REWARD_FCFA,
        }
