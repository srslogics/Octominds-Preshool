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
 const root=parse(read(page+'.html'))
 for(const link of root.querySelectorAll('a[href="https://www.octominds.co.in/auth"]')){
    link.setAttribute('href','/website/login/')
    link.setAttribute('aria-label','Choose a login portal')
 }
 for(const h of root.querySelectorAll('h3[id]'))if(root.querySelectorAll('#'+h.id).length>1)h.removeAttribute('id')
 for(const a of root.querySelectorAll('a[href="/website/programs/#daycare"]'))a.setAttribute('href','/website/programs/daycare/')
 const dest='out/'+(page==='home'?'':page+'/')
 fs.mkdirSync(dest,{recursive:true})
 fs.writeFileSync(dest+'index.html',`<!doctype html><html lang="en-IN" class="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${root.querySelector('h1')?.text||'OctoMinds Preschool'} | Nagpur</title>
<link rel="icon" href="/website/octo.webp">
<link rel="stylesheet" href="/website/brand/type.css">
<link rel="stylesheet" href="/website/brand/index-CGj_4POv.css">
<link rel="stylesheet" href="/website/brand/site.css">
<script defer src="/website/brand/site.js"></script></head><body data-page="${page}"><div id="root">${root.toString()}</div></body></html>`)
}
