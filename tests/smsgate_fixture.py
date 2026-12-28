"""Isolated signing and console credentials, never the real deployment's secrets."""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ["SMSGATE_WEBHOOK_SECRET"] = "isolated-fixture-signing-key-not-a-real-secret"
os.environ["SMSGATE_WEBHOOK_PUBLIC_URL"] = "https://fixture.invalid/api/webhooks/smsgate"
os.environ["ADMIN_SECRET_PATH"] = "isolated-browser-console-path"
os.environ["ADMIN_ACCESS_PASSWORD"] = "isolated-browser-console-password"

import server

httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
print(httpd.server_address[1], flush=True)
httpd.serve_forever()
