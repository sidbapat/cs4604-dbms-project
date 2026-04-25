from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel

from auth import require_user
from database import get_cursor, row_to_jsonable

router = APIRouter(dependencies=[Depends(require_user)])


class ExpenseCreate(BaseModel):
    request_id: int
    amount_spent: float
    expense_date: date
    notes: str | None = None


class ExpenseUpdate(BaseModel):
    request_id: int
    amount_spent: float
    expense_date: date
    notes: str | None = None


@router.get("")
def list_expenses():
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT e.expense_id, e.request_id, fr.title AS request_title, c.name AS club_name,
                   e.amount_spent, e.expense_date, e.notes
            FROM Expense e
            JOIN FundingRequest fr ON fr.request_id = e.request_id
            JOIN ClubMembership m ON m.membership_id = fr.membership_id
            JOIN Club c ON c.club_id = m.club_id
            ORDER BY e.expense_id
            """
        )
        return [row_to_jsonable(r) for r in cur.fetchall()]


@router.get("/{expense_id}")
def get_expense(expense_id: int):
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT e.expense_id, e.request_id, fr.title AS request_title, c.name AS club_name,
                   e.amount_spent, e.expense_date, e.notes
            FROM Expense e
            JOIN FundingRequest fr ON fr.request_id = e.request_id
            JOIN ClubMembership m ON m.membership_id = fr.membership_id
            JOIN Club c ON c.club_id = m.club_id
            WHERE e.expense_id = %s
            """,
            (expense_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Expense not found")
    return row_to_jsonable(row)


@router.post("", status_code=201)
def create_expense(body: ExpenseCreate):
    with get_cursor() as cur:
        cur.execute(
            """
            INSERT INTO Expense (request_id, amount_spent, expense_date, notes)
            VALUES (%s, %s, %s, %s)
            RETURNING expense_id, request_id, amount_spent, expense_date, notes
            """,
            (body.request_id, body.amount_spent, body.expense_date, body.notes),
        )
        row = cur.fetchone()
    return row_to_jsonable(row)


@router.put("/{expense_id}")
def update_expense(expense_id: int, body: ExpenseUpdate):
    with get_cursor() as cur:
        cur.execute(
            """
            UPDATE Expense
            SET request_id = %s, amount_spent = %s, expense_date = %s, notes = %s
            WHERE expense_id = %s
            RETURNING expense_id, request_id, amount_spent, expense_date, notes
            """,
            (
                body.request_id,
                body.amount_spent,
                body.expense_date,
                body.notes,
                expense_id,
            ),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Expense not found")
    return row_to_jsonable(row)


@router.delete("/{expense_id}", status_code=204)
def delete_expense(expense_id: int):
    with get_cursor() as cur:
        cur.execute(
            "DELETE FROM Expense WHERE expense_id = %s RETURNING expense_id",
            (expense_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Expense not found")
    return Response(status_code=204)
