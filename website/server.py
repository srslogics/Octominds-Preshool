import os, secrets, hashlib
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Literal
from fastapi import FastAPI, HTTPException, Depends, Header, Request, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ConfigDict, HttpUrl
import sqlalchemy as db

root = Path(__file__).parent
url = os.getenv('WEBSITE_DATABASE_URL','')
key = os.getenv('WEBSITE_ADMIN_TOKEN','')
if len(key)<32 or (os.getenv('RENDER') and not url.startswith('postgresql')):
    raise RuntimeError('Set a long WEBSITE_ADMIN_TOKEN and configure PostgreSQL on Render')
engine = db.create_engine(url.replace('postgresql://','postgresql+psycopg://',1) or 'sqlite:///'+str(root/'.website.db'),pool_pre_ping=True)
meta = db.MetaData(schema='octoweb' if engine.dialect.name=='postgresql' else None)
def table(name):
    return db.Table(name,meta,db.Column('id',db.String,primary_key=True),db.Column('data',db.JSON,nullable=False))
leads,posts=table('leads'),table('posts')
with engine.begin() as conn:
    if meta.schema:
        conn.execute(db.text('CREATE SCHEMA IF NOT EXISTS octoweb'))
        conn.execute(db.text('REVOKE ALL ON SCHEMA octoweb FROM PUBLIC'))
    meta.create_all(conn)
app=FastAPI(docs_url=None,redoc_url=None,openapi_url=None)
@app.middleware('http')
async def headers(req:Request,call_next):
    res=await call_next(req)
    if req.url.path.startswith('/web/'):
        res.headers['Cache-Control']='no-store'
    if req.url.path.startswith('/staff'):
        res.headers['X-Robots-Tag']='noindex, nofollow'
        res.headers['Cache-Control']='no-store'
    res.headers['Referrer-Policy']='no-referrer'
    res.headers['X-Content-Type-Options']='nosniff'
    res.headers['X-Frame-Options']='DENY'
    return res

def admin(authorization:str=Header('')):
    if not secrets.compare_digest(authorization.encode(),('Bearer '+key).encode()):
        raise HTTPException(401,'Staff access required')
staff=[Depends(admin)]
class Form(BaseModel):
    model_config=ConfigDict(str_strip_whitespace=True,extra='forbid')
class Lead(Form):
    kind:Literal['Enquiry','Fees','Visit','Application']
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
    if form.kind=='Visit' and (not form.visit or form.visit<now().date()):
        raise HTTPException(422,'Select today or a future date')
    if form.kind=='Application' and not (form.child and form.age):
        raise HTTPException(422,'Child name and age required')
    ref=secrets.token_urlsafe(18)
    data=dict(form.model_dump(mode='json'),created=now().isoformat(),status='New',owner='',notes='',slot=None,follow=None)
    with engine.begin() as c:
        c.execute(leads.insert().values(id=digest(ref),data=data))
    return {'reference':ref}
@app.post('/web/track')
def track(form:Track):
    with engine.connect() as c:
        row=c.scalar(db.select(leads.c.data).where(leads.c.id==digest(form.reference)))
    if not row: raise HTTPException(404,'Check your reference')
    return {k:row[k] for k in ['status','centre','program','kind','slot']}
@app.get('/web/admin',dependencies=staff)
def dashboard():
    with engine.connect() as c:
        return {t.name:[dict(data,id=i) for i,data in c.execute(db.select(t))] for t in (leads,posts)}
@app.put('/web/leads/{i}',dependencies=staff)
def update(i:str,form:Update):
    with engine.begin() as c:
        data=c.scalar(db.select(leads.c.data).where(leads.c.id==i).with_for_update())
        if not data: raise HTTPException(404)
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
        c.execute(leads.update().where(leads.c.id==i).values(data=data))
    return {'saved':True}
@app.get('/web/posts')
def published():
    with engine.connect() as c:
        return [d for d in c.scalars(db.select(posts.c.data)) if d['published']]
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
    with engine.begin() as c:
        if i=='new':
            c.execute(posts.insert().values(id=secrets.token_hex(12),data=data))
        else:
            old=c.scalar(db.select(posts.c.data).where(posts.c.id==i).with_for_update())
            if not old: raise HTTPException(404)
            if form.updated!=old['updated']:
                raise HTTPException(409,'Post changed. Copy your text and refresh before editing.')
            c.execute(posts.update().where(posts.c.id==i).values(data=data))
    return {'saved':True}
app.mount('/',StaticFiles(directory=root/'out',html=True,check_dir=False))
