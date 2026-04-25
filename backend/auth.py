import base64
import hashlib
import hmac
import secrets

from fastapi import Depends, Header, HTTPException

from database import get_cursor, row_to_jsonable


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    iterations = 260000
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), iterations)
    encoded = base64.b64encode(digest).decode()
    return f"pbkdf2_sha256${iterations}${salt}${encoded}"


def verify_password(password: str, stored_hash: str) -> bool:
    parts = stored_hash.split("$")
    if len(parts) != 4 or parts[0] != "pbkdf2_sha256":
        return False
    iterations = int(parts[1])
    salt = parts[2]
    expected = parts[3]
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), iterations)
    encoded = base64.b64encode(digest).decode()
    return hmac.compare_digest(encoded, expected)


def create_session(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    with get_cursor() as cur:
        cur.execute(
            "INSERT INTO UserSession (user_id, token) VALUES (%s, %s)",
            (user_id, token),
        )
    return token


def delete_session(token: str):
    with get_cursor() as cur:
        cur.execute("DELETE FROM UserSession WHERE token = %s", (token,))


def _extract_token(authorization: str | None) -> str:
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing authorization token")
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=401, detail="Invalid authorization token")
    return token


def require_user(authorization: str | None = Header(default=None)):
    token = _extract_token(authorization)
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT u.user_id, u.name, u.email, u.is_admin, s.token
            FROM UserSession s
            JOIN "User" u ON u.user_id = s.user_id
            WHERE s.token = %s
            """,
            (token,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return row_to_jsonable(row)


def require_admin(user=Depends(require_user)):
    if not user["is_admin"]:
        raise HTTPException(status_code=403, detail="Admin access required")
    return user
