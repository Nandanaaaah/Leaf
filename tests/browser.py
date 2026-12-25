"""Run in a fresh, temporary Playwright Chromium profile. Never touches your own profile."""
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect
ROOT = Path(__file__).resolve().parents[1]
EXT = ROOT / 'extension'
class Page(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.end_headers()
        self.wfile.write(b'<p style="font-size:30px;margin:100px">She sat on the <b>bank</b> of a river.</p>')
server = ThreadingHTTPServer(('127.0.0.1', 0), Page)
Thread(target=server.serve_forever,daemon=True).start()
try:
    with TemporaryDirectory() as directory, sync_playwright() as pw:
        ctx = pw.chromium.launch_persistent_context(directory,channel='chromium',headless=True,
            args=[f'--disable-extensions-except={EXT}',f'--load-extension={EXT}'])
        try:
            page=ctx.new_page()
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.locator('b').hover()
            expect(page.locator('leaf-reader-card')).to_be_visible(timeout=8000)
            worker=next(w for w in ctx.service_workers if w.url.startswith('chrome-extension://'))
            base=worker.url.rsplit('/',1)[0]
            page.keyboard.press('Escape')
            expect(page.locator('leaf-reader-card')).to_have_count(0)
            # Select the text node, not the enclosing <b> element. Leaf's
            # keyboard lookup accepts a single text-node selection.
            page.locator('b').evaluate("""element => {
                const node = element.firstChild;
                const range = document.createRange();
                range.setStart(node, 0);
                range.setEnd(node, node.length);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
            }""")
            assert page.evaluate("window.getSelection().toString()") == 'bank'
            page.keyboard.press('Alt+KeyL')
            expect(page.locator('leaf-reader-card')).to_be_visible(timeout=8000)
            page.goto(base+'/practice.html')
            page.locator('#runChecks').click()
            expect(page.locator('#result')).to_contain_text('Passed')
            page.locator('#try').click()
            expect(page.locator('#check')).to_contain_text('Popup opened')
            # Use Chromium's accessibility tree to locate the real control inside the closed shadow root.
            cdp=ctx.new_cdp_session(page)
            cdp.send('Accessibility.enable')
            nodes=cdp.send('Accessibility.getFullAXTree')['nodes']
            save=next(n for n in nodes if n.get('name',{}).get('value')=='Save meaning')
            box=cdp.send('DOM.getBoxModel',{'backendNodeId':save['backendDOMNodeId']})['model']['content']
            page.mouse.click(sum(box[::2])/4,sum(box[1::2])/4)
            page.wait_for_function("async()=>Object.keys(await chrome.storage.local.get()).some(k=>k.startsWith('saved:'))")
            page.goto(base+'/dashboard.html')
            expect(page.locator('#count')).to_have_text('1 saved')
            expect(page.locator('#spot')).to_contain_text('river')
            print('Browser checks passed')
        finally:
            ctx.close()
finally:
    server.shutdown()
    server.server_close()
