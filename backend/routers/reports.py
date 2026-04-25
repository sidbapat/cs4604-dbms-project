from fastapi import APIRouter, Depends

from auth import require_user
from database import get_cursor, row_to_jsonable

router = APIRouter(dependencies=[Depends(require_user)])


@router.get("/request-status")
def request_status_report():
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT status, COUNT(*) AS total_requests, COALESCE(SUM(amount_requested), 0) AS total_amount_requested
            FROM FundingRequest
            GROUP BY status
            ORDER BY status
            """
        )
        rows = [row_to_jsonable(r) for r in cur.fetchall()]
    return rows


@router.get("/category-spend")
def category_spend_report():
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT c.category_name,
                   COUNT(fr.request_id) AS total_requests,
                   COALESCE(SUM(fr.amount_requested), 0) AS total_requested,
                   COALESCE(SUM(e.amount_spent), 0) AS total_spent
            FROM Category c
            LEFT JOIN FundingRequest fr ON fr.category_id = c.category_id
            LEFT JOIN Expense e ON e.request_id = fr.request_id
            GROUP BY c.category_name
            ORDER BY total_requested DESC, c.category_name
            """
        )
        rows = [row_to_jsonable(r) for r in cur.fetchall()]
    return rows


@router.get("/club-budget-usage")
def club_budget_usage_report():
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT cl.name AS club_name,
                   COALESCE(SUM(b.allocated_amount), 0) AS total_allocated,
                   COALESCE(SUM(fr.amount_requested), 0) AS total_requested,
                   COALESCE(SUM(e.amount_spent), 0) AS total_spent
            FROM Club cl
            LEFT JOIN Budget b ON b.club_id = cl.club_id
            LEFT JOIN ClubMembership m ON m.club_id = cl.club_id
            LEFT JOIN FundingRequest fr ON fr.membership_id = m.membership_id
            LEFT JOIN Expense e ON e.request_id = fr.request_id
            GROUP BY cl.name
            ORDER BY total_spent DESC, cl.name
            """
        )
        rows = [row_to_jsonable(r) for r in cur.fetchall()]
    return rows
