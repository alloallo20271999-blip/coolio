import unittest
from unittest.mock import MagicMock, patch

import product_likes


class ProductLikesTests(unittest.TestCase):
    def setUp(self):
        self.cursor = MagicMock()
        self.cursor.fetchall.return_value = [
            {"product_code": "VIP1", "count": 3, "liked": True}
        ]
        self.connection = patch("product_likes.db.connect").start()
        self.connection.return_value.__enter__.return_value.cursor.return_value.__enter__.return_value = self.cursor
        patch("product_likes.catalog", return_value={
            "VIP1": {"active": True}, "VIP2": {"active": True}
        }).start()
        self.addCleanup(patch.stopall)

    def test_get_includes_zero_without_inventing_likes(self):
        self.assertEqual(product_likes.get(7)["likes"], [
            {"code": "VIP1", "count": 3, "liked": True},
            {"code": "VIP2", "count": 0, "liked": False},
        ])

    def test_repeated_like_uses_database_unique_key(self):
        result = product_likes.set_like(7, {"code": "VIP1", "liked": True})
        query, params = self.cursor.execute.call_args_list[0].args
        self.assertIn("ON CONFLICT(product_code,user_id) DO NOTHING", query)
        self.assertEqual(params, ("VIP1", 7))
        self.assertEqual(result["count"], 3)

    def test_unlike_is_limited_to_current_account(self):
        product_likes.set_like(7, {"code": "VIP1", "liked": False})
        query, params = self.cursor.execute.call_args_list[0].args
        self.assertIn("product_code=%s AND user_id=%s", query)
        self.assertEqual(params, ("VIP1", 7))

    def test_malformed_requests_never_access_database(self):
        for body in [None, [], {}, {"code": "VIP1", "liked": 1},
                     {"code": "VIP1", "liked": "true"},
                     {"code": 1, "liked": True},
                     {"code": "VIP1", "liked": True, "count": 1200}]:
            with self.subTest(body=body), self.assertRaises(ValueError):
                product_likes.set_like(7, body)
        self.connection.assert_not_called()

    def test_unknown_or_inactive_product_cannot_receive_likes(self):
        for products in [{}, {"VIP1": {"active": False}}]:
            with patch("product_likes.catalog", return_value=products):
                with self.assertRaises(product_likes.db.AuthError) as error:
                    product_likes.set_like(7, {"code": "VIP1", "liked": True})
                self.assertEqual(error.exception.status, 404)
        self.cursor.execute.assert_not_called()


if __name__ == "__main__":
    unittest.main()
