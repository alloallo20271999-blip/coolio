"""Country labels shown on the deposit page match signup and payment routing."""
import unittest

import auth_backend
import payment_routing


class PaymentCountryDisplayTests(unittest.TestCase):
    def test_every_signup_country_has_matching_payment_display_data(self):
        self.assertEqual(set(payment_routing.BY_PREFIX), set(auth_backend.PHONE_LENGTHS))
        self.assertEqual(set(auth_backend.COUNTRY_NAMES), set(auth_backend.PHONE_LENGTHS))
        for prefix, expected_name in auth_backend.COUNTRY_NAMES.items():
            with self.subTest(prefix=prefix):
                display = payment_routing.country_display(prefix)
                route = payment_routing.BY_PREFIX[prefix]
                self.assertEqual(display, {
                    "countryCode": prefix,
                    "countryName": expected_name,
                    "countryIso": route["iso"],
                })

    def test_unsupported_country_does_not_fall_back_to_benin(self):
        self.assertEqual(payment_routing.country_display(None), {
            "countryCode": None,
            "countryName": None,
            "countryIso": None,
        })
