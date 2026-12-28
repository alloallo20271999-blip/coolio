"""Durable SMS diagnostics only; deliberately independent of customer balances."""
import os
import re

from psycopg.types.json import Jsonb

import auth_backend as db


def receive(event):
    with db.connect() as conn, conn.cursor() as cursor:
        cursor.execute("SET LOCAL statement_timeout='5s'")
        cursor.execute("""
            INSERT INTO shineray_smsgate_events
              (device_id,event_id,webhook_id,event,message_id,sender,content,recipient,
               sim_number,message_received_at,raw_payload,payload_json,status)
            VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            ON CONFLICT DO NOTHING RETURNING id
        """, (event["device_id"], event["event_id"], event["webhook_id"], event["event"],
              event["message_id"], event["sender"], event["content"], event["recipient"],
              event["sim_number"], event["message_received_at"], event["raw_payload"],
              Jsonb(event["payload_json"]), event["status"]))
        if cursor.fetchone():
            return False
        cursor.execute("""
            UPDATE shineray_smsgate_events
            SET deliveries=deliveries+1,last_received_at=now()
            WHERE device_id=%s AND (event_id=%s OR
              (event='sms:received' AND %s='sms:received' AND message_id=%s))
        """, (event["device_id"], event["event_id"], event["event"], event["message_id"]))
        if cursor.rowcount != 1:
            # Never acknowledge a conflict that was not an identified stored duplicate.
            raise RuntimeError("Unresolved SMSGate duplicate")
        return True


def configuration():
    from smsgate_webhooks import signing_configured
    url = os.environ.get("SMSGATE_WEBHOOK_PUBLIC_URL", "")
    if not re.fullmatch(r"https://[^/?#\s]+/api/webhooks/smsgate", url):
        url = None
    return {"signingConfigured": signing_configured(), "webhookUrl": url,
            "method": "POST", "event": "sms:received", "testOnly": True}


def listing(cursor, query):
    view = query.get("view", "sms")
    after = query.get("before", "")
    if view not in {"sms", "all"} or (after and not re.fullmatch(r"[1-9][0-9]{0,17}", after)):
        raise ValueError("Filtre SMS invalide.")
    cursor.execute("""SELECT count(*) AS notifications,
        count(*) FILTER(WHERE event='sms:received') AS sms,
        coalesce(sum(deliveries-1),0) AS duplicates,
        max(received_at) FILTER(WHERE event='sms:received') AS last_sms_at
        FROM shineray_smsgate_events""")
    stats = cursor.fetchone()
    cursor.execute("""
        SELECT id,event,event_id,device_id,webhook_id,message_id,sender,content,recipient,
          sim_number,message_received_at,received_at,last_received_at,status,deliveries
        FROM shineray_smsgate_events
        WHERE (%s='all' OR event='sms:received') AND (%s::bigint IS NULL OR id<%s::bigint)
        ORDER BY id DESC LIMIT 26
    """, (view, int(after) if after else None, int(after) if after else None))
    rows = cursor.fetchall()
    return {"stats": stats, "events": rows[:25],
            "nextCursor": str(rows[24]["id"]) if len(rows) > 25 else None,
            "configuration": configuration()}


def detail(cursor, event_id):
    cursor.execute("""SELECT id,event,event_id,device_id,message_id,raw_payload,payload_json,status
        FROM shineray_smsgate_events WHERE id=%s""", (event_id,))
    result = cursor.fetchone()
    if not result:
        raise db.AuthError(404, "Notification introuvable.")
    return result
