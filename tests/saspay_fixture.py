"""Isolated browser provider. No real outbound API request is permitted."""
import os
os.environ["SASPAY_API_KEY"] = "sk_live_isolated-browser-fixture"
os.environ["SONARAPAY_KEY"] = ""
os.environ["PAYNORA_SECRET_KEY"] = ""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import uuid
import time
import auth_backend as db
import saspay_client as client
from server import Handler, ThreadingHTTPServer

countries = {code[-2:].upper(): str(uuid.uuid4()) for code in client.OPERATORS}
catalog = {code: {**value, "provider": "saspay", "countryUuid": countries[code[-2:].upper()],
    "networkUuid": str(uuid.uuid4()), "requiresOtp": code == "orange_ci",
    "otpInstructions": "Composez #144*82# et demandez le code temporaire de paiement (test)."}
    for code, value in client.OPERATORS.items()}
records, created, calls = {}, {}, []
state = {"status": "PENDING", "lost": False, "hosted": False, "unavailable": False, "createDelay": 0}


def get_catalog():
    if state["unavailable"]:
        raise client.ProviderError("unavailable")
    return catalog


def create(order, otp=None):
    ident = str(uuid.uuid4())
    calls.append(str(order["id"]))
    created[str(order["id"])] = ident
    records[ident] = {"id": ident, "description": "EBIKE:" + str(order["id"]),
        "country": str(order["country_uuid"]), "network": str(order["network_uuid"]),
        "currency": "XOF", "requested_amount": f"{order['amount_fcfa']}.00",
        "status": state["status"], "transaction_type": "PAIEMENT", "flow_direction": "INBOUND",
        "debited_amount": f"{order['amount_fcfa'] + 125}.00", "client_fee": "125.00", "net_amount": f"{order['amount_fcfa']}.00"}
    time.sleep(min(15,max(0,float(state["createDelay"]))))
    if state["lost"]:
        raise client.ProviderError("unavailable")
    return {"id": ident, "status": state["status"],
            "checkout_url": "https://pay.saspay.me/checkout/browser-fixture" if state["hosted"] else ""}


client.catalog = get_catalog
client.create = create
client.verify = lambda ident: records[str(ident)]
client.find_payment = lambda order: created.get(str(order["id"]))
def blocked(*args, **kwargs):
    raise AssertionError("A browser fixture must never contact the real payment provider")
client.request = blocked


class FixtureHandler(Handler):
    def handle_api(self):
        if self.path == "/api/test/saspay" and self.command == "POST":
            body = self._read_json()
            if body is None:
                return
            state.update({k: v for k, v in body.items() if k in state})
            for receipt in records.values():
                receipt["status"] = state["status"]
            with db.connect() as conn:
                conn.execute("""UPDATE shineray_saspay_orders SET checked_at=now()-interval '2 minutes',lease_until=NULL
                                WHERE key_fingerprint=%s""", (client.fingerprint(),))
            self._json(200, {"calls": len(calls), "uniqueOrders": len(set(calls))})
            return
        super().handle_api()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 0), FixtureHandler)
    print(server.server_port, flush=True)
    server.serve_forever()
