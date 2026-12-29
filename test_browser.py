"""Local browser checks. Install Python Playwright and its Chromium, then run python test_browser.py. Set CHROMIUM_BIN to use an existing browser."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
url = (Path(__file__).parent / 'index.html').resolve().as_uri()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'))
    for width in [360, 1280, 320]:
        p = b.new_page(viewport={'width': width, 'height': 800}, accept_downloads=True)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.set_default_timeout(6000)
        c = p.click
        f = p.fill
        val = p.input_value

        def check(label):
            assert not errors, errors
            overflow = p.evaluate('document.documentElement.scrollWidth-innerWidth')
            assert overflow <= 0, (width, label, overflow)
        p.goto(url)
        check('start')
        c('#quickPair')
        for i in range(4):
            c('[data-source="0"]')
            c('[data-conf]')
            c('#reveal')
            check('reveal')
            c('#nextPair')
        assert p.is_visible('#again')
        for i in range(7):
            c(f'[data-tab="{i}"]')
            check(i)
        c('[data-tab="1"]')
        p.locator('[data-round]').nth(1).click()
        assert 'late library' in p.inner_text('#lab h1').lower()
        p.goto(url + '?d=1#missing')
        check('missing')
        assert 'planned to test' in p.inner_text('#suggestions')
        assert 'Study plan detected' in p.inner_text('#suggestions')
        c('#readingChoice button:nth-child(3)')
        assert 'Exactly' in p.inner_text('#findings')
        f('#rewrite', 'Test revision')
        f('#editReason', 'No outcomes')
        with p.expect_download() as d:
            c('#takeNote')
        assert 'No outcomes' in d.value.path().read_text()
        f('#sourceText', 'We compared 200 samples. Results showed that 54 samples had errors.')
        f('#claimText', '54 samples had errors.')
        c('#scan')
        assert val('#rewrite') == 'Test revision' and val('#editReason') == 'No outcomes'
        c('#readingChoice button:first-child')
        c('#takeNote')
        assert 'pin at least' in p.inner_text('#noteStatus')
        c('#suggestions button[aria-pressed]')
        check('pins')
        with p.expect_download() as d:
            c('#takeNote')
        note = d.value.path().read_text()
        assert '54 samples' in note and 'Sentence ' in note and ('quizzes' not in note)
        c('#wipe')
        assert val('#sourceText')
        p.once('dialog', lambda d: d.accept())
        c('#wipe')
        assert not val('#sourceText')
        c('#abstract')
        assert not val('#rewrite')
        check('abstract')
        c('#suggestions button:first-of-type')
        assert p.evaluate('sourceText.selectionEnd>sourceText.selectionStart')
        p.goto(url + '?d=2#pilot')
        check('pilot')
        assert p.is_visible('#scenario')
        c('[data-tab="0"]')
        c('#check')
        assert p.inner_text('.warn')
        for i in range(3):
            for k in ['evidence', 'answer']:
                c('[data-key="' + k + '"]')
            f('#draft', 'A meaningful revision.')
            f('#reason', 'The study measured attendance.')
            c('#check')
            check('practice')
            if not i:
                assert p.is_visible('#baseScore')
            c('#revise summary')
            f('#second', 'Revised again')
            c('#advance')
        assert 'Revised again' in p.inner_text('#review')
        check('review')
        p.goto(url + '?d=3#switch')
        check('switch')
        assert p.is_visible('#reveal')
        print(width, 'OK')
        p.close()
