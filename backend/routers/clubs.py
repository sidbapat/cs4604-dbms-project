from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel

from auth import require_user
from database import get_cursor, row_to_jsonable

router = APIRouter(dependencies=[Depends(require_user)])


class ClubCreate(BaseModel):
    name: str
    status: str | None = None


class ClubUpdate(BaseModel):
    name: str
    status: str | None = None


@router.get("")
def list_clubs():
    with get_cursor() as cur:
        cur.execute("SELECT club_id, name, status FROM Club ORDER BY club_id")
        return [row_to_jsonable(r) for r in cur.fetchall()]


@router.get("/{club_id}")
def get_club(club_id: int):
    with get_cursor() as cur:
        cur.execute(
            "SELECT club_id, name, status FROM Club WHERE club_id = %s",
            (club_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Club not found")
    return row_to_jsonable(row)


@router.post("", status_code=201)
def create_club(body: ClubCreate):
    with get_cursor() as cur:
        cur.execute(
            "INSERT INTO Club (name, status) VALUES (%s, %s) RETURNING club_id, name, status",
            (body.name, body.status),
        )
        row = cur.fetchone()
    return row_to_jsonable(row)


@router.put("/{club_id}")
def update_club(club_id: int, body: ClubUpdate):
    with get_cursor() as cur:
        cur.execute(
            "UPDATE Club SET name = %s, status = %s WHERE club_id = %s RETURNING club_id, name, status",
            (body.name, body.status, club_id),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Club not found")
    return row_to_jsonable(row)


@router.delete("/{club_id}", status_code=204)
def delete_club(club_id: int):
    with get_cursor() as cur:
        cur.execute("DELETE FROM Club WHERE club_id = %s RETURNING club_id", (club_id,))
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Club not found")
    return Response(status_code=204)
