from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, EmailStr, Field

from auth import create_session, delete_session, hash_password, require_user, verify_password
from database import get_cursor, row_to_jsonable

router = APIRouter()


class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=8, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


class UpdateProfileRequest(BaseModel):
    name: str
    email: EmailStr


@router.post("/signup", status_code=201)
def signup(body: SignupRequest):
    password_hash = hash_password(body.password)
    with get_cursor() as cur:
        cur.execute('SELECT user_id FROM "User" WHERE email = %s', (body.email,))
        existing = cur.fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="Email already in use")
        cur.execute(
            """
            INSERT INTO "User" (name, email, password_hash, is_admin)
            VALUES (%s, %s, %s, FALSE)
            RETURNING user_id, name, email, is_admin
            """,
            (body.name, body.email, password_hash),
        )
        user = cur.fetchone()
    token = create_session(user["user_id"])
    return {"user": row_to_jsonable(user), "token": token}


@router.post("/login")
def login(body: LoginRequest):
    with get_cursor() as cur:
        cur.execute(
            'SELECT user_id, name, email, password_hash, is_admin FROM "User" WHERE email = %s',
            (body.email,),
        )
        user = cur.fetchone()
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_session(user["user_id"])
    safe_user = {
        "user_id": user["user_id"],
        "name": user["name"],
        "email": user["email"],
        "is_admin": user["is_admin"],
    }
    return {"user": safe_user, "token": token}


@router.post("/logout")
def logout(
    user=Depends(require_user),
    authorization: str | None = Header(default=None),
):
    _, _, token = authorization.partition(" ")
    delete_session(token)
    return {"ok": True, "user_id": user["user_id"]}


@router.get("/me")
def me(user=Depends(require_user)):
    return {
        "user_id": user["user_id"],
        "name": user["name"],
        "email": user["email"],
        "is_admin": user["is_admin"],
    }


@router.post("/change-password")
def change_password(body: ChangePasswordRequest, user=Depends(require_user)):
    with get_cursor() as cur:
        cur.execute(
            'SELECT password_hash FROM "User" WHERE user_id = %s',
            (user["user_id"],),
        )
        row = cur.fetchone()
        if not row or not verify_password(body.current_password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Current password is incorrect")
        cur.execute(
            'UPDATE "User" SET password_hash = %s WHERE user_id = %s',
            (hash_password(body.new_password), user["user_id"]),
        )
    return {"ok": True}


@router.put("/profile")
def update_profile(body: UpdateProfileRequest, user=Depends(require_user)):
    with get_cursor() as cur:
        cur.execute(
            """
            UPDATE "User"
            SET name = %s, email = %s
            WHERE user_id = %s
            RETURNING user_id, name, email, is_admin
            """,
            (body.name, body.email, user["user_id"]),
        )
        updated = cur.fetchone()
    return row_to_jsonable(updated)


@router.delete("/profile")
def delete_profile(
    user=Depends(require_user),
    authorization: str | None = Header(default=None),
):
    _, _, token = authorization.partition(" ")
    with get_cursor() as cur:
        cur.execute('DELETE FROM "User" WHERE user_id = %s', (user["user_id"],))
    delete_session(token)
    return {"ok": True}
