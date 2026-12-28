"""Password reset rules without database access or customer credentials."""
import hashlib
import unittest
from unittest.mock import MagicMock

import account_passwords
import auth_backend as db


class AccountPasswordTests(unittest.TestCase):
    def body(self, **changes):
        return {"new_password": "isolated-new-password", "confirmation": "isolated-new-password",
                "confirmed": True, **changes}

    def test_invalid_values_do_not_touch_accounts(self):
        for changes in [
            {"new_password": "short"}, {"new_password": None},
            {"new_password": "a" * 257}, {"confirmation": "different"},
            {"confirmation": None}, {"confirmed": False}, {"confirmed": "true"},
        ]:
            with self.subTest(changes=changes):
                cur, audit = MagicMock(), MagicMock()
                with self.assertRaises(ValueError):
                    account_passwords.reset(cur, None, 123, self.body(**changes), audit)
                cur.execute.assert_not_called()
                audit.assert_not_called()

    def test_salted_hash_sessions_and_audit_are_scoped_to_target(self):
        salts = []
        for _ in range(2):
            cur, audit = MagicMock(), MagicMock()
            cur.fetchone.return_value = {"id": 123}
            cur.rowcount = 2
            result = account_passwords.reset(cur, None, 123, self.body(), audit)
            self.assertEqual(result, {"ok": True, "sessions_revoked": 2})
            self.assertEqual(cur.execute.call_count, 3)
            query, (salt, digest, uid) = cur.execute.call_args_list[1].args
            self.assertEqual(uid, 123)
            self.assertEqual(len(salt), 16)
            self.assertIn("password_salt", query)
            self.assertNotIn("phone", query)
            self.assertEqual(digest, hashlib.pbkdf2_hmac(
                "sha256", b"isolated-new-password", salt, db.PASSWORD_ITERATIONS))
            self.assertEqual(cur.execute.call_args_list[2].args,
                             ("DELETE FROM shineray_sessions WHERE user_id=%s", (123,)))
            audit.assert_called_once_with(cur, None, "user_password_reset",
                                          {"user_id": 123, "sessions_revoked": 2})
            salts.append(salt)
        self.assertNotEqual(*salts)

    def test_unknown_user_does_not_change_or_log_anything(self):
        cur, audit = MagicMock(), MagicMock()
        cur.fetchone.return_value = None
        with self.assertRaises(db.AuthError) as raised:
            account_passwords.reset(cur, None, 123, self.body(), audit)
        self.assertEqual(raised.exception.status, 404)
        self.assertEqual(cur.execute.call_count, 1)
        audit.assert_not_called()
