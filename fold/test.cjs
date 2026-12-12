const fs=require('node:fs'), assert=require('node:assert/strict');
const fold=require('./fold.js'), {createSite}=require('./site.js');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
for(const site of ['gallery','portfolio','journal']){
 const html=fs.readFileSync(require('node:path').join(__dirname,'examples',site+'.html'),'utf8');
 const data=fold.fromHTML(html,{url:'parasjaveri.com',ink:'lime'});
 const out=fold.pack(png,data); const reopened=fold.unpack(out);
 assert.equal(reopened.url,'https://parasjaveri.com/');assert.equal(reopened.ink,'lime');
 assert.equal(createSite(reopened.site),html);
 console.log(site,html.length,out.length,'PASS');
 const broken=out.slice(); broken[broken.length-31]^=2;
 assert.throws(()=>fold.unpack(broken),/Damaged/);
 assert.throws(()=>fold.unpack(out.slice(0,-8)));
}
assert.throws(()=>fold.unpack(png),/original PNG/);
assert.throws(()=>fold.fromHTML('<div>unrelated</div>'));
const label='नमस्ते | 山 / café';
const item={site:{name:label,work:[],writing:[]}};
assert.equal(fold.unpack(fold.pack(png,item)).site.name,label);
console.log('Damaged, truncated, stripped, unrelated, Unicode PASS');
