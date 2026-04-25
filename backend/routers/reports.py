from fastapi import APIRouter, Depends

from auth import require_user
from database import get_cursor, row_to_jsonable

router = APIRouter(dependencies=[Depends(require_user)])


@router.get("/budget-variance-summary")
def budget_variance_summary_report():
    with get_cursor() as cur:
        cur.execute(
            """
            WITH allocated AS (
                SELECT category_id, SUM(allocated_amount) AS total_allocated
                FROM BudgetCategory
                GROUP BY category_id
            ),
            spent AS (
                SELECT fr.category_id, SUM(e.amount_spent) AS total_spent
                FROM FundingRequest fr
                JOIN Expense e ON e.request_id = fr.request_id
                GROUP BY fr.category_id
            )
            SELECT c.category_name,
                   COALESCE(a.total_allocated, 0) AS total_allocated,
                   COALESCE(s.total_spent, 0) AS total_spent,
                   COALESCE(a.total_allocated, 0) - COALESCE(s.total_spent, 0) AS variance
            FROM Category c
            LEFT JOIN allocated a ON a.category_id = c.category_id
            LEFT JOIN spent s ON s.category_id = c.category_id
            ORDER BY c.category_name
            """
        )
        rows = [row_to_jsonable(r) for r in cur.fetchall()]
    return rows


@router.get("/funding-request-status")
def funding_request_status_report():
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT cl.name AS club_name,
                   COUNT(DISTINCT fr.request_id) AS total_requests,
                   COUNT(DISTINCT CASE WHEN a.decision = 'approved' THEN fr.request_id END) AS approved_requests,
                   COUNT(DISTINCT CASE WHEN a.decision = 'rejected' THEN fr.request_id END) AS rejected_requests,
                   STRING_AGG(DISTINCT reviewer.name, ', ' ORDER BY reviewer.name) AS reviewers
            FROM FundingRequest fr
            JOIN ClubMembership m ON m.membership_id = fr.membership_id
            JOIN Club cl ON cl.club_id = m.club_id
            LEFT JOIN Approval a ON a.request_id = fr.request_id
            LEFT JOIN "User" reviewer ON reviewer.user_id = a.reviewer_user_id
            GROUP BY cl.name
            ORDER BY cl.name
            """
        )
        rows = [row_to_jsonable(r) for r in cur.fetchall()]
    return rows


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
