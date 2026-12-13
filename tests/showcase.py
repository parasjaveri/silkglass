"""Run from root with Python Playwright. Pass 'live' to exercise GitHub Pages."""
import sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base=Path.cwd()
live='live' in sys.argv
def run(pw,engine,out):
 b=getattr(pw,engine).launch()
 errors=[]
 def visit(url):
  p=b.new_page(viewport={'width':1366,'height':815},color_scheme='light',offline=not live,reduced_motion='reduce')
  p.on('pageerror',lambda error: errors.append(str(error)[:130]))
  p.set_default_timeout(8000)
  p.goto(url,timeout=35000)
  return p
 def address(path):
  return 'https://parasjaveri.github.io/silkglass/'+path if live else (base/path).as_uri()
 p=visit(address('components.html'))
 s=p.locator('#eclipse')
 expect(s).to_be_visible()
 def pull(direction):
  box=s.bounding_box()
  x=box['x']+box['width']*(.268 if direction>0 else .732)
  y=box['y']+box['height']*.5
  p.mouse.move(x,y);p.mouse.down()
  p.mouse.move(x+direction*.232*box['width'],y,steps=6)
  expect(s).to_have_attribute('data-dragging','')
  assert abs(float(p.locator('#cloth canvas').last.evaluate('el=>el.style.opacity'))-.88)<.04
  p.mouse.move(x+direction*.46*box['width'],y,steps=6)
  p.mouse.up()
  expect(s).to_have_attribute('aria-checked','true' if direction==1 else 'false')
 pull(1)
 if live or engine=='chromium':
  p.reload()
  expect(s).to_have_attribute('aria-checked','true')
 pull(-1)
 assert p.evaluate("""()=>{
  const host=document.createElement('button');
  host.type='submit';host.textContent='Theme';host.setAttribute('aria-label','Original');
  host.style.setProperty('--sg-w','96px');document.body.append(host);
  const control=SilkglassEclipse.mount(host,{width:144});
  control.destroy();control.set(true);control.destroy();
  const ok=host.textContent==='Theme'&&host.type==='submit'&&!host.hidden&&
    host.getAttribute('aria-label')==='Original'&&!host.hasAttribute('role')&&
    !host.hasAttribute('aria-checked')&&host.style.getPropertyValue('--sg-w')==='96px';
  host.remove();return ok
 }""")
 assert p.evaluate("""()=>{
  const nav=document.createElement('nav');nav.style.position='fixed';
  nav.innerHTML='<button>Test</button>';document.body.append(nav);
  const control=SilkglassGlide.mount(nav);
  const fixed=getComputedStyle(nav).position==='fixed';
  nav.style.color='red';control.destroy();
  const ok=fixed&&nav.style.color==='red'&&!nav.querySelector('span');nav.remove();return ok
 }""")
 for id in ['eclipse','glide','ink']:
  p.click('header nav a[href="#'+id+'"]')
  expect(p.locator('h1')).to_have_text(id.title())
  for w in [1440,851,768,390,320]:
   p.set_viewport_size({'width':w,'height':815})
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert p.evaluate("""()=>{const b=document.querySelector('header nav').getBoundingClientRect();
     const r=document.querySelector('.links').getBoundingClientRect();return b.right<=r.left||b.top>=r.bottom}"""),(id,w,'nav overlap')
  p.click('#use')
  if id=='eclipse':
   p.click('#preview button')
   p.fill('#width','180')
   expect(p.locator('#preview button')).to_have_attribute('aria-checked','true')
   p.select_option('#mode','light')
   expect(p.locator('#preview button')).to_have_attribute('aria-checked','false')
   p.select_option('#mode','dark')
   expect(p.locator('#preview button')).to_have_attribute('aria-checked','true')
   assert p.locator('#preview button').bounding_box()['width']==180
  if id=='glide':
   p.locator('#preview button').nth(1).click()
   p.fill('#duration','480')
   expect(p.locator('#preview [aria-current]')).to_have_text('Writing')
  for framework in ['Next.js','React','HTML']:
   p.get_by_role('button',name=framework,exact=True).click()
   code=p.input_value('#snippet')
   assert ('"use client"' in code)==(framework=='Next.js')
   assert ('destroy()' in code)==(framework!='HTML')
   (out/(id+'-'+framework+'.txt')).write_text(code,encoding='utf8')
  with p.expect_download() as download:p.click('#downloadDemo')
  path=out/(id+'.html')
  download.value.save_as(path)
  offline=visit(path.as_uri())
  selector={'eclipse':'[role=switch]','ink':'em svg path','glide':'nav span'}[id]
  expect(offline.locator(selector)).to_be_visible()
  if id=='eclipse':
   offline.locator(selector).press('Enter')
   expect(offline.locator('html')).to_have_attribute('data-scheme','light')
  if id=='glide':
   offline.get_by_text('Writing',exact=True).click()
   expect(offline.locator('nav [aria-current]')).to_have_text('Writing')
   assert offline.url==path.as_uri()+'#writing'
   offline.get_by_text('About',exact=True).press('Enter')
   expect(offline.locator('nav [aria-current]')).to_have_text('About')
   offline.go_back()
   expect(offline.locator('nav [aria-current]')).to_have_text('Writing')
  offline.context.close()
  p.click('#close')
 p.context.close()
 print(engine,'drag, config, downloads, keyboard and mobile OK',flush=True)
 p=visit(address('fold/index.html'))
 p.wait_for_selector('body[data-ready=true]')
 # Hold the next render until the user cancels and reopens the editor.
 p.evaluate("""()=>{
  const original=HTMLCanvasElement.prototype.toBlob;
  HTMLCanvasElement.prototype.toBlob=function(cb,...args){
   HTMLCanvasElement.prototype.toBlob=original;
   return original.call(this,blob=>{window.releaseCover=()=>cb(blob)},...args);
  }
 }""")
 p.click('#edit')
 p.fill('#name','Canceled edit')
 p.click('#apply')
 p.wait_for_function('!!window.releaseCover')
 p.keyboard.press('Escape')
 expect(p.locator('#editor')).not_to_be_visible()
 p.click('#edit')
 expect(p.locator('#name')).to_be_enabled()
 p.evaluate('releaseCover()')
 expect(p.locator('#hit')).not_to_have_attribute('aria-label','Unfold website for Canceled edit')
 p.fill('#name','Inés Chen')
 p.fill('#bio','I design tools for learning languages.')
 p.fill('#url','one.example.org')
 p.fill('#project','Atlas')
 p.fill('#projecturl','example.org:8443/atlas')
 p.fill('#story','Word games')
 p.click('#apply')
 p.click('#png')
 expect(p.locator('#shareLink')).to_be_visible()
 url=p.input_value('#linkText')
 assert url.startswith('https://parasjaveri.github.io/silkglass/fold/#card=') and len(url)<=2000
 p.click('#shareLink')
 with p.expect_download() as download:p.click('#animated')
 animated=out/'quick.html'
 download.value.save_as(animated)
 p.context.close()
 p=visit(address('fold/index.html'))
 p.wait_for_selector('body[data-ready=true]')
 with p.expect_file_chooser() as picker:p.click('#open')
 picker.value.set_files(animated)
 expect(p.locator('#edit span')).to_have_text('Edit card')
 p.click('#edit')
 expect(p.locator('#project')).to_be_visible()
 expect(p.locator('#project')).to_have_value('Atlas')
 expect(p.locator('#story')).to_have_value('Word games')
 expect(p.locator('#projecturl')).to_have_value('https://example.org:8443/atlas')
 p.fill('#url','after.example.org')
 p.click('#apply')
 p.click('#unfold')
 site=p.frame_locator('#viewer iframe')
 expect(site.locator('#work a')).to_have_count(2)
 expect(site.locator('#work a').last).to_have_attribute('href','https://after.example.org/')
 expect(site.locator('a[href="https://one.example.org/"]')).to_have_count(0)
 p.context.close()
 if not live:url=address('fold/index.html')+'#'+url.split('#')[1]
 p=visit(url)
 expect(p.locator('h1')).to_have_text('Inés Chen')
 assert p.locator('#hit').bounding_box()['width']>220
 p.set_viewport_size({'width':390,'height':844})
 expect(p.locator('#edit')).not_to_be_visible()
 p.click('#hit')
 assert p.locator('#viewer iframe').bounding_box()['height']>400
 expect(p.frame_locator('#viewer iframe').locator('h1')).to_contain_text('Inés')
 expect(p.frame_locator('#viewer iframe').locator('body')).to_contain_text('learning languages')
 p.context.close()
 p=visit(url[:-3])
 expect(p.locator('#sharedError')).to_be_visible()
 expect(p.locator('#unfold')).not_to_be_visible()
 p.click('#sharedError a')
 expect(p.locator('#receive')).to_be_visible()
 if not live:
  expect(p.locator('#getSample')).to_contain_text('Book-portfolio.png')
  expect(p.locator('#sampleFile')).to_have_count(0)
  with p.expect_file_chooser() as sample:p.click('#choose')
  sample.value.set_files(base/'fold/media/Book-portfolio.png')
  expect(p.frame_locator('#viewer iframe').locator('#work img')).to_have_count(2,timeout=15000)
 p.context.close()
 assert not errors,errors
 print(engine,'card link in fresh context and truncated link OK',flush=True)
 b.close()
with sync_playwright() as pw,tempfile.TemporaryDirectory() as d:
 for engine in [arg for arg in sys.argv[1:] if arg!='live'] or ['chromium']:run(pw,engine,Path(d))
