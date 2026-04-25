from fastapi import APIRouter, Depends

from auth import require_user
from database import get_cursor, row_to_jsonable

router = APIRouter(dependencies=[Depends(require_user)])


@router.get("")
def list_categories():
    with get_cursor() as cur:
        cur.execute("SELECT category_id, category_name FROM Category ORDER BY category_id")
        return [row_to_jsonable(r) for r in cur.fetchall()]
