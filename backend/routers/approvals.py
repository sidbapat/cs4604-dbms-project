from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel

from auth import require_user
from database import get_cursor, row_to_jsonable

router = APIRouter(dependencies=[Depends(require_user)])


class ApprovalCreate(BaseModel):
    request_id: int
    reviewer_user_id: int
    decision: str
    decision_date: date
    notes: str | None = None


class ApprovalUpdate(BaseModel):
    request_id: int
    reviewer_user_id: int
    decision: str
    decision_date: date
    notes: str | None = None


@router.get("")
def list_approvals():
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT a.approval_id, a.request_id, fr.title AS request_title,
                   a.reviewer_user_id, u.name AS reviewer_name, a.decision, a.decision_date, a.notes
            FROM Approval a
            JOIN FundingRequest fr ON fr.request_id = a.request_id
            JOIN "User" u ON u.user_id = a.reviewer_user_id
            ORDER BY a.approval_id
            """
        )
        return [row_to_jsonable(r) for r in cur.fetchall()]


@router.get("/{approval_id}")
def get_approval(approval_id: int):
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT a.approval_id, a.request_id, fr.title AS request_title,
                   a.reviewer_user_id, u.name AS reviewer_name, a.decision, a.decision_date, a.notes
            FROM Approval a
            JOIN FundingRequest fr ON fr.request_id = a.request_id
            JOIN "User" u ON u.user_id = a.reviewer_user_id
            WHERE a.approval_id = %s
            """,
            (approval_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Approval not found")
    return row_to_jsonable(row)


@router.post("", status_code=201)
def create_approval(body: ApprovalCreate):
    with get_cursor() as cur:
        cur.execute(
            """
            INSERT INTO Approval (
                request_id, reviewer_user_id, decision, decision_date, notes
            )
            VALUES (%s, %s, %s, %s, %s)
            RETURNING approval_id, request_id, reviewer_user_id, decision, decision_date, notes
            """,
            (
                body.request_id,
                body.reviewer_user_id,
                body.decision,
                body.decision_date,
                body.notes,
            ),
        )
        row = cur.fetchone()
    return row_to_jsonable(row)


@router.put("/{approval_id}")
def update_approval(approval_id: int, body: ApprovalUpdate):
    with get_cursor() as cur:
        cur.execute(
            """
            UPDATE Approval
            SET request_id = %s, reviewer_user_id = %s, decision = %s,
                decision_date = %s, notes = %s
            WHERE approval_id = %s
            RETURNING approval_id, request_id, reviewer_user_id, decision, decision_date, notes
            """,
            (
                body.request_id,
                body.reviewer_user_id,
                body.decision,
                body.decision_date,
                body.notes,
                approval_id,
            ),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Approval not found")
    return row_to_jsonable(row)


@router.delete("/{approval_id}", status_code=204)
def delete_approval(approval_id: int):
    with get_cursor() as cur:
        cur.execute(
            "DELETE FROM Approval WHERE approval_id = %s RETURNING approval_id",
            (approval_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Approval not found")
    return Response(status_code=204)
