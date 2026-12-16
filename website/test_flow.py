import os,secrets,tempfile
from fastapi.testclient import TestClient
with tempfile.TemporaryDirectory() as folder:
    os.environ.update(SQLITE_PATH=folder+'/test.db',TURSO_DATABASE_URL='',ENVIRONMENT='development')
    os.environ['WEBSITE_ADMIN_TOKEN']=secrets.token_hex(32)
    if __package__:
        from website.server import app, initialize_website
    else:
        from server import app, initialize_website
    initialize_website()
    c=TestClient(app)
    headers={'Authorization':'Bearer '+os.environ['WEBSITE_ADMIN_TOKEN']}
    assert c.get('/web/admin').status_code==401
    for kind in ['Visit','Application','Fees','Enquiry','Annual Function']:
        payload=dict(kind=kind,centre='Ambazari',parent='Test',phone='9999999999',program='Nursery',consent=True,child='Test',age='3',visit='2099-02-03')
        assert c.post('/web/leads',json=dict(payload,consent=False)).status_code==422
        if kind=='Annual Function':
            assert c.post('/web/leads',json=payload).status_code==422
            payload['message']='Attendees: 2'
        ref=c.post('/web/leads',json=payload).json()['reference']
        ident=next(x['id'] for x in c.get('/web/admin',headers=headers).json()['leads'] if x['kind']==kind)
        change=dict(status='Visit confirmed',slot='2099-02-03T10:00',owner='Staff',notes='Internal')
        assert c.put('/web/leads/'+ident,json=change).status_code==401
        assert c.put('/web/leads/'+ident,json=dict(change,slot='2001-01-01T12:00'),headers=headers).status_code==422
        assert c.put('/web/leads/'+ident,json=change,headers=headers).is_success
        assert c.put('/web/leads/'+ident,json=change,headers=headers).status_code==409
        result=c.post('/web/track',json={'reference':ref}).json()
        assert result['slot'] and not set(result).intersection(['phone','parent','notes','child','owner'])
    story=dict(category='Gallery',title='Test',body='Test image',media='https://example.org/photo.jpg',approved=False,published=False)
    assert c.put('/web/posts/new',headers=headers,json=story).is_success
    assert not c.get('/web/posts').json()
    path='/web/posts/'+c.get('/web/admin',headers=headers).json()['posts'][0]['id']
    story['updated']=c.get('/web/admin',headers=headers).json()['posts'][0]['updated']
    story['published']=True
    assert c.put(path,headers=headers,json=story).status_code==422
    story['approved']=True
    assert c.put(path,headers=headers,json=story).is_success
    assert len(c.get('/web/posts').json())==1
    print('Lead, staff, tracking and publishing checks passed')
