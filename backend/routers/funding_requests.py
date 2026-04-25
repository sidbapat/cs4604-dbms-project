from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel

from auth import require_user
from database import get_cursor, row_to_jsonable

router = APIRouter(dependencies=[Depends(require_user)])


class FundingRequestCreate(BaseModel):
    membership_id: int
    category_id: int
    title: str
    amount_requested: float
    date_submitted: date
    status: str


class FundingRequestUpdate(BaseModel):
    membership_id: int
    category_id: int
    title: str
    amount_requested: float
    date_submitted: date
    status: str


@router.get("")
def list_funding_requests():
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT fr.request_id, fr.membership_id, m.user_id, u.name AS user_name,
                   m.club_id, c.name AS club_name, fr.category_id, cat.category_name,
                   fr.title, fr.amount_requested, fr.date_submitted, fr.status
            FROM FundingRequest fr
            JOIN ClubMembership m ON m.membership_id = fr.membership_id
            JOIN "User" u ON u.user_id = m.user_id
            JOIN Club c ON c.club_id = m.club_id
            JOIN Category cat ON cat.category_id = fr.category_id
            ORDER BY fr.request_id
            """
        )
        return [row_to_jsonable(r) for r in cur.fetchall()]


@router.get("/{request_id}")
def get_funding_request(request_id: int):
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT fr.request_id, fr.membership_id, m.user_id, u.name AS user_name,
                   m.club_id, c.name AS club_name, fr.category_id, cat.category_name,
                   fr.title, fr.amount_requested, fr.date_submitted, fr.status
            FROM FundingRequest fr
            JOIN ClubMembership m ON m.membership_id = fr.membership_id
            JOIN "User" u ON u.user_id = m.user_id
            JOIN Club c ON c.club_id = m.club_id
            JOIN Category cat ON cat.category_id = fr.category_id
            WHERE fr.request_id = %s
            """,
            (request_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Funding request not found")
    return row_to_jsonable(row)


@router.post("", status_code=201)
def create_funding_request(body: FundingRequestCreate):
    with get_cursor() as cur:
        cur.execute(
            """
            INSERT INTO FundingRequest (
                membership_id, category_id, title, amount_requested, date_submitted, status
            )
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING request_id, membership_id, category_id, title, amount_requested,
                      date_submitted, status
            """,
            (
                body.membership_id,
                body.category_id,
                body.title,
                body.amount_requested,
                body.date_submitted,
                body.status,
            ),
        )
        row = cur.fetchone()
    return row_to_jsonable(row)


@router.put("/{request_id}")
def update_funding_request(request_id: int, body: FundingRequestUpdate):
    with get_cursor() as cur:
        cur.execute(
            """
            UPDATE FundingRequest
            SET membership_id = %s, category_id = %s, title = %s,
                amount_requested = %s, date_submitted = %s, status = %s
            WHERE request_id = %s
            RETURNING request_id, membership_id, category_id, title, amount_requested,
                      date_submitted, status
            """,
            (
                body.membership_id,
                body.category_id,
                body.title,
                body.amount_requested,
                body.date_submitted,
                body.status,
                request_id,
            ),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Funding request not found")
    return row_to_jsonable(row)


@router.delete("/{request_id}", status_code=204)
def delete_funding_request(request_id: int):
    with get_cursor() as cur:
        cur.execute(
            "DELETE FROM FundingRequest WHERE request_id = %s RETURNING request_id",
            (request_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Funding request not found")
    return Response(status_code=204)
