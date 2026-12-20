import socket

import pytest
from pydantic_settings import DotEnvSettingsSource

_test_process = pytest.MonkeyPatch()

# Settings and the database engine are initialized during test collection.
_test_process.setattr(DotEnvSettingsSource, "_read_env_files", lambda self: {})
_test_process.setenv(
    "SUURENNUSLASI_DATABASE_URL",
    "postgresql+asyncpg://test:test@127.0.0.1:1/test",
)


def pytest_unconfigure():
    _test_process.undo()


@pytest.fixture(autouse=True)
def block_socket_connections(monkeypatch):
    def blocked(*args, **kwargs):
        raise RuntimeError("Network connections are disabled in backend tests")

    monkeypatch.setattr(socket.socket, "connect", blocked)
    monkeypatch.setattr(socket.socket, "connect_ex", blocked)
