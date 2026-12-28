"""Real product likes: one account, one like per product; no financial effects."""
import auth_backend as db
from vip_purchases import catalog


def _snapshot(cursor, user_id, codes):
    cursor.execute("""
        SELECT product_code, count(*) AS count, bool_or(user_id=%s) AS liked
        FROM shineray_product_likes WHERE product_code=ANY(%s)
        GROUP BY product_code
    """, (user_id, codes))
    saved = {row["product_code"]: row for row in cursor.fetchall()}
    return [{"code": code, "count": saved.get(code, {}).get("count", 0),
             "liked": bool(saved.get(code, {}).get("liked", False))} for code in codes]


def get(user_id):
    with db.connect() as conn, conn.cursor() as cursor:
        codes = list(catalog(cursor, configured_only=True))
        return {"likes": _snapshot(cursor, user_id, codes)}


def set_like(user_id, body):
    if not isinstance(body, dict) or set(body) != {"code", "liked"}:
        raise ValueError("Mention J’aime invalide.")
    code, liked = body["code"], body["liked"]
    if not isinstance(code, str) or not isinstance(liked, bool):
        raise ValueError("Mention J’aime invalide.")
    with db.connect() as conn, conn.cursor() as cursor:
        product = catalog(cursor, configured_only=True).get(code)
        if not product or not product.get("active"):
            raise db.AuthError(404, "Ce vélo n’est plus disponible.")
        if liked:
            cursor.execute("""INSERT INTO shineray_product_likes(product_code,user_id)
                VALUES(%s,%s) ON CONFLICT(product_code,user_id) DO NOTHING""", (code, user_id))
        else:
            cursor.execute("DELETE FROM shineray_product_likes WHERE product_code=%s AND user_id=%s",
                           (code, user_id))
        return _snapshot(cursor, user_id, [code])[0]
