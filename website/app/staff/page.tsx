'use client'
import {useState} from 'react'
import {centres} from '../features'
import {request,categories,Story} from '../web'
type Lead={version?:number,id:string,created:string,parent:string,phone:string,kind:string,centre:string,program:string,child:string,age:string,message:string,visit:string,slot:string,status:string,notes:string,owner:string,follow:string}
export default function Staff(){
 const [token,auth]=useState(''),[data,set]=useState<{leads:Lead[],posts:Story[]}>(),[msg,say]=useState(''),[busy,wait]=useState(false),[filter,choose]=useState(''),[cms,show]=useState(false)
 async function run(key:string,path?:string,form?:HTMLFormElement){
 wait(true);say('')
 try{
 if(path&&form){
 const v=Object.fromEntries(new FormData(form))
 await request(path,path.startsWith('posts')?{...v,media:v.media||null,captions:v.captions||null,day:v.day||null,published:!!v.published,approved:!!v.approved}:{...v,follow:v.follow||null,slot:v.slot||null},key,'PUT')
 if(path==='posts/new')form.reset()
 say('Saved')
 }
 set(await request('admin',undefined,key));auth(key)
 }catch(e){say((e as Error).message)}finally{wait(false);document.getElementById('feedback')?.scrollIntoView({block:'center'})}
 }
 function editor(x?:Story){return <form className="paper" onSubmit={e=>{e.preventDefault();run(token,'posts/'+(x?.id||'new'),e.currentTarget)}}>
 {x&&<input type="hidden" name="updated" value={x.updated}/>}<label>Section<select name="category" defaultValue={x?.category}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Title<input required name="title" defaultValue={x?.title}/></label><label>Description or article<textarea rows={5} required name="body" defaultValue={x?.body}/></label>
 <label>Event date<input type="date" name="day" defaultValue={x?.day||''}/></label><label>HTTPS image or parent video URL<input type="url" name="media" defaultValue={x?.media||''}/></label><label>Video captions URL (.vtt)<input type="url" name="captions" defaultValue={x?.captions||''}/></label>
 <label><span><input type="checkbox" name="approved" defaultChecked={x?.approved}/> Permission to publish media verified</span></label>
 <label><span><input type="checkbox" name="published" defaultChecked={x?.published}/> Publish on School life</span></label>
 <button disabled={busy} className="btn">Save content</button></form>}
 const rows=(data?.leads||[]).filter(x=>!filter||filter===x.centre).sort((a,b)=>b.created.localeCompare(a.created))
 return <article className="read portal"><small>STAFF ONLY</small><h1>School office</h1><div id="feedback" role="status">{msg}</div>
 {!data?<form className="paper" onSubmit={e=>{e.preventDefault();run(String(new FormData(e.currentTarget).get('key')))}}><label>Staff access token<input required name="key" type="password" autoComplete="off"/></label><button className="btn" disabled={busy}>Sign in</button></form>:<>
 <div className="tabs"><button aria-pressed={!cms} onClick={()=>show(false)}>Enquiries</button><button aria-pressed={cms} onClick={()=>show(true)}>Publishing</button><button disabled={busy} onClick={()=>run(token)}>Refresh</button><button disabled={busy} onClick={()=>location.reload()}>Sign out</button></div>
 {cms?<><details><summary>+ New post</summary>{editor()}</details>{data.posts.map(x=><details key={x.id+x.updated}><summary>{x.title} · {x.published?'Public':'Draft'}</summary>{editor(x)}</details>)}</>:<>
 <select aria-label="Filter centre" value={filter} onChange={e=>choose(e.target.value)}><option value="">All centres</option>{centres.map(n=><option key={n}>{n}</option>)}</select>
 <p>{rows.length} requests · {rows.filter(x=>x.status==='New').length} new</p>
 {rows.map(x=><details key={x.id+(x.version||0)}><summary>{x.parent} · {x.kind} · {x.centre} · {x.status}</summary>
 <p>{x.created.slice(0,10)} · {x.program} · <a href={'tel:+91'+x.phone}>{x.phone}</a><br/>{x.child} {x.age} {x.visit&&'Requested '+x.visit}<br/>{x.message}</p>
 <form className="paper" onSubmit={e=>{e.preventDefault();run(token,'leads/'+x.id,e.currentTarget)}}>
 <input type="hidden" name="version" value={x.version||0}/><label>Status<select name="status" defaultValue={x.status}>{['New','Contacted','Visit confirmed','Under review','Admitted','Closed'].map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Confirmed visit (IST) · select Visit confirmed to save<input name="slot" type="datetime-local" defaultValue={x.slot||''}/></label>
 <label>Assigned to<input name="owner" defaultValue={x.owner}/></label><label>Follow up on<input type="date" name="follow" defaultValue={x.follow||''}/></label><label>Internal notes<textarea name="notes" defaultValue={x.notes}/></label><button disabled={busy} className="btn">Save request</button></form></details>)}</>}</>}</article>
}
