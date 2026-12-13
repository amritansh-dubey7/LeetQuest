"""
The history import in real Chromium, against a FAKE leetcode.com. It proves the
extension handles these response shapes; it cannot prove that the real LeetCode
still sends them. Run `npm run build` first.
"""
import json, os, re, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = str(ROOT / 'dist')
SHOTS = os.environ.get('SHOTS')

# Run at about local noon, so time-of-day titles cannot change the totals.
offset = 12 - time.gmtime().tm_hour
os.environ['TZ'] = f'Etc/GMT{-offset:+d}' if offset else 'Etc/GMT'
if hasattr(time, 'tzset'):
    time.tzset()

# Real boss problem slugs, padded with filler problems.
LISTED = sorted(set(re.findall(r'([a-z0-9-]+):[EMH]\b', (ROOT / 'src/bosses/problems.ts').read_text())))

def row(slug, level, status):
    return {'titleSlug': slug, 'title': slug.replace('-', ' ').title(), 'difficulty': level,
            'status': status, 'topicTags': [{'slug': 'array'}]}

SOLVED = [row(s, ['Easy', 'Medium', 'Hard'][i % 3], 'ac') for i, s in enumerate(LISTED[:120])]
SOLVED += [row(f'filler-{i}', 'Medium', 'ac') for i in range(130)]
UNSOLVED = [row(f'unsolved-{i}', 'Hard', None if i % 2 else 'notac') for i in range(60)]
EVERY = UNSOLVED[:30] + SOLVED + UNSOLVED[30:]

state = {'signed_in': False, 'classic': True, 'pages': 0}
errors = []

def handle(route):
    url = route.request.url
    def reply(body, status=200):
        route.fulfill(status=status, content_type='application/json', body=json.dumps(body))
    if '/api/problems/all/' in url:
        pairs = [{'status': r['status'], 'difficulty': {'level': ['Easy', 'Medium', 'Hard'].index(r['difficulty']) + 1},
                  'stat': {'question__title_slug': r['titleSlug'], 'question__title': r['title']}} for r in EVERY]
        return reply({'stat_status_pairs': pairs})
    if '/graphql/' in url:
        data = route.request.post_data_json
        query, v = data['query'], data.get('variables', {})
        if 'userStatus' in query:
            return reply({'data': {'userStatus': {'isSignedIn': state['signed_in'], 'username': 'tester'}}})
        if 'matchedUser' in query:
            return reply({'data': {'matchedUser': {'submitStatsGlobal': {
                'acSubmissionNum': [{'difficulty': 'All', 'count': len(SOLVED)}]}}}})
        if 'problemsetQuestionListV2' in query or not state['classic']:
            return reply({'errors': [{'message': 'Cannot query field'}]})
        state['pages'] += 1
        # Deliberately ignores the status filter: unsolved rows come back too.
        return reply({'data': {'list': {'total': len(EVERY), 'questions': EVERY[v['skip']:v['skip'] + v['limit']]}}})
    route.fulfill(status=200, content_type='text/html', body='<!doctype html><title>fake</title><body style="background:#1a1a1a">')

def launch(p, profile):
    ctx = p.chromium.launch_persistent_context(
        profile, channel='chromium', viewport={'width': 1000, 'height': 700},
        args=[f'--disable-extensions-except={DIST}', f'--load-extension={DIST}'])
    ctx.route('https://leetcode.com/**', handle)
    worker = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event('serviceworker')
    return ctx, worker.url.split('/')[2]

def watch(page):
    page.on('pageerror', lambda e: errors.append(str(e)))
    return page

def stored(page, key):
    return page.evaluate('k => chrome.storage.local.get(k).then(d => d[k] ?? null)', key)

with sync_playwright() as p, tempfile.TemporaryDirectory() as profile:
    ctx, ext = launch(p, profile)
    popup = watch(ctx.new_page())
    popup.set_viewport_size({'width': 360, 'height': 600})
    popup.goto(f'chrome-extension://{ext}/popup.html')
    popup.get_by_text('Level 1').wait_for()
    lc = watch(ctx.new_page())
    lc.goto('https://leetcode.com/problemset/')
    hud = lc.locator('#leetquest-root')
    panel = hud.get_by_role('dialog')

    hud.get_by_role('button', name='Import history').click()
    panel.get_by_text('Sign in to LeetCode').wait_for()
    panel.get_by_role('button', name='Close').click()
    assert stored(popup, 'progress') is None or not stored(popup, 'progress')['solves']
    print('PASS signed out: clear message, nothing changed')

    state['signed_in'] = True
    hud.get_by_role('button', name='Import history').click()
    panel.get_by_text('Your past battles').wait_for(timeout=20000)
    panel.get_by_text('250', exact=True).wait_for()
    assert state['pages'] == 4, state['pages']
    assert panel.get_by_text('could be read').count() == 0
    if SHOTS:
        lc.wait_for_timeout(600); lc.screenshot(path=f'{SHOTS}/preview.png')
    print('PASS preview reads every page and counts only solved problems')

    panel.get_by_role('button', name='Cancel').click()
    before = stored(popup, 'progress')
    assert before is None or not before['solves']
    print('PASS cancelling the preview changes nothing')

    hud.get_by_role('button', name='Import history').click()
    panel.get_by_role('button', name='Import', exact=True).click(timeout=20000)
    panel.get_by_text("Veteran's Return").wait_for()
    progress = stored(popup, 'progress')
    assert len(progress['solves']) == 250
    assert all(s['imported'] for s in progress['solves'].values())
    assert not any(k.startswith('unsolved') for k in progress['solves'])
    assert not progress.get('quests') and progress['defeated']
    assert hud.get_by_label('Close victory').count() == 0 and hud.get_by_label('Close level up').count() == 0
    if SHOTS:
        lc.wait_for_timeout(800); lc.screenshot(path=f'{SHOTS}/return.png')
    panel.get_by_role('button', name='Continue').click()
    assert hud.get_by_role('button', name='Import history').count() == 0
    print('PASS import saves 250, beats bosses, one summary and no pop-ups')

    popup.get_by_text('solve to keep').wait_for(state='detached')
    popup.get_by_text('0-day').wait_for()
    height = popup.evaluate('document.body.scrollHeight')
    assert height <= 600, height
    print('PASS no streak from imported solves; popup still fits')
    if SHOTS:
        popup.screenshot(path=f'{SHOTS}/popup.png', full_page=True)

    dash = watch(ctx.new_page())
    dash.goto(f'chrome-extension://{ext}/dashboard.html')
    dash.get_by_label('Title').select_option('problem-hunter')
    popup.get_by_text('Problem Hunter', exact=True).wait_for()
    if SHOTS:
        dash.wait_for_timeout(800); dash.screenshot(path=f'{SHOTS}/character.png', full_page=True)
    dash.get_by_role('button', name='Achievements').click()
    dash.get_by_role('button', name='Wear as title').first.click()
    popup.get_by_text('Problem Hunter', exact=True).wait_for(state='detached')
    assert stored(popup, 'hero')['title'] == 'first-blood'
    if SHOTS:
        dash.screenshot(path=f'{SHOTS}/achievements.png', full_page=True)
    print('PASS a title can be worn from either place')

    dash.get_by_role('button', name='Statistics').click()
    dash.get_by_text('Show more (150 left)').click()
    assert dash.get_by_text('Imported', exact=True).count() == 250
    print('PASS long history is drawn in batches')

    dash.get_by_role('button', name='Character').click()
    with ctx.expect_page() as new:
        dash.get_by_role('button', name='Import from LeetCode').click()
    tab = watch(new.value)
    again = tab.locator('#leetquest-root').get_by_role('dialog')
    again.get_by_text('Nothing new to import').wait_for(timeout=20000)
    assert stored(popup, 'importRequested') is None
    print('PASS Game Center button reopens the import; nothing is counted twice')
    ctx.close()

# Both list queries broken: the old REST list still works, without topics.
state.update(classic=False)
with sync_playwright() as p, tempfile.TemporaryDirectory() as profile:
    ctx, ext = launch(p, profile)
    popup = watch(ctx.new_page()); popup.goto(f'chrome-extension://{ext}/popup.html')
    popup.get_by_text('Level 1').wait_for()
    lc = watch(ctx.new_page()); lc.goto('https://leetcode.com/problemset/')
    hud = lc.locator('#leetquest-root')
    hud.get_by_role('button', name='Import history').click()
    hud.get_by_role('dialog').get_by_text('came without topics').wait_for(timeout=20000)
    hud.get_by_role('dialog').get_by_role('button', name='Import', exact=True).click()
    hud.get_by_text("Veteran's Return").wait_for()
    assert len(stored(popup, 'progress')['solves']) == 250
    print('PASS fallback source imports and warns about topics')
    ctx.close()

with sync_playwright() as p, tempfile.TemporaryDirectory() as profile:
    ctx, ext = launch(p, profile)
    popup = watch(ctx.new_page()); popup.goto(f'chrome-extension://{ext}/popup.html')
    popup.get_by_text('Level 1').wait_for()
    lc = watch(ctx.new_page()); lc.goto('https://leetcode.com/problemset/')
    hud = lc.locator('#leetquest-root')
    hud.get_by_role('button', name='Not now').click()
    lc.reload(); hud.get_by_text('Daily quests').wait_for(); lc.wait_for_timeout(500)
    assert hud.get_by_role('button', name='Import history').count() == 0
    print('PASS "Not now" is remembered')
    ctx.close()

assert not errors, errors
print('ALL PASSED')
