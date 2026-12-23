import asyncio
import socket

import pytest

from suurennuslasi_db.session.config import Settings, settings
from suurennuslasi_db.session.db import engine


def test_database_uses_isolated_settings():
    assert str(engine.url) == settings.SUURENNUSLASI_DATABASE_URL.replace(
        ":test@", ":***@"
    )
    assert engine.url.host == "127.0.0.1"
    assert engine.url.port == 1


def test_dotenv_is_ignored(tmp_path):
    env_file = tmp_path / ".env"
    env_file.write_text("UNEXPECTED_SETTING=value\n")
    assert Settings(_env_file=env_file).SUURENNUSLASI_DATABASE_URL == str(
        engine.url.render_as_string(hide_password=False)
    )


@pytest.mark.asyncio
async def test_network_connections_are_blocked():
    with pytest.raises(RuntimeError, match="Network connections are disabled"):
        await asyncio.open_connection("127.0.0.1", 1)


def test_socket_pair_works():
    left, right = socket.socketpair()
    with left, right:
        left.sendall(b"test")
        assert right.recv(4) == b"test"

    with socket.socket() as sock:
        with pytest.raises(RuntimeError, match="Network connections are disabled"):
            sock.connect(("127.0.0.1", 1))


@pytest.mark.parametrize("method", ["connect", "connect_ex"])
def test_socket_connections_are_blocked(method):
    with socket.socket() as sock:
        with pytest.raises(RuntimeError, match="Network connections are disabled"):
            getattr(sock, method)(("127.0.0.1", 1))
