import socket
from asyncio import proactor_events, selector_events
from contextvars import ContextVar
from functools import wraps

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
    creating_socketpair = ContextVar("creating_socketpair", default=False)
    original_connect = socket.socket.connect
    original_socketpair = socket.socketpair
    blocked_message = "Network connections are disabled in backend tests"

    def blocked(*args, **kwargs):
        raise RuntimeError(blocked_message)

    async def blocked_sock_connect(self, sock, address):
        raise RuntimeError(blocked_message)

    def guarded_connect(sock, address):
        if creating_socketpair.get():
            return original_connect(sock, address)
        return blocked(sock, address)

    @wraps(original_socketpair)
    def socketpair(*args, **kwargs):
        token = creating_socketpair.set(True)
        try:
            return original_socketpair(*args, **kwargs)
        finally:
            creating_socketpair.reset(token)

    monkeypatch.setattr(socket.socket, "connect", guarded_connect)
    monkeypatch.setattr(socket.socket, "connect_ex", blocked)
    monkeypatch.setattr(socket, "socketpair", socketpair)
    monkeypatch.setattr(
        selector_events.BaseSelectorEventLoop, "sock_connect", blocked_sock_connect
    )
    monkeypatch.setattr(
        proactor_events.BaseProactorEventLoop, "sock_connect", blocked_sock_connect
    )
