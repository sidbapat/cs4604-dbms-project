from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, EmailStr, Field

from auth import hash_password, require_admin, require_user
from database import get_cursor, row_to_jsonable

router = APIRouter(dependencies=[Depends(require_user)])


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    is_admin: bool = False


class UserUpdate(BaseModel):
    name: str
    email: EmailStr
    is_admin: bool = False


@router.get("")
def list_users():
    with get_cursor() as cur:
        cur.execute('SELECT user_id, name, email, is_admin FROM "User" ORDER BY name, user_id')
        return [row_to_jsonable(r) for r in cur.fetchall()]


@router.get("/{user_id}")
def get_user(user_id: int):
    with get_cursor() as cur:
        cur.execute(
            'SELECT user_id, name, email, is_admin FROM "User" WHERE user_id = %s',
            (user_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return row_to_jsonable(row)


@router.post("", status_code=201)
def create_user(body: UserCreate, _admin=Depends(require_admin)):
    with get_cursor() as cur:
        cur.execute(
            """
            INSERT INTO "User" (name, email, password_hash, is_admin)
            VALUES (%s, %s, %s, %s)
            RETURNING user_id, name, email, is_admin
            """,
            (body.name, body.email, hash_password(body.password), body.is_admin),
        )
        row = cur.fetchone()
    return row_to_jsonable(row)


@router.put("/{user_id}")
def update_user(user_id: int, body: UserUpdate, _admin=Depends(require_admin)):
    with get_cursor() as cur:
        cur.execute(
            """
            UPDATE "User"
            SET name = %s, email = %s, is_admin = %s
            WHERE user_id = %s
            RETURNING user_id, name, email, is_admin
            """,
            (body.name, body.email, body.is_admin, user_id),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return row_to_jsonable(row)


@router.delete("/{user_id}", status_code=204)
def delete_user(user_id: int, admin=Depends(require_admin)):
    if admin["user_id"] == user_id:
        raise HTTPException(status_code=400, detail="Admin cannot delete own account")
    with get_cursor() as cur:
        cur.execute('DELETE FROM "User" WHERE user_id = %s RETURNING user_id', (user_id,))
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return Response(status_code=204)
