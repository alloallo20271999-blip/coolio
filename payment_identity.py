"""Stable technical payment aliases, not verified personal contact details."""
import hashlib


def technical_customer(user_id):
    # Neutral technical alias: never send the site's domain or the customer's phone number.
    token = hashlib.sha256(f"ebike:payment-customer:{user_id}".encode()).hexdigest()[:24]
    return {
        "first_name": "Client",
        "last_name": "Compte" + token[:12],
        "email": "payment-client-" + token + "@noreply.example.com",
    }
