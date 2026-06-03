# AGENTS.md — Python + FastAPI + SQLAlchemy 2.0 + Pydantic v2

> AI coding rules for Codex, Copilot Workspace, and other code agents. Stack-specific conventions for a modern async Python API.

## Stack Requirements

| Component        | Version    | Key change from prior versions                       |
| ---------------- | ---------- | ---------------------------------------------------- |
| Python           | 3.12+      | `X \| Y` union syntax, `match/case`, type aliases    |
| FastAPI          | 0.115+     | Lifespan, `Annotated` deps, deprecated `on_event`    |
| SQLAlchemy       | 2.0+       | `DeclarativeBase`, `Mapped`, `mapped_column`, async   |
| Pydantic         | 2.x        | `ConfigDict`, `field_validator`, `model_validator`    |
| Alembic          | 1.12+      | Async support, naming conventions                     |
| pytest-asyncio   | 0.23+      | `asyncio_mode = "auto"`                               |
| httpx            | 0.27+      | `ASGITransport` for testing                           |

## Rules

Each rule below is a concrete convention. Follow them when generating or modifying code in this project.

---

### R01: Project structure — organize by domain

```
app/domain/{name}/models.py   # SQLAlchemy
app/domain/{name}/schemas.py  # Pydantic
app/domain/{name}/service.py  # Business logic
app/domain/{name}/router.py   # FastAPI routes
app/domain/{name}/dependencies.py
```

Do not organize by technical layer (all models in one folder, all routers in another).

### R02: App factory with lifespan

```python
@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    yield

def create_app() -> FastAPI:
    app = FastAPI(lifespan=lifespan)
    ...
    return app
```

Never use `@app.on_event("startup")` or `@app.on_event("shutdown")`.

### R03: Settings via pydantic-settings

```python
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")
    database_url: PostgresDsn
    jwt_secret: str = Field(min_length=32)

settings = Settings()
```

Never use `os.getenv()` or `os.environ[]` in business code.

### R04: Annotated dependency types

```python
DbSession = Annotated[AsyncSession, Depends(get_db)]
CurrentUser = Annotated[User, Depends(get_current_active_user)]
```

Define aliases once. Use them in all route signatures. Never use the old `param = Depends(fn)` default-value style.

### R05: Thin routes, fat services

Routes: parse HTTP input, call service, return response schema.
Services: contain business logic, raise domain exceptions, use `flush()` not `commit()`.
The `get_db` dependency handles commit/rollback at the boundary.

### R06: SQLAlchemy 2.0 only

```python
# ✅ Do this
class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(320))

# ❌ Never this
class User(Base):
    id = Column(Integer, primary_key=True)
```

- `Mapped[X]` + `mapped_column()` for every column
- `Mapped[X | None]` for nullable
- `select()` for all queries — never `session.query()`
- `back_populates=` on both sides — never `backref=`
- `lazy="selectin"` default for collections, `lazy="joined"` for single-valued
- Never `lazy="dynamic"` with async

### R07: Async session configuration

```python
engine = create_async_engine(url, pool_pre_ping=True)
async_session_factory = async_sessionmaker(engine, expire_on_commit=False)
```

`expire_on_commit=False` prevents `MissingGreenlet` errors. The dependency commits:

```python
async def get_db() -> AsyncIterator[AsyncSession]:
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
```

### R08: Pydantic v2 conventions

```python
class AppSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True, str_strip_whitespace=True)
```

- Separate schemas: `XCreate`, `XUpdate` (all optional), `XResponse`
- `@field_validator` not `@validator`, `@model_validator` not `@root_validator`
- `model_dump(exclude_unset=True)` for PATCH
- `computed_field` for derived response values
- Never include password/secret fields in response schemas

### R09: Correct HTTP status codes

| Action | Method | Code |
|--------|--------|------|
| List   | GET    | 200  |
| Get    | GET    | 200  |
| Create | POST   | 201  |
| Update | PATCH  | 200  |
| Delete | DELETE | 204  |

Always declare the return type annotation. Always use `status_code=` parameter.

### R10: Domain exceptions, not HTTPException

```python
class NotFoundError(AppError): ...
class ConflictError(AppError): ...
class PermissionDeniedError(AppError): ...
```

Services raise these. Exception handlers in `main.py` convert them to HTTP responses. This keeps services HTTP-agnostic and testable.

### R11: Structured logging with correlation IDs

- JSON formatter with timestamp, level, message, correlation_id
- Correlation ID from `X-Correlation-ID` header or generated UUID
- Stored in `ContextVar`, included in all logs and error responses
- Log with `extra={}` dict — never f-string interpolation
- Never log passwords, tokens, or PII

### R12: Auth as dependencies

```python
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)], db: DbSession) -> User:
    payload = decode_token(token)
    user = await db.get(User, payload.sub)
    ...

CurrentUser = Annotated[User, Depends(get_current_active_user)]
AdminUser = Annotated[User, Depends(RequireRole("admin"))]
```

Timing-safe password verification: always run `verify_password` even on missing user.

### R13: Parameterized queries only

```python
# ✅ Safe
stmt = select(User).where(User.email == email)
stmt = text("SELECT * FROM users WHERE email = :email")

# ❌ SQL injection
stmt = text(f"SELECT * FROM users WHERE email = '{email}'")
```

### R14: CORS — explicit origins

```python
CORSMiddleware(allow_origins=settings.cors_origins)  # ["https://myapp.com"]
```

Never `allow_origins=["*"]` with `allow_credentials=True`.

### R15: Async discipline

- `async def` for routes with I/O, plain `def` for CPU-only
- `httpx.AsyncClient` not `requests`, `aiofiles.open` not `open`
- `asyncio.gather()` for independent concurrent I/O
- Timeouts on all external calls
- `asyncio.Semaphore` to bound concurrency
- Background tasks get their own DB session
- `asyncio.sleep()` not `time.sleep()`

### R16: Testing

- `pytest-asyncio` with `asyncio_mode = "auto"`
- `httpx.AsyncClient(transport=ASGITransport(app=app))`
- `dependency_overrides` for DB session and auth
- Transaction rollback per test
- Factory classes for test data
- Test error paths (401, 403, 404, 409, 422), not just happy paths
- Mock external services at dependency boundary — not ORM internals
- `parametrize` for validation variants

### R17: Alembic migrations

- Review all autogenerated migrations before applying
- Descriptive revision messages: `"add_users_email_index"`
- Always implement `downgrade()`
- Never import app models in migration files
- Separate data migrations from schema migrations

### R18: Security headers

Add via middleware: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, `Referrer-Policy`.

### R19: File uploads

Validate: content type whitelist, max size, magic bytes. Stream large files — don't load into memory.

### R20: Health check

Every app must have `GET /health` that tests database connectivity and returns `{"status": "healthy"}` or 503.

---

## Migration Guide (from older patterns)

| Old (don't use)                  | New (use this)                                      |
| -------------------------------- | --------------------------------------------------- |
| `declarative_base()`             | `class Base(DeclarativeBase)`                       |
| `Column(Integer, ...)`           | `Mapped[int] = mapped_column(...)`                  |
| `session.query(Model)`           | `select(Model)`                                     |
| `relationship(backref=...)`      | `relationship(back_populates=...)`                  |
| `class Config: orm_mode = True`  | `model_config = ConfigDict(from_attributes=True)`   |
| `@validator("field")`            | `@field_validator("field")`                         |
| `@root_validator`                | `@model_validator(mode="after")`                    |
| `@app.on_event("startup")`       | `lifespan` async context manager                    |
| `Depends(fn)` default value      | `Annotated[T, Depends(fn)]`                         |
| `TestClient` (sync)              | `AsyncClient(transport=ASGITransport(app=app))`     |
| `requests.get()`                 | `httpx.AsyncClient.get()`                           |
| `os.getenv("KEY")`               | `pydantic-settings` `Settings` class                |
