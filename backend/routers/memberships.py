from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel

from auth import require_user
from database import get_cursor, row_to_jsonable

router = APIRouter(dependencies=[Depends(require_user)])


class MembershipCreate(BaseModel):
    user_id: int
    club_id: int
    role: str
    status: str | None = None


class MembershipUpdate(BaseModel):
    user_id: int
    club_id: int
    role: str
    status: str | None = None


@router.get("")
def list_memberships():
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT m.membership_id, m.user_id, u.name AS user_name, u.email AS user_email,
                   m.club_id, c.name AS club_name, m.role, m.status
            FROM ClubMembership m
            JOIN "User" u ON u.user_id = m.user_id
            JOIN Club c ON c.club_id = m.club_id
            ORDER BY m.membership_id
            """
        )
        return [row_to_jsonable(r) for r in cur.fetchall()]


@router.get("/{membership_id}")
def get_membership(membership_id: int):
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT m.membership_id, m.user_id, u.name AS user_name, u.email AS user_email,
                   m.club_id, c.name AS club_name, m.role, m.status
            FROM ClubMembership
            JOIN "User" u ON u.user_id = ClubMembership.user_id
            JOIN Club c ON c.club_id = ClubMembership.club_id
            WHERE membership_id = %s
            """,
            (membership_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Membership not found")
    return row_to_jsonable(row)


@router.post("", status_code=201)
def create_membership(body: MembershipCreate):
    with get_cursor() as cur:
        cur.execute(
            """
            INSERT INTO ClubMembership (user_id, club_id, role, status)
            VALUES (%s, %s, %s, %s)
            RETURNING membership_id, user_id, club_id, role, status
            """,
            (body.user_id, body.club_id, body.role, body.status),
        )
        row = cur.fetchone()
    return row_to_jsonable(row)


@router.put("/{membership_id}")
def update_membership(membership_id: int, body: MembershipUpdate):
    with get_cursor() as cur:
        cur.execute(
            """
            UPDATE ClubMembership
            SET user_id = %s, club_id = %s, role = %s, status = %s
            WHERE membership_id = %s
            RETURNING membership_id, user_id, club_id, role, status
            """,
            (body.user_id, body.club_id, body.role, body.status, membership_id),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Membership not found")
    return row_to_jsonable(row)


@router.delete("/{membership_id}", status_code=204)
def delete_membership(membership_id: int):
    with get_cursor() as cur:
        cur.execute(
            "DELETE FROM ClubMembership WHERE membership_id = %s RETURNING membership_id",
            (membership_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Membership not found")
    return Response(status_code=204)
