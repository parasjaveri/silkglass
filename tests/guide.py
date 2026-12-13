"""Run from the project root with Python Playwright. Use 'live' for GitHub Pages."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json, sys

live = 'live' in sys.argv
base = 'https://parasjaveri.github.io/silkglass/' if live else Path.cwd().as_uri() + '/'
version = json.loads(Path('package.json').read_text(encoding='utf8'))['version']
release = 'https://parasjaveri.github.io/silkglass/releases/silkglass-' + version + '.tgz'
with sync_playwright() as pw:
    for engine in ('chromium', 'webkit'):
        browser = getattr(pw, engine).launch()
        errors = []
        for width, height, scheme in [(1440, 900, 'light'), (320, 650, 'dark'), (390, 844, 'light')]:
            page = browser.new_page(viewport={'width': width, 'height': height}, color_scheme=scheme,
                                    reduced_motion='reduce', offline=not live)
            page.set_default_timeout(12000)
            page.on('pageerror', lambda exc: errors.append(str(exc)[:140]))
            page.goto(base + 'components.html', timeout=40000)
            guide = page.locator('.guide-link')
            expect(guide).to_be_visible()
            rect = guide.bounding_box()
            assert rect['x'] + rect['width'] < page.locator('.step').bounding_box()['x']
            guide.click()
            expect(page).to_have_url(base+'guide.html')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert page.locator('.terminal code').first.text_content() == 'npm install ' + release
            expect(page.locator('a[download]').first).to_have_attribute('href', release)
            assert page.locator('a[href]').count() >= 15
            if not live:
                for link in page.locator('a[href]').all():
                    href = link.get_attribute('href')
                    if not href.startswith(('https:', '#')):
                        assert Path(href.split('#')[0]).is_file(), href
            page.locator('.preview img').last.scroll_into_view_if_needed()
            page.wait_for_function('Array.from(document.images).every(i => i.naturalWidth > 0)')
            page.locator('nav a[href="#install"]').click()
            page.evaluate("""Object.defineProperty(navigator,'clipboard',{value:{
                writeText: async text => { window.testCopy = text; }
            },configurable:true})""")
            page.locator('#copy').click()
            expect(page.locator('#status')).to_have_text('Commands copied.')
            assert page.evaluate('window.testCopy') == 'npm install '+release+'\nnpx silkglass add eclipse --dir demo'
            page.evaluate("Object.defineProperty(navigator,'clipboard',{value:undefined})")
            page.locator('#copy').click()
            expect(page.locator('#status')).to_contain_text('Commands selected')
            assert page.evaluate('getSelection().toString()').split() == page.evaluate('window.testCopy').split()
            target = {1440: 'eclipse', 320: 'ink', 390: 'glide'}[width]
            page.locator('a[href="components.html#'+target+'"]').click()
            expect(page.locator('header nav [aria-current=page]')).to_have_text(target.capitalize())
            page.close()
        assert not errors, errors
        browser.close()
        print(engine, 'guide, release links, copy + fallback and component navigation OK', flush=True)
