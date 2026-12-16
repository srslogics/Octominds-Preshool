'use client'
import {useEffect,useState,useRef} from 'react'
import {programs} from './content'

export const centres=['Ambazari','Friends Colony','Indraprasth (London Street)','Jaripatka','Khapri (MIHAN)','Manish Nagar','Trimurti Nagar']
const tours:Record<string,string>={'Manish Nagar':'2DBSnzZk2RbWgbVZ7','Khapri (MIHAN)':'M3m3RjryqxuRhbNy8'}
export function Finder(){
 const [centre,select]=useState('')
 const query=encodeURIComponent('Octominds Preschool '+centre+' Nagpur Maharashtra')
 return <div className="finder"><div><div className="locations">{centres.map(n=><button key={n} aria-pressed={n===centre} onClick={()=>select(n)}>{n}</button>)}</div>
 <p aria-live="polite">{centre||'Select a centre to see its location.'}</p>
 {centre&&<><a className="btn" href={'https://wa.me/918805044455?text='+encodeURIComponent('Hello OctoMinds, could I visit your '+centre+' centre?')}>Enquire on WhatsApp ↗</a> <a className="more" href={'https://www.google.com/maps/search/?api=1&query='+query}>Directions ↗</a></>}
 <h3>Campus locations on Google Maps</h3>{Object.entries(tours).map(([n,code])=><a className="tour" key={n} href={'https://maps.app.goo.gl/'+code+'?g_st=aw'}>{n} ↗</a>)}</div>
 <div className="map">{centre?<iframe title={centre+' on Google Maps'} src={'https://maps.google.com/maps?q='+query+'&z=16&output=embed'} />:<div><span>⌖</span>Explore Nagpur<br/>Choose one of our seven centres</div>}</div></div>
}
export function Age(){
 const [age,set]=useState('')
 const choices:Record<string,number[]>={'Under 2':[4],'2':[0],'3':[1],'4':[2],'5':[3],'6+':[5]}
 return <section className="age" id="discover"><label>Age when joining <select value={age} onChange={e=>set(e.target.value)}><option value="">Select age</option>{['Under 2','2','3','4','5','6+'].map(n=><option key={n} value={n}>{n} years</option>)}</select></label>
 <div aria-live="polite">{age&&<><p>Programs to explore</p>{choices[age].map(i=><a className="btn" key={i} href={process.env.NEXT_PUBLIC_SITE_BASE+'/programs/'+programs[i][0]+'/'}>{programs[i][1]} →</a>)}<p>For guidance only. Confirm age cutoffs and availability with your centre.</p></>}</div></section>
}
export function Guide(){
 const menu=useRef<HTMLDetailsElement>(null)
 useEffect(()=>{
 const nav=document.querySelector<HTMLDetailsElement>('header details')
 const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'&&nav?.open){nav.open=false;nav.querySelector('summary')?.focus()}}
 document.addEventListener('keydown',escape)
 const close=(e:Event)=>{
 if(nav&&(!nav.contains(e.target as Node)||(e.target as Element).closest('a')))nav.open=false
 if(menu.current&&!menu.current.contains(e.target as Node))menu.current.open=false}
 document.addEventListener('click',close)
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){if(!media.matches)e.target.animate([{transform:'translateY(16px)'},{transform:'none'}],{duration:460});observer.unobserve(e.target)}}))
 document.querySelectorAll('.cards a,.steps li').forEach(el=>observer.observe(el))
 return ()=>{observer.disconnect();document.removeEventListener('keydown',escape);document.removeEventListener('click',close)}
 },[])
 return <details className="guide" ref={menu} onKeyDown={e=>{if(e.key==='Escape'&&menu.current)menu.current.open=false}}><summary aria-label="Octo’s guide"><img src={`${process.env.NEXT_PUBLIC_SITE_BASE}/octo.webp`} alt=""/></summary><div onClick={()=>{if(menu.current)menu.current.open=false}}><strong>Ask Octo</strong><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/admissions/?tab=recommend`}>Find a program →</a><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/life/#day`}>Explore a school day →</a><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/approach/`}>Discover Panch Tatva →</a><a href="#centres">Explore centres & maps →</a></div></details>
}
export function Day(){return <section id="day"><small>A SAMPLE MORNING</small><h2>A morning at school</h2><ol className="steps">{[['Morning circle','A familiar song and a chance to greet friends.'],['Explore together','Build, paint or test a new idea with a teacher.'],['Pause for a snack','Practise washing hands and unpacking a lunchbox.'],['Time to move','Try balancing, hopping and playing in pairs.'],['Story and goodbye','Choose a favourite moment to share at home.']].map(([t,d])=><li key={t}><strong>{t}</strong><br/>{d}</li>)}</ol></section>}
export function Film({src}:{src:string}){
 const ref=useRef<HTMLVideoElement>(null)
 const [playing,set]=useState(false)
 useEffect(()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)ref.current?.play().catch(()=>{})},[])
 return <><video ref={ref} src={src} poster={`${process.env.NEXT_PUBLIC_SITE_BASE}/play.webp`} muted loop playsInline onPlaying={()=>set(true)} onPause={()=>set(false)} aria-label="Classroom film"/><button className="film" onClick={()=>playing?ref.current?.pause():ref.current?.play().catch(()=>{})}>{playing?'Pause':'Play'} film</button></>
}
