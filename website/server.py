import os, secrets, hashlib
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Literal
from fastapi import FastAPI, HTTPException, Depends, Header, Request, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ConfigDict, HttpUrl
import json
if __package__:
    from api.config import get_settings
    from api.turso.db import transaction
else:
    from site_db import get_settings, transaction

root = Path(__file__).parent
key = os.getenv('WEBSITE_ADMIN_TOKEN','').strip()
settings = get_settings()

def initialize_website():
    with transaction(settings, write=True) as c:
        for table in ('website_leads','website_posts'):
            c.execute(f'CREATE TABLE IF NOT EXISTS {table} (id TEXT PRIMARY KEY, data TEXT NOT NULL)')

app=FastAPI(docs_url=None,redoc_url=None,openapi_url=None)
@app.middleware('http')
async def headers(req:Request,call_next):
    res=await call_next(req)
    path=req.url.path.removeprefix("/website")
    if path.startswith('/_next/static/') and res.status_code in (200,304):
        res.headers['Cache-Control']='public, max-age=31536000, immutable'
    elif path.endswith(('.webp','.woff2','.png','.jpg','.mp4')) and res.status_code in (200,206,304):
        res.headers['Cache-Control']='public, max-age=86400'
    if path.startswith('/web/'):
        res.headers['Cache-Control']='no-store'
    if req.url.path.removeprefix("/website").startswith('/staff'):
        res.headers['X-Robots-Tag']='noindex, nofollow'
        res.headers['Cache-Control']='no-store'
    res.headers['Referrer-Policy']='no-referrer'
    res.headers['X-Content-Type-Options']='nosniff'
    res.headers['X-Frame-Options']='DENY'
    return res

def admin(authorization:str=Header('')):
    if len(key)<32:
        raise HTTPException(503,'Staff access is not configured')
    if not secrets.compare_digest(authorization.encode(),('Bearer '+key).encode()):
        raise HTTPException(401,'Staff access required')
staff=[Depends(admin)]
class Form(BaseModel):
    model_config=ConfigDict(str_strip_whitespace=True,extra='forbid')
class Lead(Form):
    kind:Literal['Enquiry','Fees','Visit','Application','Annual Function']
    parent:str=Field(min_length=2,max_length=90)
    phone:str=Field(pattern=r'^[6-9][0-9]{9}$')
    centre:Literal['Ambazari','Friends Colony','Indraprasth (London Street)','Jaripatka','Khapri (MIHAN)','Manish Nagar','Trimurti Nagar']
    program:Literal['Playgroup','Nursery','Junior KG','Senior KG','Daycare','Evening activities','Undecided']
    message:str=Field(max_length=500,default='')
    child:str=Field(max_length=60,default='')
    age:str=Field(max_length=15,default='')
    visit:date|None=None
    consent:Literal[True]
class Update(Form):
    version:int=0
    status:Literal['New','Contacted','Visit confirmed','Under review','Admitted','Closed']
    owner:str=Field(max_length=80)
    notes:str=Field(max_length=1000)
    follow:date|None=None
    slot:datetime|None=None
class Story(Form):
    updated:str|None=None
    category:Literal['Gallery','Event','Parent story','Blog']
    title:str=Field(min_length=2,max_length=110)
    body:str=Field(min_length=5,max_length=6000)
    media:HttpUrl|None=None
    captions:HttpUrl|None=None
    day:date|None=None
    published:bool
    approved:bool
class Track(Form):
    reference:str=Field(min_length=12,max_length=80)

def now():
    return datetime.now(timezone(timedelta(hours=5,minutes=30)))
def digest(ref):
    return hashlib.sha256(ref.strip().encode()).hexdigest()
@app.post('/web/leads',status_code=201)
def submit(form:Lead):
    if form.kind=='Annual Function' and not (form.child and form.program!='Undecided' and form.message):
        raise HTTPException(422,'Child, class and attendance details required')
    if form.kind=='Visit' and (not form.visit or form.visit<now().date()):
        raise HTTPException(422,'Select today or a future date')
    if form.kind=='Application' and not (form.child and form.age):
        raise HTTPException(422,'Child name and age required')
    ref=secrets.token_urlsafe(18)
    data=dict(form.model_dump(mode='json'),created=now().isoformat(),status='New',owner='',notes='',slot=None,follow=None)
    with transaction(settings, write=True) as c:
        c.execute('INSERT INTO website_leads VALUES (?,?)',(digest(ref),json.dumps(data)))
    return {'reference':ref}
@app.post('/web/track')
def track(form:Track):
    with transaction(settings) as c:
        row=c.scalar('SELECT data FROM website_leads WHERE id=?',(digest(form.reference),))
    if not row: raise HTTPException(404,'Check your reference')
    row=json.loads(row)
    return {k:row[k] for k in ['status','centre','program','kind','slot']}
@app.get('/web/admin',dependencies=staff)
def dashboard():
    with transaction(settings) as c:
        return {t:[dict(json.loads(r['data']),id=r['id']) for r in c.all(f'SELECT id,data FROM website_{t}')] for t in ('leads','posts')}
@app.put('/web/leads/{i}',dependencies=staff)
def update(i:str,form:Update):
    with transaction(settings, write=True) as c:
        data=c.scalar('SELECT data FROM website_leads WHERE id=?',(i,))
        if not data: raise HTTPException(404)
        data=json.loads(data)
        if form.status=='Visit confirmed' and not form.slot:
            raise HTTPException(422,'Set a confirmed time')
        if data.get('version',0)!=form.version:
            raise HTTPException(409,'Request changed. Copy your notes and refresh before editing.')
        if form.status=='Visit confirmed' and form.slot:
            if form.slot.tzinfo or (form.slot.isoformat()!=data.get('slot') and form.slot<=now().replace(tzinfo=None)):
                raise HTTPException(422,'Choose a future visit time in IST')
        data.update(form.model_dump(mode='json'))
        data['version']+=1
        if form.status!='Visit confirmed': data['slot']=None
        c.execute('UPDATE website_leads SET data=? WHERE id=?',(json.dumps(data),i))
    return {'saved':True}
@app.get('/web/posts')
def published():
    with transaction(settings) as c:
        return [d for d in (json.loads(r['data']) for r in c.all('SELECT data FROM website_posts')) if d['published']]
@app.put('/web/posts/{i}',dependencies=staff)
def save(i:str,form:Story):
    if any(u and u.scheme!='https' for u in (form.media,form.captions)):
        raise HTTPException(422,'Use HTTPS links')
    if form.published:
        if form.media and not form.approved: raise HTTPException(422,'Confirm permission to publish')
        if form.category=='Gallery' and not form.media: raise HTTPException(422,'Add an image')
        if form.category=='Event' and not form.day: raise HTTPException(422,'Add event date')
        if form.category=='Parent story' and not (form.media and form.captions): raise HTTPException(422,'Add video and captions')
    data=dict(form.model_dump(mode='json',exclude={'updated'}),updated=now().isoformat())
    with transaction(settings, write=True) as c:
        if i=='new':
            c.execute('INSERT INTO website_posts VALUES (?,?)',(secrets.token_hex(12),json.dumps(data)))
        else:
            old=c.scalar('SELECT data FROM website_posts WHERE id=?',(i,))
            if not old: raise HTTPException(404)
            if form.updated!=json.loads(old)['updated']:
                raise HTTPException(409,'Post changed. Copy your text and refresh before editing.')
            c.execute('UPDATE website_posts SET data=? WHERE id=?',(json.dumps(data),i))
    return {'saved':True}
app.mount('/',StaticFiles(directory=root/'out',html=True,check_dir=False))
