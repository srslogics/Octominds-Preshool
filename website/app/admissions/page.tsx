'use client'
import {useState,useEffect} from 'react'
import {programs} from '../content'
import {centres,Age} from '../features'
import {request} from '../web'
const modes=['Enquiry','Fees','Visit','Application','Track']
export default function Admissions(){
 const [kind,pick]=useState('Enquiry'),[busy,setBusy]=useState(false),[msg,say]=useState(''),[ref,setRef]=useState('')
 useEffect(()=>{function sync(){const k=location.hash.slice(1)||new URLSearchParams(location.search).get('tab')||'';if(k==='centres'||k==='discover')return;pick(modes.find(m=>m.toLowerCase()===k)||'Enquiry');say('')}sync();window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])
 useEffect(()=>{if(ref)document.getElementById('receipt')?.focus()},[ref])
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date())
 useEffect(()=>{
 const q=new URLSearchParams(location.search)
 if(location.hash!=='#fees')return
 const program=document.querySelector<HTMLSelectElement>('select[name=program]')
 const note=document.querySelector<HTMLTextAreaElement>('textarea[name=message]')
 const value=q.get('program')
 if(program&&value&&programs.some(p=>p[1]===value))program.value=value
 const extras=(q.get('extras')||'').split(', ').filter(x=>['Transport Service','Meals Program'].includes(x))
 if(note&&extras.length)note.value='Please include: '+extras.join(', ')
 },[])
 return <article className="read portal"><small>ADMISSIONS · NAGPUR</small><h1>Admissions</h1><p>Ask about fees, request a visit or send an application. Keep your private reference to check progress here.</p>
 <div className="tabs">{modes.map(m=><a key={m} aria-current={kind===m?'page':undefined} href={'#'+m.toLowerCase()}>{m}</a>)}</div>
 {ref&&<aside id="receipt" tabIndex={-1} role="status">Saved. Copy this private reference before leaving.<strong style={{display:'block',overflowWrap:'anywhere'}}>{ref}</strong><a href="#track">Check progress →</a></aside>}
 <form className="paper" aria-busy={busy} onSubmit={async e=>{e.preventDefault();const f=e.currentTarget;const data=Object.fromEntries(new FormData(f));say('');setBusy(true)
 try{if(kind==='Track'){const d=await request('track',data);if(location.hash==='#track'||(!location.hash&&kind==='Track'))say([d.kind,d.centre,d.program,d.status,d.slot&&d.slot.replace('T',' ')+' IST'].filter(Boolean).join(' · '))}
 else{const d=await request('leads',{...data,kind,consent:true});setRef(d.reference);f.reset()}}
 catch(err){say((err as Error).message)}finally{setBusy(false)}}}>
 <fieldset disabled={busy}>
 <label hidden={kind!=='Track'}><span hidden={kind!=='Track'}>Private reference</span><input key={ref} hidden={kind!=='Track'} disabled={kind!=='Track'} required name="reference" defaultValue={ref}/></label><fieldset hidden={kind==='Track'} disabled={kind==='Track'}>
 <h2>{kind==='Visit'?'Request a school visit':kind==='Fees'?'Ask for a fee breakdown':kind==='Application'?'Apply for admission':'Talk to our team'}</h2>
 <label>Parent or guardian<input name="parent" required minLength={2} maxLength={90}/></label>
 <label>Mobile number (+91)<input type="tel" name="phone" required pattern="[6-9][0-9]{9}" placeholder="10 digits"/></label>
 <label>Preferred centre<select required name="centre" defaultValue=""><option value="" disabled>Choose a centre</option>{centres.map(n=><option key={n}>{n}</option>)}</select></label>
 <label>Program<select name="program"><option>Undecided</option>{programs.map(p=><option key={p[0]}>{p[1]}</option>)}</select></label>
 <fieldset hidden={kind!=='Application'} disabled={kind!=='Application'}><label>Child’s first name<input required name="child" maxLength={60}/></label><label>Age at entry<input required name="age" maxLength={15} placeholder="e.g. 3 years"/></label></fieldset>
 <fieldset hidden={kind!=='Visit'} disabled={kind!=='Visit'}><label>Preferred date · subject to confirmation<input type="date" name="visit" min={today} required/></label></fieldset>
 <label>Anything else? (optional)<textarea name="message" maxLength={500}/></label>
 <label><span><input required type="checkbox"/> I agree to OctoMinds storing these details and contacting me about this request.</span></label></fieldset></fieldset>
 <button disabled={busy} className="btn">{busy?'Please wait…':kind==='Track'?'Check status':kind==='Visit'?'Request a visit':kind==='Fees'?'Request fees':'Send '+kind.toLowerCase()} →</button>
 <div role="status">{msg}</div></form><Age/></article>
}
