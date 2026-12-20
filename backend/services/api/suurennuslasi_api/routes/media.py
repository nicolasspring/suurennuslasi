from uuid import UUID

from botocore.exceptions import ClientError
from fastapi import APIRouter, Depends, Header, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from suurennuslasi_db.crud.media import MediaRepository
from suurennuslasi_db.session.db import get_session
from suurennuslasi_storage.crud.storage import AsyncObjectStorage

router = APIRouter(tags=["media"])


@router.get("/media/{media_id}/content")
async def get_media_content(
    media_id: UUID,
    range: str | None = Header(default=None),
    session: AsyncSession = Depends(get_session),
) -> StreamingResponse:
    media = await MediaRepository.read(session, media_id)
    try:
        response, chunks = await AsyncObjectStorage.stream(media.object_key, range)
    except ClientError as e:
        code = e.response["Error"]["Code"]
        if code in {"404", "NoSuchKey"}:
            raise HTTPException(status_code=404, detail="Media object not found")
        if code in {"416", "InvalidRange"}:
            raise HTTPException(status_code=416, detail="Invalid range")
        raise

    headers = {
        "Accept-Ranges": "bytes",
        # media is immutable per ID, so let the browser cache it
        "Cache-Control": "public, max-age=31536000, immutable",
    }
    if response.get("ContentLength") is not None:
        headers["Content-Length"] = str(response["ContentLength"])
    if response.get("ContentRange"):
        headers["Content-Range"] = response["ContentRange"]
    return StreamingResponse(
        chunks,
        status_code=206 if response.get("ContentRange") else 200,
        media_type=media.mime_type,
        headers=headers,
    )
