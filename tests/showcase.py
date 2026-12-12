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
 p=visit(address('index.html'))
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
   p.fill('#width','180')
   p.select_option('#mode','dark')
   expect(p.locator('#preview button')).to_have_attribute('aria-checked','true')
   assert p.locator('#preview button').bounding_box()['width']==180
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
  offline.context.close()
  p.click('#close')
 p.context.close()
 print(engine,'drag, config, downloads, keyboard and mobile OK',flush=True)
 p=visit(address('fold/index.html'))
 p.wait_for_selector('body[data-ready=true]')
 p.click('#edit')
 p.fill('#name','Inés Chen')
 p.fill('#bio','I design tools for learning languages.')
 p.click('#apply')
 p.click('#png')
 expect(p.locator('#shareLink')).to_be_visible()
 url=p.input_value('#linkText')
 assert url.startswith('https://parasjaveri.github.io/silkglass/fold/#card=') and len(url)<=2000
 p.click('#shareLink')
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
 p.context.close()
 assert not errors,errors
 print(engine,'card link in fresh context and truncated link OK',flush=True)
 b.close()
with sync_playwright() as pw,tempfile.TemporaryDirectory() as d:
 for engine in [arg for arg in sys.argv[1:] if arg!='live'] or ['chromium']:run(pw,engine,Path(d))
