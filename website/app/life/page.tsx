'use client'
import {useEffect,useState} from 'react'
import {categories,request,Story} from '../web'
import {Day} from '../features'
export default function Life(){
 const [items,set]=useState<Story[]>([]),[tab,pick]=useState('All'),[state,status]=useState('Loading stories…')
 useEffect(()=>{request('posts').then((rows:Story[])=>{set(rows.sort((a,b)=>b.updated.localeCompare(a.updated)));status('')}).catch(()=>status('School updates are temporarily unavailable.'))},[])
 const shown=[...items,{category:'Blog',title:'Making goodbye a little easier',body:'Choose a small ritual before the first day. A hug, a wave at the door and a clear promise about who will return can make the morning feel familiar.\n\nPractise with a favourite toy at home. Let your child play the teacher, then swap roles. Ask the team which part of the morning your child enjoys most.',id:'settling',media:'',day:'',captions:''}].filter(x=>tab==='All'||x.category===tab)
 return <article className="portal"><small>OUR COMMUNITY</small><h1>Life at OctoMinds</h1>{items.some(x=>x.category!=='Blog')&&<div className="tabs">{['All',...categories].map((n,i)=>(n==='All'||n==='Blog'||items.some(x=>x.category===n))&&<button key={n} aria-pressed={n===tab} onClick={()=>pick(n)}>{['All','Gallery','Events','Parent stories','Blog'][i]}</button>)}</div>}
 <p role="status">{state||(!shown.length?'No updates in this section yet.':'')}</p>
 <div className="feed">{shown.map(x=><section key={x.id} className="paper"><small>{x.category} {x.day}</small><h3>{x.title}</h3>
 {x.media&&(x.category==='Parent story'?<video controls preload="none" crossOrigin="anonymous" playsInline src={x.media}><track kind="captions" label="English" srcLang="en" src={x.captions} default/></video>:<a href={x.media}><img loading="lazy" src={x.media} alt={x.title}/></a>)}
 <p style={{whiteSpace:'pre-line'}}>{x.body}</p></section>)}</div><Day/></article>
}
