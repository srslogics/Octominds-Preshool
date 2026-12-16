// Run after WEBSITE_ONLY=1 npm run build.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const {parse} = require('node-html-parser')
process.chdir(__dirname)
assert(fs.existsSync('out/.standalone'))
const origin = 'https://octominds.co.in'
const pages = new Map()
for (const file of fs.readdirSync('out',{recursive:true})) {
  if (!file.endsWith('index.html') || file.startsWith('404/')) continue
  const path = '/' + file.slice(0,-10)
  const doc = parse(fs.readFileSync('out/'+file,'utf8'))
  assert.equal(doc.querySelectorAll('h1').length,1,path)
  if (doc.querySelector('body[data-page]')) {
    assert.equal(doc.querySelector('link[rel=canonical]').getAttribute('href'),origin+path)
    assert(!doc.querySelector('.missing'),path)
  }
  pages.set(path,doc)
}
for (const [path,doc] of pages) {
  for (const el of doc.querySelectorAll('a[href],img[src],source[src],script[src],link[rel=stylesheet]')) {
    const url = new URL(el.getAttribute('href')||el.getAttribute('src'),origin+path)
    if (url.origin!==origin) continue
    const target = pages.get(url.pathname)
    if (!target) assert(fs.statSync('out'+url.pathname).isFile(),path+' → '+url)
    if (target && url.hash && url.pathname!=='/requests/') {
      assert(target.querySelector('[id="'+url.hash.slice(1)+'"]'),path+' → '+url)
    }
  }
}
assert.equal(pages.get('/careers/').querySelectorAll('main a[href*="subject=Application"]').length,4)
console.log('Checked internal links, assets and headings on',pages.size,'pages')
