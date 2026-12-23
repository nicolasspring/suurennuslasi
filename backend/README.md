# Backend tests

From the repository root, install the backend development dependencies and run
the whole suite:

```sh
poetry -C backend install
make test-backend
```

Alternatively, run `poetry run pytest` from `backend/`. To run one component,
still use the backend environment and configuration:

```sh
cd backend
poetry run pytest services/api/tests
poetry run pytest packages/db/tests
```

The component directories are initially empty; pytest returns exit code 5 when
the selected directory contains no tests. The full suite includes tests of the
test setup itself, so it can already be run in CI. Pass additional pytest
arguments directly to `poetry run pytest`, for example `-k name` or a test path.

## Layout and fixtures

- Put tests next to their component in `services/<service>/tests/` or
  `packages/<package>/tests/`. Put cross-backend test infrastructure in
  `tests/`. Pytest uses importlib mode so components can use the same test
  module names without import collisions.
- Put fixtures used by a single module in that test module. Add a `conftest.py`
  under a component's `tests/` for fixtures shared within that component.
  `backend/conftest.py` is reserved for behavior shared across the suite.
  Prefer function-scoped fixtures and yield fixtures for cleanup; avoid shared
  mutable state and real infrastructure in unit tests.
- Async tests use `@pytest.mark.asyncio`; async fixtures use
  `@pytest_asyncio.fixture`. The plugin is configured in strict mode.

## Isolation

The root `conftest.py` disables Pydantic settings' dotenv source before test
modules are imported and replaces `SUURENNUSLASI_DATABASE_URL` with a dummy
local URL. This is necessary because database settings and the engine are
created at import time. It also blocks Python socket `connect` and `connect_ex`
and asyncio loop `sock_connect` during each test, except for the internal
connection used to create a socket pair on platforms that need it. Other
environment variables are not automatically cleared: use `monkeypatch` before
the relevant code reads them.

This is a guard against accidental connections, not a security sandbox:
collection-time code, subprocesses, datagram sends, and other networking
mechanisms are not covered. Do not execute code with side effects at test
module import time. Integration tests requiring real infrastructure need a
separate, explicitly designed setup and must not use production resources.

For unit tests, replace boundaries rather than testing other components
indirectly:

- **API:** override FastAPI's `get_session` dependency and replace repository,
  publisher, and object-storage calls as appropriate. The app lifespan creates
  tables and a bucket, so replace its lifespan context in an app fixture
  before using a client; restore overrides and lifespan afterward. Add `httpx`
  as a dev dependency when HTTP client tests are introduced.
- **Database:** mock sessions for repository unit tests. PostgreSQL-specific
  behavior needs separately configured PostgreSQL integration tests, not a
  production database or an assumed SQLite equivalent.
- **Messaging and storage:** fake the RabbitMQ connection/channel and S3
  client at their respective boundaries. For service tests, mock `publish`,
  storage methods, and repositories where the service looks them up.
- **Workers and geoparser:** fake message objects, session factories,
  repositories, and parsing at the worker's lookup site. The `geoparser`
  library and its models are installed by the separate geoparser base image,
  not the shared backend Poetry environment. Tests importing that service need
  the library available; unit tests should mock model construction and parsing
  rather than download models or gazetteers.

Use `monkeypatch` or `unittest.mock` (including `AsyncMock` for async calls)
at the name used by the code under test, and let fixtures restore patches,
dependency overrides, and caches. Import-time settings and module globals do
not automatically refresh when environment variables change.
