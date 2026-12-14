"""Run offline by default. 'live' publishes and revokes two synthetic examples."""
from pathlib import Path
import sys, tempfile
from playwright.sync_api import sync_playwright, expect

root = 'https://parasjaveri.github.io/silkglass/'
api = 'https://silkglass-stories.parasjaveri.workers.dev/v1'
live = 'live' in sys.argv
remote = live or 'service' in sys.argv
engines = [n for n in sys.argv[1:] if n not in ('live','service')] or ['chromium']
photos = [Path('stories') / f'{i}.jpg' for i in (2, 0, 1)]
with sync_playwright() as pw, tempfile.TemporaryDirectory() as temp:
 for engine in engines:
    b = getattr(pw, engine).launch()
    blobs, errors, uploads = {}, [], []
    def mock(route):
        req = route.request
        if req.url.startswith('blob:'):return route.continue_()
        if req.url.startswith(root):
            path = req.url[len(root):].split('#')[0]
            return route.fulfill(path=Path(path + 'index.html' if not path or path.endswith('/') else path))
        assert req.url.startswith(api), req.url
        if remote:return route.continue_()
        headers = {'Access-Control-Allow-Origin': 'https://parasjaveri.github.io',
                   'Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS',
                   'Access-Control-Allow-Headers':'Content-Type,X-Remove'}
        if req.method == 'OPTIONS':
            return route.fulfill(status=204, headers=headers)
        if req.method == 'POST':
            key = str(len(uploads)).zfill(36)
            blobs[api + '/' + key] = req.post_data_buffer
            assert req.post_data_buffer and len(req.post_data_buffer)>1000
            return route.fulfill(status=201, headers=headers, json={
                'id':key, 'expires':2100000000000, 'remove':'example'})
        if req.method == 'DELETE':
            del blobs[req.url]
            return route.fulfill(status=204, headers=headers)
        route.fulfill(status=200 if req.url in blobs else 404,headers=headers,
                      body=blobs.get(req.url,b''),content_type='application/octet-stream')
    def visit(url, width=1366):
        p=b.new_page(reduced_motion='reduce', viewport={'width':width,'height':820})
        p.on('pageerror',lambda e: errors.append(str(e)[:160]))
        p.on('request',lambda req:uploads.append(req) if req.method=='POST' else None)
        if not live:p.route('**/*',mock)
        p.set_default_timeout(75000 if remote else 8000)
        p.goto(url,timeout=95000)
        return p
    p=visit(root)
    expect(p.locator('.story-sample img')).to_be_visible()
    expect(p.locator('.story-sample')).to_have_attribute('href','stories/index.html#preview')
    expect(p.locator('.story-sample')).to_have_attribute('rel','noopener')
    p.locator('a[href="stories/index.html"]').click()
    expect(p.locator('h1')).to_have_text('First light')
    with p.expect_file_chooser() as chooser:p.click('#choose')
    assert chooser.value.is_multiple()
    chooser.value.set_files(photos)
    p.fill('#title','Alpine notebook')
    p.fill('#heading','The summit')
    p.fill('#alt','Sun on snow')
    p.fill('#caption','Three frames </script> & a trail.')
    p.click('#later')
    p.click('#earlier')
    p.click('button[value=done]')
    expect(p.locator('h1')).to_have_text('The summit')
    p.goto(root+'stories/index.html#preview')
    expect(p.locator('h1')).to_have_text('First light')
    expect(p.locator('#exit')).to_be_visible()
    p.click('#exit')
    p.click('#edit')
    p.fill('#heading','Edited example')
    p.click('button[value=done]')
    expect(p.locator('h1')).to_have_text('Edited example')
    p.reload()
    expect(p.locator('h1')).to_have_text('Edited example')
    p.goto(root+'stories/index.html')
    expect(p.locator('h1')).to_have_text('The summit')
    p.click('#preview')
    expect(p.locator('#create')).to_be_hidden()
    p.click('#next')
    expect(p.locator('section').nth(1)).to_be_in_viewport()
    p.click('#exit')
    with p.expect_download() as dl:p.click('#save')
    path=Path(temp)/'story.html'
    dl.value.save_as(path)
    offline=b.new_page(offline=True)
    offline.goto(path.as_uri())
    expect(offline.locator('h1')).to_have_text('The summit')
    expect(offline.locator('article p').first).to_have_text('Three frames </script> & a trail.')
    offline.wait_for_function('Array.from(document.images).every(i=>i.naturalWidth>0)')
    offline.click('#exit')
    offline.click('#edit')
    expect(offline.locator('#alt')).to_have_value('Sun on snow')
    offline.close()
    p.set_input_files('#project',path)
    p.click('#share')
    p.check('#accept-terms')
    p.click('#sharing .close')
    p.click('#share')
    assert not uploads
    def publish(f):
        expect(f.locator('#accept-terms')).not_to_be_checked()
        expect(f.locator('#agreement a')).to_have_attribute('href','../terms.html')
        expect(f.locator('#publish')).to_be_disabled()
        count=len(uploads)
        f.locator('#accept-terms').check()
        expect(f.locator('#publish')).to_be_enabled()
        f.locator('#accept-terms').uncheck()
        expect(f.locator('#publish')).to_be_disabled()
        assert len(uploads)==count
        f.locator('#accept-terms').check()
        f.locator('#publish').click()
        expect(f.locator('#complete')).to_be_visible(timeout=120000 if remote else 12000)
        expect(f.locator('#qr svg')).to_be_visible()
        return f.locator('#address').input_value()
    def revoke(url):
        p.once('dialog',lambda dialog:dialog.accept())
        p.click('#manage')
        p.locator('#entries .row button').last.click()
        expect(p.locator('#links')).to_be_hidden(timeout=30000)
        gone=visit(url,390)
        expect(gone.locator('#loading')).to_contain_text('removed',timeout=60000)
        gone.close()
    url=publish(p)
    assert len(uploads)==1 and b'Alpine notebook' not in uploads[-1].post_data_buffer
    p.click('#sharing .close')
    try:
        r=visit(url,390)
        expect(r.locator('h1')).to_have_text('The summit',timeout=60000)
        expect(r.locator('#create')).to_be_hidden()
        expect(r.locator('#report-link')).to_have_attribute('href','../terms.html#contact')
        expect(r.locator('section img')).to_have_count(3)
        r.wait_for_function('Array.from(document.images).every(i=>i.naturalWidth>0)')
        for width in [320,390,768,1440]:
            r.set_viewport_size({'width':width,'height':720})
            assert r.evaluate('document.documentElement.scrollWidth<=innerWidth')
        r.close()
    finally:revoke(url)
    print(engine,'story editor, download, reader and deletion passed',flush=True)
    p.goto(root,timeout=90000)
    p.set_input_files('#saved',Path('gallery.html'))
    expect(p.locator('[name=name]')).to_have_value('Noa Ellis')
    p.fill('[name=name]','Gallery sample')
    p.click('#download')
    p.click('#send-site')
    f=p.frame_locator('#site-links iframe')
    expect(f.locator('#summary')).to_contain_text('2 photos',timeout=50000 if live else 10000)
    assert len(uploads)==1
    url=publish(f)
    p.click('#return')
    p.goto(root+'stories/',timeout=90000)
    try:
        r=visit(url,390)
        site=r.frame_locator('iframe')
        expect(site.locator('h1')).to_contain_text('Gallery sample',timeout=60000)
        expect(site.locator('#work img')).to_have_count(2)
        expect(r.locator('#report-link')).to_have_attribute('href','../terms.html#contact')
        r.close()
    finally:revoke(url)
    assert not errors,errors
    b.close()
    print(engine,'shared gallery, fresh reader and deletion passed',flush=True)
