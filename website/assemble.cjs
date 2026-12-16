// Assemble the public marketing pages after Next exports the staff and request tools.
const fs=require('node:fs'),{parse}=require('node-html-parser')
process.chdir(__dirname)
const read=f=>fs.readFileSync('reference/'+f,'utf8')
const brand='out/brand/'
let fonts=''
for(const [name,dir,file,weights] of [
 ['Poppins','@fontsource/poppins','poppins',[400,500,600,700,800]],
 ['Fredoka','@fontsource-variable/fredoka','fredoka',['wght']],
 ['Lexend Deca','@fontsource-variable/lexend-deca','lexend-deca',['wght']]
])for(const w of weights){
 const f=file+'-latin-'+w+'-normal.woff2'
 fs.copyFileSync('node_modules/'+dir+'/files/'+f,brand+f)
 fonts+='@font-face{font-family:"'+name+'";src:url('+f+');font-weight:'+(w==='wght'?'100 900':w)+';font-display:swap}\n'
}
fs.writeFileSync(brand+'type.css',fonts)
fs.cpSync('out/admissions','out/requests',{recursive:true})
for(const page of ['home','about','contact','gallery','programs','careers','partner','privacy','terms','admissions']){
 const inbox='octominds.branding@gmail.com'
 const root=parse(read(page+'.html').replaceAll('hello@octominds.co.in',inbox)
   .replace('Fee Estimator','Request fees')
   .replace('check availability, estimate fees','ask about availability, request fees')
   .replace('Early Registration Benefits','Confirm a place')
   .replace('Register before March 31st to avail 10% discount on admission fees.','Availability varies by centre and program. <a class="underline" href="/website/contact/">Ask the admissions team</a> about dates and current fees.')
   .replace(/\((1\.5-2\.5|2\.5-3\.5|3\.5-4\.5|4\.5-5\.5) yrs\)/g,(_,range)=>'('+range.split('-').map(n=>Number(n)+0.5).join('–')+' years)')
   .replace('360°</span> Virtual Campus Tour','Our</span> Campus Locations')
   .replace('Take an immersive walk through our colorful classrooms, play areas, and learning spaces from the comfort of your home.','Choose a campus to open its location in Google Maps.')
   .replace('Click to explore in 360° view','Explore this campus on Google Maps')
   .replace('Open 360° Tour','Open Google Maps').replace('360° Interactive View','Google Maps'))
 if(page==='home'){
   root.querySelector('main').insertAdjacentHTML('afterbegin','<h1 class="sr-only">OctoMinds Preschool and Daycare in Nagpur</h1>')
   const brochure=root.querySelector('a[href$="?subject=Brochure"]')
   brochure.setAttribute('href','mailto:'+inbox+'?subject=OctoMinds%20brochure%20request')
   brochure.innerHTML=brochure.innerHTML.replace('Brochure','Request brochure')
 }
 if(page==='careers'){
   for(const a of root.querySelectorAll('main a[href="/website/contact/"]')){
     const role=a.closest('.glass-card')?.querySelector('h3')?.text
     const job=a.text.trim()==='Apply Now'&&role?role:'General application'
     a.setAttribute('href','mailto:'+inbox+'?subject='+encodeURIComponent('Application: '+job)+'&amp;body='+encodeURIComponent('Hello OctoMinds,\n\nI would like to apply for: '+job+'\nName: \nPhone: \n'))
     a.setAttribute('aria-label','Email your résumé: '+job)
   }
   root.querySelector('main').insertAdjacentHTML('beforeend','<p class="career-note">Attach your résumé in your email app before sending. If the app doesn’t open, email <a href="mailto:'+inbox+'">'+inbox+'</a> with the position in the subject line.</p>')
 }
 for(const img of root.querySelectorAll('main img')){
   img.setAttribute('loading','lazy')
   img.setAttribute('decoding','async')
 }
 const grid=root.querySelector('.missing')?.closest('.grid')
 if(grid){
   grid.setAttribute('data-gallery','')
   grid.innerHTML='<p class="gallery-note">No photos have been published yet. <a href="/website/life/#day">Explore a school day</a> or <a href="/website/requests/#visit">plan a visit</a>.</p>'
 }
 const empty=root.querySelectorAll('h3').find(h=>h.text.includes('Stay tuned for more updates'))
 if(empty)empty.parentNode.setAttribute('data-events','')
 for(const link of root.querySelectorAll('a[href="https://www.octominds.co.in/auth"]')){
    link.setAttribute('href','/website/login/')
    link.setAttribute('aria-label','Choose a login portal')
 }
 for(const h of root.querySelectorAll('h3[id]'))if(root.querySelectorAll('#'+h.id).length>1)h.removeAttribute('id')
 for(const a of root.querySelectorAll('a[href="/website/programs/#daycare"]'))a.setAttribute('href','/website/programs/daycare/')
 const titles={home:'Preschool & Daycare in Nagpur',programs:'Programs',admissions:'Admissions',gallery:'Gallery',contact:'Contact us',about:'About us',privacy:'Privacy policy',terms:'Terms of service',partner:'Partner with us',careers:'Careers'}
 const title=titles[page]+' | OctoMinds Nagpur'
 const description={
   home:'Explore OctoMinds preschool, daycare and admissions across seven centres in Nagpur.',
   admissions:'Apply for preschool in Nagpur, find a program by age, request fees or track your OctoMinds application.',
   programs:'Compare Playgroup, Nursery, Junior KG and Senior KG at OctoMinds for children aged two to six.',
   about:'Meet OctoMinds and explore the early learning philosophy behind our Nagpur preschools.',
   contact:'Find a Nagpur centre, call OctoMinds or send a preschool enquiry to our team.',
   careers:'Explore teaching and centre management roles and send your résumé to OctoMinds Nagpur.',
   gallery:'See classroom activities and celebrations from OctoMinds centres in Nagpur.',
   partner:'Learn how to partner with OctoMinds and contact our preschool team.',
   privacy:'Learn how OctoMinds collects and handles information shared by families.',
   terms:'Read the terms for using the OctoMinds preschool website and online services.'
 }[page]
 const canonical='https://octominds.co.in/'+(page==='home'?'':page+'/')
 const dest='out/'+(page==='home'?'':page+'/')
 fs.mkdirSync(dest,{recursive:true})
 fs.writeFileSync(dest+'index.html',`<!doctype html><html lang="en-IN" class="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="canonical" href="${canonical}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary_large_image">
<meta name="description" content="${description}">
<meta property="og:title" content="${title}">
<meta property="og:type" content="website">
<meta property="og:description" content="${description}">
<meta property="og:image" content="https://octominds.co.in/play.jpg">
<link rel="icon" href="/website/octo.webp">
<link rel="stylesheet" href="/website/brand/type.css">
<link rel="stylesheet" href="/website/brand/index-CGj_4POv.css">
<link rel="stylesheet" href="/website/brand/site.css">
<script defer src="/website/brand/site.js"></script></head><body data-page="${page}"><div id="root">${root.toString()}</div></body></html>`)
}
if(process.env.WEBSITE_ONLY==='1'){
 const origin='https://octominds-preshool.onrender.com'
 for(const file of fs.readdirSync('out',{recursive:true})){
   if(!file.endsWith('.html')&&file!=='brand/site.js'&&file!=='brand/site.css')continue
   const path='out/'+file
   let html=fs.readFileSync(path,'utf8')
   if(file==='login/index.html')html=html.replace(/href="\/(parents|teachers|school)"/g,'href="'+origin+'/$1"')
   html=html.replaceAll('/website/','/')
   fs.writeFileSync(path,html)
 }
 const domain='https://octominds.co.in'
 const urls=fs.readdirSync('out',{recursive:true}).filter(f=>f.endsWith('index.html')&&!/^(404|staff|requests|login)\//.test(f))
 fs.writeFileSync('out/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(f=>'<url><loc>'+domain+'/'+f.slice(0,-10)+'</loc></url>').join('')+'</urlset>')
 fs.writeFileSync('out/robots.txt','User-agent: *\nDisallow: /web/\nSitemap: '+domain+'/sitemap.xml\n')
 fs.writeFileSync('out/.standalone','1')
}
