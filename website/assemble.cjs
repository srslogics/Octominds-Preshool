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
 const root=parse(read(page+'.html').replace('Fee Estimator','Request fees'))
 const grid=root.querySelector('.missing')?.closest('.grid')
 if(grid)grid.setAttribute('data-gallery','')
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
 const description='Explore OctoMinds preschool, daycare and admissions across seven centres in Nagpur.'
 const dest='out/'+(page==='home'?'':page+'/')
 fs.mkdirSync(dest,{recursive:true})
 fs.writeFileSync(dest+'index.html',`<!doctype html><html lang="en-IN" class="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:title" content="${title}">
<meta property="og:type" content="website">
<meta property="og:description" content="${description}">
<meta property="og:image" content="https://octominds-preshool.onrender.com/website/play.jpg">
<link rel="icon" href="/website/octo.webp">
<link rel="stylesheet" href="/website/brand/type.css">
<link rel="stylesheet" href="/website/brand/index-CGj_4POv.css">
<link rel="stylesheet" href="/website/brand/site.css">
<script defer src="/website/brand/site.js"></script></head><body data-page="${page}"><div id="root">${root.toString()}</div></body></html>`)
}
if(process.env.WEBSITE_ONLY==='1'){
 const origin='https://octominds-preshool.onrender.com'
 for(const file of fs.readdirSync('out',{recursive:true})){
   if(!file.endsWith('.html')&&file!=='brand/site.js')continue
   const path='out/'+file
   let html=fs.readFileSync(path,'utf8')
   if(file==='login/index.html')html=html.replace(/href="\/(parents|teachers|school)"/g,'href="'+origin+'/$1"')
   html=html.replaceAll(origin+'/website/play.jpg','https://www.octominds.co.in/play.jpg').replaceAll('/website/','/')
   fs.writeFileSync(path,html)
 }
 fs.writeFileSync('out/.standalone','1')
}
