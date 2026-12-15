const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createSite,readSite,website} = require('../site.js');
const sample=require('../example.json');
const page=createSite(sample);
assert.ok(!page.includes('id="resonance"'));
for (const layout of ['signature','gallery','journal']) {
  const html=createSite({...sample,layout,story:'cards',scene:'resonance'});
  const model=readSite(html);
  assert.equal(model.scene,'resonance');
  assert.equal(model.story,'cards');
  assert.equal(createSite(model),html);
  assert.ok(html.includes('class="section story" id="work"'));
  assert.ok(html.indexOf('class="hero"')<html.indexOf('id="resonance"'));
  assert.ok(!html.includes('src="https:'));
  const card=require('../fold/fold.js').fromHTML(html);
  assert.equal(card.site.scene,'resonance');
  assert.equal(card.site.story,'cards');
}
for(const [name,layout] of [['gallery','gallery'],['journal','journal'],['portfolio','signature']]){
  const example=fs.readFileSync(require.resolve('../'+name+'.html'),'utf8').trim();
  const data=readSite(example);
  assert.equal(data.layout,layout);
  assert.equal(createSite(data).trim(),example);
}
assert.equal(page.trim(),fs.readFileSync(require.resolve('../portfolio.html'),'utf8').trim());
const read = html => JSON.parse(decodeURIComponent(html.match(/<meta name="silkglass" content="([^"]+)">/)[1]));
assert.equal(createSite(read(page)),page);
assert.throws(()=>createSite({}));
assert.equal(website('example.org/hello'),'https://example.org/hello');
assert.equal(website('example.org:8443/hello'),'https://example.org:8443/hello');
assert.equal(website('localhost:3000'),'https://localhost:3000/');
assert.throws(()=>website('example.org:70000'));
assert.throws(()=>website('https://bad link'));
assert.throws(()=>website('example.org%20more'));
assert.equal(website('example.org/my project'),'https://example.org/my%20project');
assert.equal(website(''),'');
assert.throws(()=>website('file:///tmp/letter'));
const me=createSite({name:'A & B',bio:'Words <pictures>',motion:'plain',work:[{title:'Test',url:'example.org'}]});
for(const value of ['A &amp; B','Words &lt;pictures&gt;','https://example.org/','data:font/woff2','MIT License','SIL OPEN FONT LICENSE'])assert.ok(me.includes(value));
for(const value of ['<canvas aria-hidden="true">','hello@example.com','id="writing"','href="#about"','src="http'])assert.ok(!me.includes(value));
// The plain layout includes the theme switch but no running wave renderer.
assert.equal(me.match(/<script>/g).length,1);
assert.ok(me.includes('id="appearance"')&&!me.includes('id="motion"'));
for(const scheme of ['light','dark','system']){
  const html=createSite({...sample,scheme});
  assert.equal(readSite(html).scheme||'system',scheme);
  assert.ok(html.includes('data-scheme="'+scheme+'"'));
  assert.equal(createSite(readSite(html)),html);
}
assert.equal(createSite({...sample,scheme:'unknown'}),page);
for(const file of ['site.js','assets/theme.js','gallery.html','portfolio.html','journal.html']){
  const pinned='../fold/'+(file.endsWith('html')?'examples/':'')+file;
  assert.ok(fs.readFileSync(require.resolve('../'+file)).equals(fs.readFileSync(require.resolve(pinned))),file+' differs in Fold');
}
assert.equal(createSite(read(me)),me);
const brief=createSite({name:'Sam'});
assert.doesNotMatch(brief,/<nav|<footer|href="#top"|href="#main"/);
assert.match(createSite({name:'Sam',email:'sam@example.org'}),/href="mailto:sam@example.org"/);
const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const model={...sample,layout:'gallery',work:[{title:'A'}, {title:'B',image,alt:'Cover & spine'}]};
const gallery=createSite(model);
assert.equal(gallery.split(image).length,2);
assert.match(gallery,/alt="Cover &amp; spine"/);
assert.equal(readSite(gallery).work[1].image,image);
assert.equal(createSite(readSite(gallery)),gallery);
assert.throws(()=>readSite(gallery.replace('data-cover="1"','data-cover="0"')));
assert.throws(()=>readSite('<h1>Unrelated page</h1>'));
assert.throws(()=>createSite({name:'X',work:[{title:'Example',image:'https://example.org/test.png'}]}));
const journal=createSite({...model,layout:'journal'});
assert.ok(journal.indexOf('id="writing"')<journal.indexOf('id="work"'));
assert.ok(gallery.indexOf('id="work"')<gallery.indexOf('id="writing"'));
assert.equal(createSite(readSite(journal)),journal);
const legacy=read(page);
delete legacy.layout;
assert.equal(createSite(legacy),page);
console.log('PASS · HTML, links, empty sections, embedded font, licences, layout order, image round-trip and reopening');

// Keep the interactive component gallery on the homepage after every rebuild.
{
  const home=fs.readFileSync('index.html','utf8');
  for(const id of ['eclipse','glide','ink']){
    assert.ok(home.includes('href="#'+id+'"') && home.includes('id="source-'+id+'"'),id);
  }
  for(const link of ['studio.html','fold/index.html','guide.html']){
    assert.ok(home.includes('href="'+link+'"'),link);
  }
  assert.ok(home.includes('id="cloth"'));
  assert.ok(fs.readFileSync('studio.html','utf8').includes('silkglass-draft-1:'));
}
