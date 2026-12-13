"""Exercise the public sculpture, scroll treatment and downloadable website."""
from pathlib import Path
from tempfile import TemporaryDirectory
import sys,struct,wave,io,math
from playwright.sync_api import sync_playwright,expect

live='live' in sys.argv
base='https://parasjaveri.github.io/silkglass/' if live else Path.cwd().as_uri()+'/'
engines=[s for s in sys.argv[1:] if s!='live'] or ['chromium','webkit','firefox']
song=io.BytesIO()
with wave.open(song,'wb') as out:
    out.setparams((1,2,22050,0,'NONE',''))
    out.writeframes(b''.join(struct.pack('<h',int(20000*math.sin(i*.023))) for i in range(22050*7)))
with sync_playwright() as pw, TemporaryDirectory() as d:
 for engine in engines:
    b=getattr(pw,engine).launch()
    errors=[]
    p=b.new_page(offline=not live,viewport={'width':1366,'height':860},reduced_motion='no-preference')
    p.on('pageerror',lambda e:errors.append(str(e)[:150]))
    p.set_default_timeout(12500)
    p.add_init_script("""window.peak=0;
      if(window.AnalyserNode){const read=AnalyserNode.prototype.getByteFrequencyData;
      AnalyserNode.prototype.getByteFrequencyData=function(arr){
        read.call(this,arr);window.peak=Math.max(window.peak,...arr)
      }}""")
    p.goto(base+'resonance.html',timeout=40000)
    for width,height in [(1366,860),(390,844),(320,640),(300,510),(812,375)]:
        p.set_viewport_size({'width':width,'height':height})
        for fraction in [0,.25,.5,.75,1]:
            p.evaluate("f=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*f)",fraction)
            p.wait_for_timeout(110)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
            rect=p.locator('.transport').bounding_box()
            assert rect['x']>=-1 and rect['x']+rect['width']<=width+1,(width,rect)
            if fraction in [0,.5,1] and height>540:
                expect(p.locator('.forms [aria-pressed=true]')).to_have_text(['Ember','Current','Iris'][int(fraction*2)])
    p.set_viewport_size({'width':1120,'height':760})
    p.click('.forms button:first-child')
    if p.evaluate('!!(window.AudioContext||window.webkitAudioContext)'):
        p.click('.listen')
        expect(p.locator('.listen')).to_have_text('Pause')
        p.wait_for_function('window.peak>20')
        p.click('.listen')
        p.evaluate('window.peak=0')
        p.set_input_files('.recording input',{'name':'private.wav','mimeType':'audio/wav','buffer':song.getvalue()})
        expect(p.locator('.listen')).to_have_text('Pause')
        p.wait_for_function('window.peak>80')
        p.click('.reset')
        expect(p.locator('.listen')).to_have_text('Play sound')
    else:
        expect(p.locator('.listen')).to_be_hidden()
        print(engine,'Web Audio unavailable, checked fallback')
    p.click('.freeze')
    p.locator('.depth input').press('End')
    expect(p.locator('output')).to_have_text('100%')
    p.click('.expand')
    expect(p.locator('.deck')).to_be_hidden()
    p.keyboard.press('Escape')
    expect(p.locator('.deck')).to_be_visible()
    p.wait_for_timeout(240)
    image=lambda:p.locator('canvas').evaluate("c=>c.toDataURL()")
    before=image()
    p.mouse.move(440,340);p.mouse.down();p.mouse.move(610,370,steps=6);p.mouse.up()
    p.wait_for_timeout(180)
    assert before!=image(),'drag'
    with p.expect_download() as download:p.click('.still')
    path=Path(d)/'art.png'
    download.value.save_as(path)
    assert struct.unpack('>II',path.read_bytes()[16:24])==(2400,1800)
    p.click('.forms button:nth-child(2)')
    p.click('a[href="index.html#resonance/Current/100"]')
    expect(p.locator('[name=scene]')).to_have_value('resonance')
    expect(p.locator('[name=sceneShape]')).to_have_value('Current')
    expect(p.locator('[name=sceneDepth]')).to_have_value('100')
    f=p.frame_locator('.frame iframe')
    expect(f.locator('#resonance .transport')).to_be_in_viewport()
    f.locator('.forms button').last.click()
    f.locator('.depth input').press('Home')
    expect(p.locator('[name=sceneShape]')).to_have_value('Iris')
    expect(p.locator('[name=sceneDepth]')).to_have_value('0')
    p.fill('[name=name]','Kai Smith')
    p.select_option('[name=story]','cards')
    p.click('#work summary')
    p.fill('#work .title','An original project')
    p.click('#download')
    with p.expect_download() as download:p.click('#confirm')
    path=Path(d)/'site.html'
    download.value.save_as(path)
    html=path.read_text('utf8')
    assert 'private.wav' not in html and 'Noa Ellis' not in html
    site=b.new_page(offline=True,reduced_motion='no-preference')
    site.on('pageerror',lambda e:errors.append(str(e)[:150]))
    site.goto(path.as_uri())
    expect(site.locator('#work.story h3')).to_have_text('An original project')
    expect(site.locator('.forms [aria-pressed=true]')).to_have_text('Iris')
    expect(site.locator('output')).to_have_text('0%')
    site.locator('.forms button').last.click()
    expect(site.locator('.forms button').last).to_have_attribute('aria-pressed','true')
    if p.evaluate('!!(window.AudioContext||window.webkitAudioContext)'):
        site.click('.listen')
        expect(site.locator('.listen')).to_have_text('Pause')
    site.emulate_media(reduced_motion='reduce')
    expect(site.locator('.freeze')).to_be_hidden()
    site.locator('#work').scroll_into_view_if_needed()
    expect(site.locator('#work .entry')).to_have_css('transform','none')
    site.close()
    p.on('dialog',lambda d:d.accept())
    p.click('#clear')
    p.set_input_files('#saved',path)
    expect(p.locator('[name=scene]')).to_have_value('resonance')
    expect(p.locator('[name=story]')).to_have_value('cards')
    expect(p.locator('[name=sceneShape]')).to_have_value('Iris')
    expect(p.locator('[name=sceneDepth]')).to_have_value('0')
    assert not errors,errors
    print(engine,'5 scroll positions, drag, PNG, editor, offline and reopen OK',flush=True)
    b.close()
