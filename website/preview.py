"""Local only. Keep the generated key outside the static web root."""
from pathlib import Path
import os,secrets,uvicorn
path=Path(__file__).with_name('.website-key')
if not path.exists():
    with open(path,'x',opener=lambda file,flags:os.open(file,flags,0o600)) as f:
        f.write(secrets.token_urlsafe(36))
os.environ['WEBSITE_ADMIN_TOKEN']=path.read_text().strip()
os.environ.update(SQLITE_PATH=str(path.with_name('.website-local.db')),TURSO_DATABASE_URL='',ENVIRONMENT='development')
uvicorn.run('api.main:app' if __package__ else 'standalone:app',host='127.0.0.1',port=4195,access_log=False)
