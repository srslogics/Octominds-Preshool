"""Website-only Render entry point. No management routers or app bootstrap."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.responses import RedirectResponse
from starlette.concurrency import run_in_threadpool

if __package__:
    from .server import app as public_site, initialize_website, root
else:
    from server import app as public_site, initialize_website, root


@asynccontextmanager
async def lifespan(app):
    if not (root / 'out' / '.standalone').is_file():
        raise RuntimeError('Build with WEBSITE_ONLY=1 before starting the standalone website')
    await run_in_threadpool(initialize_website)
    yield


app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)


@app.get('/auth')
def login():
    return RedirectResponse('/login/')


app.mount('/', public_site)
