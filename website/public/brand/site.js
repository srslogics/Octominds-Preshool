'use strict'
const one=(s,root=document)=>root.querySelector(s)
const many=(s,root=document)=>Array.from(root.querySelectorAll(s))
const page=document.body.dataset.page
const go=path=>location.assign('/website/'+path)
const toggleTheme=dark=>{
 document.documentElement.classList.toggle('dark',dark)
 document.documentElement.classList.toggle('light',!dark)
}
toggleTheme(localStorage.getItem('om-site-theme')!=='light')
const chat=one('[aria-label="Chat on WhatsApp"]')
if(chat)setTimeout(()=>chat.classList.remove('opacity-0','translate-x-8','pointer-events-none'),800)
const topBar=one('header')
const compact=one('#scrolled')?.content.querySelector('header')
if(compact){
 const update=()=>{
 const next=scrollY>45?compact:topBar
 if(one('header')!==next)one('header').replaceWith(next)
 }
 update()
 addEventListener('scroll',update,{passive:true})
}
const menu=document.createElement('nav')
menu.id='mobile-links'
menu.hidden=true
menu.innerHTML='<a href="/website/">Home</a><a href="/website/programs/">Programs</a><a href="/website/about/">About</a><a href="/website/contact/">Contact</a><a href="/website/partner/">Partner with Us</a><a href="/website/login/">Login</a>'
document.body.append(menu)
const invite=document.createElement('dialog')
invite.className='invite'
invite.innerHTML=`<button type="button" aria-label="Close">×</button><h2>🎊 Octominds Preschool<br><strong>Annual Function Registration</strong></h2>
<p>Send a request to your centre. Your reference is not an entry pass. The centre will confirm availability.</p>
<form>
<label>Centre<select name="centre" required><option value="">Select your centre</option>${['Ambazari','Friends Colony','Indraprasth (London Street)','Jaripatka','Khapri (MIHAN)','Manish Nagar','Trimurti Nagar'].map(n=>'<option>'+n+'</option>').join('')}</select></label>
<label>Child’s name<input name="child" required maxlength="60"></label>
<label>Class<select required name="program"><option value="">Select class</option><option>Playgroup</option><option>Nursery</option><option>Junior KG</option><option>Senior KG</option><option>Daycare</option><option>Evening activities</option></select></label>
<label>Attendees including child<input type="number" min="1" max="99" name="count" required></label>
<label>Parent or guardian<input name="parent" minlength="2" maxlength="90" required></label>
<label>Mobile (+91)<input type="tel" name="phone" pattern="[6-9][0-9]{9}" placeholder="10 digits" required></label>
<label>Email<input type="email" name="email" maxlength="180" required></label>
<label><input type="checkbox" required> I consent to storing these details and being contacted about this event.</label>
<button type="submit">Send registration request</button></form><p role="status"></p>`
document.body.append(invite)
one('[aria-label="Close"]',invite).onclick=()=>invite.close()
const registration=one('form',invite)
registration.onsubmit=async e=>{
 e.preventDefault()
 const {count,email,...details}=Object.fromEntries(new FormData(registration))
 const status=one('[role=status]',invite),submit=one('button[type=submit]',registration)
 submit.disabled=true;status.textContent='Sending…'
 try{
 const result=await fetch('/website/web/leads',{method:'POST',headers:{'Content-Type':'application/json'},
 body:JSON.stringify({...details,kind:'Annual Function',consent:true,message:'Attendees: '+count+' · Email: '+email})})
 if(!result.ok)throw Error()
 const {reference}=await result.json()
 registration.reset();registration.hidden=true
 status.textContent='Request received. Save your private reference: '+reference
 const link=document.createElement('a');link.href='/website/requests/#track';link.textContent='Track request';status.append(link)
 }catch{status.textContent='Request not confirmed. Check your details or call +91 88050 44455.'}
 finally{submit.disabled=false}
}
if(page==='home'&&!location.hash&&!sessionStorage.getItem('om-invite')){
 sessionStorage.setItem('om-invite','seen')
 setTimeout(()=>{if(scrollY<30)invite.showModal()},1300)
}
addEventListener('keydown',e=>{if(e.key==='Escape')menu.hidden=true})
const video=one('video')
if(video){
 video.muted=true
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)video.pause()
 else video.play().catch(()=>{})
 const play=one('[aria-label="Pause video"]'),mute=one('[aria-label="Unmute video"]')
 const original=play.innerHTML,speaker=mute.innerHTML
 const sync=()=>{
 play.ariaLabel=video.paused?'Play video':'Pause video'
 play.innerHTML=video.paused?'▶':original
 mute.ariaLabel=video.muted?'Unmute video':'Mute video'
 mute.innerHTML=video.muted?speaker:'🔊'
 }
 video.onplay=video.onpause=video.onvolumechange=sync
 play.onclick=()=>video.paused?video.play():video.pause()
 mute.onclick=()=>video.muted=!video.muted
 sync()
}
function activate(tab){
 const tabs=many('[role=tab]',tab.closest('[role=tablist]'))
 if(page==='admissions'&&tab!==tabs[0]){
 go('requests/#'+['application','enquiry','fees','track'][tabs.indexOf(tab)])
 return
 }
 for(const t of tabs){
 const active=t===tab
 t.dataset.state=active?'active':'inactive'
 t.setAttribute('aria-selected',String(active))
 t.tabIndex=active?0:-1
 const pane=document.getElementById(t.getAttribute('aria-controls'))
 pane.hidden=!active
 pane.dataset.state=t.dataset.state
 }
}
for(const t of many('[role=tab]')){
 t.onclick=()=>activate(t)
 t.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 const list=many('[role=tab]',t.parentElement)
 const next=list[(list.indexOf(t)+(e.key==='ArrowRight'?1:-1)+list.length)%list.length]
 next.focus();activate(next)
 }
}
if(page==='admissions'){
 const tab=location.hash.slice(1)||new URLSearchParams(location.search).get('tab')
 if(['visit','track','fees','enquiry'].includes(tab))location.replace('/website/requests/#'+tab)
}
for(const b of many('button[aria-controls][data-orientation=vertical]')){
 b.onclick=()=>{
 const panel=document.getElementById(b.getAttribute('aria-controls'))
 panel.hidden=!panel.hidden
 b.setAttribute('aria-expanded',String(!panel.hidden))
 panel.dataset.state=b.dataset.state=panel.hidden?'closed':'open'
 }
}
for(const b of many('#faqs button')){
 const panel=b.nextElementSibling
 if(!panel)continue
 b.setAttribute('aria-expanded','false')
 b.onclick=()=>{
 const open=b.getAttribute('aria-expanded')==='true'
 panel.style.maxHeight=open?'0':panel.scrollHeight+'px'
 b.setAttribute('aria-expanded',String(!open))
 }
}
const tour=one('#virtual-tour-heading')?.closest('section')
if(tour){
 const buttons=many('button',tour)
 const choices=buttons.slice(-2)
 const names=['Manish Nagar','Khapri (MIHAN)']
 const styles=choices.map(b=>b.className)
 let current=0
 choices.forEach((b,i)=>b.onclick=()=>{
 current=i
 choices.forEach((c,j)=>{c.className=styles[Number(j!==i)];c.setAttribute('aria-pressed',String(j===i))})
 one('h3',tour).textContent=names[i]+' Campus'
 })
 for(const b of buttons.slice(0,-2))b.onclick=()=>window.open('https://maps.app.goo.gl/'+['2DBSnzZk2RbWgbVZ7','M3m3RjryqxuRhbNy8'][current],'_blank','noopener')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b?.ariaLabel==='Toggle menu'){menu.hidden=!menu.hidden;return}
 menu.hidden=true
 if(!b||b.closest('a')||b.onclick)return
 if(b.ariaLabel==='Toggle theme'){
 const dark=!document.documentElement.classList.contains('dark')
 toggleTheme(dark);localStorage.setItem('om-site-theme',dark?'dark':'light');return
 }
 const label=b.textContent.trim()
 if(label.includes('Annual Function'))invite.showModal()
 else if(b===chat||/WhatsApp|Chat with us/.test(label))location.assign('https://wa.me/918805044455')
 else if(/Apply Now|Send Your Resume/.test(label))location.assign('mailto:hello@octominds.co.in?subject=Careers')
 else if(label.includes('+91'))location.assign('tel:+918805044455')
})
for(const form of many('main form')){
 const submit=one('button[type=submit]',form)||many('button',form).at(-1)
 const fields=many('input,textarea',form)
 const [parent]=fields,phone=one('input[type=tel]',form),email=one('input[type=email]',form)
 const application=page==='admissions'
 const program=one('select',form)
 if(application){
 one('[role=combobox]',form)?.remove()
 program.removeAttribute('style');program.removeAttribute('aria-hidden');program.tabIndex=0
 program.className=parent.className;program.required=true
 program.innerHTML='<option value="">Select program</option>'+['Playgroup','Nursery','Junior KG','Senior KG','Daycare'].map(n=>'<option>'+n+'</option>').join('')
 program.setAttribute('aria-label','Program')
 fields[1].maxLength=60;fields[2].maxLength=15
 }
 for(const f of fields)f.setAttribute('aria-label',f.closest('div').querySelector('label')?.textContent||f.placeholder)
 parent.minLength=2;parent.maxLength=90;phone.required=true
 phone.removeAttribute('pattern');phone.maxLength=16
 const msg=one('textarea',form)
 if(msg)msg.maxLength=350
 email.maxLength=130
 submit.insertAdjacentHTML('beforebegin','<label class="extra-field">Centre<select required><option value="">Choose a centre</option>'+['Ambazari','Friends Colony','Indraprasth (London Street)','Jaripatka','Khapri (MIHAN)','Manish Nagar','Trimurti Nagar'].map(n=>'<option>'+n+'</option>').join('')+'</select></label><label class="extra-field"><input type="checkbox" required> I agree to OctoMinds storing my details and contacting me about this request.</label>')
 const status=document.createElement('p')
 status.className='response';status.setAttribute('role','status');form.append(status)
 form.onsubmit=async e=>{
 e.preventDefault()
 const number=phone.value.replace(/[ +()-]/g,'').replace(/^91(?=\d{10}$)/,'')
 if(!/^[6-9]\d{9}$/.test(number)){status.textContent='Enter a 10-digit Indian mobile number.';return}
 const body={parent:parent.value,phone:number,centre:one('.extra-field select',form).value,consent:true,kind:application?'Application':'Enquiry',program:program?.value||'Undecided',message:[email.value,msg?.value].filter(Boolean).join('\n')}
 if(application)Object.assign(body,{child:fields[1].value,age:fields[2].value})
 submit.disabled=true;status.textContent='Sending…'
 try{
 const r=await fetch('/website/web/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!r.ok)throw Error()
 const {reference}=await r.json()
 status.textContent='Received. Save your private reference: '+reference+' '
 const a=document.createElement('a');a.href='/website/requests/#track';a.textContent='Check progress';status.append(a)
 form.reset()
 }catch{status.textContent='Submission not confirmed. Please check your details or call +91 88050 44455.'}
 finally{submit.disabled=false}
 }
}
