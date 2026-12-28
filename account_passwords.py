"""Individual account recovery; never change financial data or log credentials."""
import hmac
import secrets

import auth_backend as db


def validate(body):
    password = db._password_bytes(body.get("new_password"))
    confirmation = body.get("confirmation")
    if not isinstance(confirmation, str) or not hmac.compare_digest(
            password, confirmation.encode("utf-8")):
        raise ValueError("Les deux mots de passe doivent être identiques.")
    if body.get("confirmed") is not True:
        raise ValueError("Confirmez la réinitialisation et la déconnexion des sessions.")


def reset(cur, actor, uid, body, audit):
    validate(body)
    salt = secrets.token_bytes(16)
    digest = db._hash_password(body["new_password"], salt)
    cur.execute("SELECT id FROM shineray_users WHERE id=%s FOR UPDATE", (uid,))
    if not cur.fetchone():
        raise db.AuthError(404, "Utilisateur introuvable.")
    cur.execute("UPDATE shineray_users SET password_salt=%s,password_hash=%s WHERE id=%s",
                (salt, digest, uid))
    cur.execute("DELETE FROM shineray_sessions WHERE user_id=%s", (uid,))
    revoked = cur.rowcount
    audit(cur, actor, "user_password_reset", {"user_id": uid, "sessions_revoked": revoked})
    return {"ok": True, "sessions_revoked": revoked}
