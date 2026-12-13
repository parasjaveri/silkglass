"""Check what a first-time visitor can see, change, save and reopen."""
from pathlib import Path
import sys, tempfile
from playwright.sync_api import sync_playwright, expect

live = 'live' in sys.argv
base = 'https://parasjaveri.github.io/silkglass/' if live else Path.cwd().as_uri() + '/'
home = base if live else base + 'index.html'
engines = [arg for arg in sys.argv[1:] if arg != 'live'] or ['chromium', 'webkit', 'firefox']
with sync_playwright() as pw, tempfile.TemporaryDirectory() as d:
    for engine in engines:
        browser = getattr(pw, engine).launch()
        errors = []
        for width, height in [(1440,900), (390,844), (320,640)]:
            p = browser.new_page(viewport={'width':width, 'height':height}, offline=not live,
                                 reduced_motion='reduce', color_scheme='light')
            p.on('pageerror',lambda e:errors.append(str(e)[:120]))
            p.set_default_timeout(12000)
            p.goto(home,timeout=40000)
            frame = p.frame_locator('.frame iframe')
            name = p.locator('input[name=name]')
            expect(frame.locator('h1')).to_contain_text('Hi, I’m Noa Ellis.')
            expect(frame.locator('.hero canvas').first).to_be_visible()
            expect(p.locator('.bar nav a[aria-current]')).to_have_text('Site editor')
            expect(name).to_have_value('')
            for el in (name, frame.locator('h1'), frame.locator('.actions .primary')):
                box = el.bounding_box()
                assert box and box['y'] >= 0 and box['y'] + box['height'] <= height, (width,box)
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if width < 800:
                p.click('#mobile-card')
                expect(p.locator('#switch')).to_have_text('Edit site')
                expect(frame.locator('h1')).to_be_visible()
                p.click('#switch')
            p.fill('[name=name]', 'Alex Rivera')
            expect(frame.locator('h1')).to_contain_text('Hi, I’m Alex Rivera.')
            expect(frame.locator('body')).not_to_contain_text('Noa Ellis')
            expect(p.locator('#local-state')).to_contain_text('Draft saved')
            p.locator('nav a[href="components.html"]').click()
            expect(p.locator('#eclipse')).to_be_visible()
            p.locator('a[href="studio.html"]').first.click()
            expect(name).to_have_value('Alex Rivera')
            p.locator('.logo').click()
            expect(name).to_have_value('Alex Rivera')
            if width == 390:
                p.fill('[name=bio]', 'I design books.')
                p.click('#download')
                with p.expect_download() as event:
                    p.click('#confirm')
                path = Path(d) / (engine + '-site.html')
                event.value.save_as(path)
                exported = browser.new_page(offline=True)
                exported.goto(path.as_uri())
                expect(exported.locator('h1')).to_contain_text('Alex Rivera')
                expect(exported.locator('body')).to_contain_text('I design books.')
                expect(exported.locator('body')).not_to_contain_text('Noa Ellis')
                exported.close()
                p.on('dialog',lambda dialog:dialog.accept())
                p.click('#clear')
                p.set_input_files('#saved',path)
                expect(name).to_have_value('Alex Rivera')
            p.close()
        for part in ('eclipse','glide','ink'):
            p = browser.new_page(offline=not live, reduced_motion='reduce')
            p.on('pageerror',lambda e:errors.append(str(e)[:120]))
            p.goto(home+'#'+part,wait_until='commit',timeout=40000)
            p.wait_for_url('**/components.html#'+part,timeout=30000)
            expect(p.locator('header nav [aria-current]')).to_have_text(part.capitalize())
            p.close()
        assert not errors,errors
        print(engine, 'live example, name, draft, offline HTML, reopen and old component links OK',flush=True)
        browser.close()
