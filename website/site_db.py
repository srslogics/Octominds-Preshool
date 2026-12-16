"""Storage for deployments containing only the website directory."""
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import urlparse
import sqlite3

import libsql
from fastapi import HTTPException
from pydantic import SecretStr
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    turso_database_url: str = ''
    turso_auth_token: SecretStr = SecretStr('')
    sqlite_path: Path = Path('.website-local.db')
    environment: str = 'development'
    render: bool = False


def get_settings():
    settings = Settings()
    if settings.turso_database_url:
        url = urlparse(settings.turso_database_url)
        if (url.scheme not in ('libsql', 'https') or not url.hostname
                or not url.hostname.endswith('.turso.io') or url.username or url.password
                or url.query or url.fragment or url.path not in ('', '/')
                or not settings.turso_auth_token.get_secret_value()):
            raise RuntimeError('Set a valid Turso URL and token')
    elif settings.render or settings.environment == 'production':
        raise RuntimeError('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are required')
    return settings


class Database:
    def __init__(self, connection):
        self.execute = connection.execute

    def scalar(self, sql, args=()):
        row = self.execute(sql, args).fetchone()
        return row[0] if row else None

    def all(self, sql):
        cursor = self.execute(sql)
        names = [column[0] for column in cursor.description]
        return [dict(zip(names, row)) for row in cursor.fetchall()]


@contextmanager
def transaction(settings, *, write=False):
    connection = None
    try:
        if settings.turso_database_url:
            connection = libsql.connect(settings.turso_database_url,
                auth_token=settings.turso_auth_token.get_secret_value(), isolation_level=None, timeout=10)
        else:
            connection = sqlite3.connect(settings.sqlite_path, isolation_level=None, timeout=10)
        connection.execute('BEGIN IMMEDIATE' if write else 'BEGIN')
        try:
            yield Database(connection)
            connection.execute('COMMIT')
        except BaseException:
            connection.rollback()
            raise
    except (sqlite3.Error, ValueError) as exc:
        raise HTTPException(503, 'Website storage unavailable') from exc
    finally:
        if connection is not None:
            connection.close()
