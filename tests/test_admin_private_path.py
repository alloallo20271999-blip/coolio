"""Private route tests use synthetic configuration, never the owner's secrets."""
import unittest
from unittest.mock import Mock, patch

import admin_api
import admin_assets
import admin_console_auth
import auth_backend
from server import Handler


PATH = "isolated-private-console-path"


class PrivateConsolePathTests(unittest.TestCase):
    def test_configuration_is_validated_without_a_default(self):
        for value in ("", "short", "omarshark-junior-panam", "x" * 97,
                      "https://example.com/private", "a" * 20 + "/nested", "../" + "a" * 22):
            with self.subTest(value=value), patch.dict("os.environ", {"ADMIN_SECRET_PATH": value}):
                self.assertEqual(admin_assets.configured_path(), "")
        for value in (PATH, "/" + PATH + "/", "Mixed_CASE-private-123456"):
            with self.subTest(value=value), patch.dict("os.environ", {"ADMIN_SECRET_PATH": value}):
                self.assertEqual(admin_assets.configured_path(), value.strip("/"))

    def test_old_route_and_missing_configuration_do_not_serve_console(self):
        admin_assets.browser_asset.cache_clear()
        self.addCleanup(admin_assets.browser_asset.cache_clear)
        with patch.object(admin_assets, "ADMIN_ROUTE", None):
            self.assertIsNone(admin_assets.browser_asset("/"))
            self.assertIsNone(admin_assets.browser_asset("/omarshark-junior-panam"))
        admin_assets.browser_asset.cache_clear()
        with patch.object(admin_assets, "ADMIN_ROUTE", "/" + PATH):
            self.assertIsNone(admin_assets.browser_asset("/omarshark-junior-panam/"))
            body, content_type = admin_assets.browser_asset("/" + PATH)
            self.assertIn("text/html", content_type)
            self.assertIn(b'admin-password', body)

    def test_unconfigured_route_cannot_authenticate_with_empty_path(self):
        password_reader = Mock()
        with patch.object(admin_console_auth, "ADMIN_PATH", ""):
            with self.assertRaises(auth_backend.AuthError) as error:
                admin_console_auth.login(None, {"path": "", "password": "isolated-test-password"},
                    configured_password=password_reader, token_hash=Mock(), cookie_token=Mock(),
                    cookie="test", audit=Mock(), fail=admin_api.fail)
        self.assertEqual(error.exception.status, 404)
        password_reader.assert_not_called()

    def test_route_rotation_invalidates_session_hashes(self):
        with patch.object(admin_api, "ADMIN_PATH", PATH):
            before = admin_api.admin_token_hash("isolated-session-token", b"isolated-password")
        with patch.object(admin_api, "ADMIN_PATH", PATH + "-rotated"):
            after = admin_api.admin_token_hash("isolated-session-token", b"isolated-password")
        self.assertNotEqual(before, after)

    def test_access_logs_redact_both_plain_and_encoded_private_path(self):
        for raw in ("/" + PATH + "?tab=payments", "/%69" + PATH[1:] + "/"):
            handler = object.__new__(Handler)
            handler.path = raw
            with patch.object(admin_assets, "ADMIN_PATH", PATH), \
                 patch("http.server.BaseHTTPRequestHandler.log_message") as output:
                Handler.log_message(handler, '"GET %s HTTP/1.1" %s', raw, 200)
                message = output.call_args.args[-1]
                self.assertNotIn(PATH, message)
                self.assertNotIn(raw, message)
                self.assertIn("[administration]", message)
