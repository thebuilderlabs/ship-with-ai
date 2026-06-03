# Python + FastAPI AI Coding Rules

> Production-grade AI coding rules for **Python 3.12+ / FastAPI / SQLAlchemy 2.0 / Pydantic v2**. Part of [Ship with AI](https://github.com/nicepkg/ship-with-ai).

Give your AI coding agent the guardrails to write modern, idiomatic Python APIs — not legacy patterns from 2020.

## What's Included

### Cursor Rules (`.cursor/rules/*.mdc`)

| File | What it covers |
|------|---------------|
| `architecture.mdc` | Project structure, app factory, lifespan, dependency injection, service layer, settings with pydantic-settings |
| `models.mdc` | SQLAlchemy 2.0 models — `DeclarativeBase`, `Mapped`, `mapped_column`, relationships, mixins, Alembic migrations |
| `schemas.mdc` | Pydantic v2 — `ConfigDict`, `field_validator`, `model_validator`, `computed_field`, discriminated unions, pagination |
| `endpoints.mdc` | Route patterns — status codes, path/query params, PATCH with `exclude_unset`, file uploads, streaming, pagination |
| `async.mdc` | Async/await — session lifecycle, `expire_on_commit`, connection pooling, `asyncio.gather`, background tasks, timeouts |
| `testing.mdc` | pytest + httpx — fixtures, factories, DB isolation via rollback, mocking external services, auth test helpers |
| `errors.mdc` | Exception hierarchy, exception handlers, structured JSON logging, correlation IDs, request timing |
| `security.mdc` | JWT auth as dependencies, role/scope permissions, CORS, rate limiting, input sanitization, security headers |

### Agent Format Files

| File | Format | Best for |
|------|--------|----------|
| `CLAUDE.md` | Claude Code conventions | Claude Code (`claude` CLI) |
| `AGENTS.md` | Numbered rules, migration table | OpenAI Codex, generic agents |

## Stack Requirements

| Dependency | Minimum version |
|-----------|----------------|
| Python | 3.12+ |
| FastAPI | 0.115+ |
| SQLAlchemy | 2.0+ |
| Pydantic | 2.x |
| Alembic | 1.12+ |
| pytest-asyncio | 0.23+ |
| httpx | 0.27+ |
| pydantic-settings | 2.x |

## Installation

### Cursor

Copy the `.cursor/rules/` directory into your project root:

```bash
# From your project root
cp -r path/to/python-fastapi/.cursor .
```

Cursor will automatically detect and apply the rules based on file globs.

### Claude Code

Copy `CLAUDE.md` to your project root:

```bash
cp path/to/python-fastapi/CLAUDE.md .
```

### Codex / Other Agents

Copy `AGENTS.md` to your project root:

```bash
cp path/to/python-fastapi/AGENTS.md .
```

### Cherry-pick

Each `.mdc` file is self-contained. Take only what you need:

```bash
# Only want the model and schema rules?
mkdir -p .cursor/rules
cp path/to/python-fastapi/.cursor/rules/models.mdc .cursor/rules/
cp path/to/python-fastapi/.cursor/rules/schemas.mdc .cursor/rules/
```

## What Makes This Different

**Opinionated.** These rules pick one correct way for each pattern — the SQLAlchemy 2.0 way, the Pydantic v2 way, the modern FastAPI way. Your AI won't generate legacy `Column(Integer)` or `class Config: orm_mode = True`.

**Specific.** Every rule has DO and DON'T code examples. Not vague principles — concrete patterns the AI can copy.

**Cross-referenced.** Rules reference each other (e.g., the endpoint rules reference the schema rules). The AI gets the full picture.

**Modern.** Targets the current stack, not the versions from the 2022 tutorial your AI was trained on:
- `Mapped[int] = mapped_column()` not `Column(Integer)`
- `select(User).where(...)` not `session.query(User).filter(...)`
- `model_config = ConfigDict(from_attributes=True)` not `class Config: orm_mode = True`
- `@field_validator` not `@validator`
- `Annotated[X, Depends(fn)]` not `x = Depends(fn)`
- Lifespan context manager not `@app.on_event`

## Philosophy

1. **The AI should write code you'd approve in review.** Not "it works" — actually good.
2. **One right way.** Fewer choices = fewer arguments with the AI.
3. **Real-world patterns.** Services, error hierarchies, pagination, auth — not hello-world.
4. **Testing is not optional.** The testing rules are as detailed as the implementation rules.

## Contributing

Found a pattern that's missing or wrong? Open an issue or PR. Rules should be:
- Specific to this stack (Python 3.12+, FastAPI 0.115+, SQLAlchemy 2.0+, Pydantic v2)
- Backed by a real footgun or best practice
- Actionable with a DO/DON'T example

## License

MIT
