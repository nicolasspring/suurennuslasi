from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from suurennuslasi_db.crud.post import PostRepository
from suurennuslasi_db.models.post import PostRead
from suurennuslasi_db.session.db import get_session

router = APIRouter(tags=["posts"])


@router.get("/posts")
async def get_posts(
    q: str | None = Query(
        default=None,
        description="Case-insensitive substring to match in post captions.",
    ),
    session: AsyncSession = Depends(get_session),
) -> list[PostRead]:
    return await PostRepository.search(session, caption=q)


@router.get("/posts/{post_id}")
async def get_post(
    post_id: UUID,
    session: AsyncSession = Depends(get_session),
) -> PostRead:
    return await PostRepository.read(session, post_id)
