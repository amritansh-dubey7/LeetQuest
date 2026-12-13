"""
Loads the built extension into real Chromium and drives it against a FAKE
leetcode.com that mimics the endpoints the extension relies on. This proves the
extension's own wiring works; it cannot prove the real LeetCode still matches.
Run `npm run build` first.
"""
import json, os, tempfile
from datetime import date
from pathlib import Path
from playwright.sync_api import sync_playwright

DIST = str(Path(__file__).resolve().parent.parent / 'dist')
SHOTS = os.environ.get('SHOTS')
PROBLEMS = {'two-sum': ('1', 'Two Sum', 'Easy'), 'add-two-numbers': ('2', 'Add Two Numbers', 'Medium')}
PAGE = """<!doctype html><title>fake</title><body style="background:#1a1a1a;color:#ddd;font-family:sans-serif">
<h3>Fake LeetCode</h3><script>
window.submit = async (id) => { await (await fetch(`/submissions/detail/${id}/check/`)).json() }
</script>"""
# submission id -> (question id, status code). 10 = Accepted, 11 = Wrong Answer.
SUBMISSIONS = {'101': ('1', 10), '102': ('1', 10), '103': ('2', 11), '104': ('2', 10), 'runcode_1': ('2', 10)}
calls = {}

def handle(route):
    url = route.request.url
    def reply(body):
        route.fulfill(status=200, content_type='application/json', body=json.dumps(body))
    if '/check/' in url:
        sid = url.split('/detail/')[1].split('/')[0]
        calls[sid] = calls.get(sid, 0) + 1
        if calls[sid] == 1 and sid == '101':
            return reply({'state': 'PENDING'})
        qid, code = SUBMISSIONS[sid]
        return reply({'state': 'SUCCESS', 'question_id': qid, 'status_code': code})
    if '/graphql/' in url:
        slug = route.request.post_data_json['variables']['slug']
        qid, title, diff = PROBLEMS[slug]
        return reply({'data': {'question': {'questionId': qid, 'title': title, 'difficulty': diff, 'topicTags': [{'slug': 'array'}]}}})
    route.fulfill(status=200, content_type='text/html', body=PAGE)

def launch(p, profile):
    ctx = p.chromium.launch_persistent_context(
        profile, channel='chromium', viewport={'width': 1000, 'height': 700},
        args=[f'--disable-extensions-except={DIST}', f'--load-extension={DIST}'])
    ctx.route('https://leetcode.com/**', handle)
    worker = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event('serviceworker')
    return ctx, worker.url.split('/')[2]

def solves(page):
    return page.evaluate("chrome.storage.local.get('progress').then(d => d.progress?.solves ?? {})")

errors = []
with sync_playwright() as p, tempfile.TemporaryDirectory() as profile:
    ctx, ext = launch(p, profile)
    lc = ctx.new_page(); lc.on('pageerror', lambda e: errors.append(str(e)))
    popup = ctx.new_page(); popup.on('pageerror', lambda e: errors.append(str(e)))
    popup.set_viewport_size({'width': 360, 'height': 600})
    popup.goto(f'chrome-extension://{ext}/popup.html')
    popup.get_by_text('Level 1').wait_for()
    day = (date.today() - date(1970, 1, 1)).days
    popup.evaluate("q => chrome.storage.local.set({ progress: { version: 1, solves: {}, quests: q } })",
                   {f'{day}:{i}': 0 for i in ['easy', 'medium', 'three', 'weak', 'boss']})

    lc.goto('https://leetcode.com/problems/two-sum/')
    hud = lc.locator('#leetquest-root')
    hud.get_by_text('Lv 1').wait_for()
    lc.evaluate("submit('101')")
    hud.get_by_text('+50 XP').wait_for(timeout=15000)
    hud.get_by_text('First Blood +25 XP').wait_for()
    print('PASS accepted Easy awards 50 XP (after a PENDING poll)')

    lc.evaluate("submit('102')")
    hud.get_by_text('already claimed').wait_for(timeout=15000)
    assert len(solves(popup)) == 1
    print('PASS repeat solve awards nothing')

    lc.evaluate("history.pushState({}, '', '/problems/add-two-numbers/')")
    lc.evaluate("submit('103')"); lc.evaluate("submit('runcode_1')"); lc.wait_for_timeout(3000)
    assert len(solves(popup)) == 1
    print('PASS wrong answer and Run Code ignored')

    lc.evaluate("submit('104')")
    hud.get_by_text('Level 2', exact=True).wait_for(timeout=15000)
    if SHOTS:
        lc.wait_for_timeout(1200); lc.screenshot(path=f'{SHOTS}/levelup.png')
    hud.get_by_label('Close level up').click()
    print('PASS in-page navigation, Medium, level-up animation')
    popup.get_by_text('175 lifetime XP').wait_for()
    print('PASS open popup updates live')
    height = popup.evaluate('document.body.scrollHeight')
    assert height <= 600, height
    popup.get_by_text('Linked List Hydra').wait_for()
    print('PASS popup shows the active boss and fits without scrolling')

    lc.set_viewport_size({'width': 1000, 'height': 500})
    popup.evaluate("chrome.storage.local.set({ hud: { x: 16, y: 9999, collapsed: false } })")
    lc.reload(); hud.get_by_label('Collapse LeetQuest').wait_for(); lc.wait_for_timeout(500)
    assert hud.get_by_label('Collapse LeetQuest').bounding_box()['y'] >= 0
    lc.set_viewport_size({'width': 1000, 'height': 700})
    print('PASS HUD title bar stays on screen when parked at the top')
    if SHOTS:
        lc.wait_for_timeout(1000); lc.screenshot(path=f'{SHOTS}/hud.png'); popup.screenshot(path=f'{SHOTS}/popup.png', full_page=True)

    hud.get_by_label('Collapse LeetQuest').click()
    lc.reload(); hud.get_by_label('Expand LeetQuest').wait_for()
    print('PASS collapsed state survives reload')

    with ctx.expect_page() as new:
        popup.get_by_text('Open Game Center').click()
    dash = new.value; dash.on('pageerror', lambda e: errors.append(str(e)))
    dash.get_by_text('Evolution path').wait_for()
    dash.get_by_role('button', name='mage').click()
    dash.get_by_label('Name').fill('Tester')
    popup.get_by_text('Tester').wait_for()
    if SHOTS:
        dash.wait_for_timeout(1000); dash.screenshot(path=f'{SHOTS}/character.png', full_page=True)
    dash.get_by_role('button', name='Achievements').click()
    dash.get_by_text('Consistent Warrior').wait_for()
    if SHOTS:
        dash.screenshot(path=f'{SHOTS}/achievements.png', full_page=True)
    dash.get_by_role('button', name='Statistics').click()
    dash.get_by_text('Add Two Numbers').wait_for()
    if SHOTS:
        dash.wait_for_timeout(1000); dash.screenshot(path=f'{SHOTS}/dashboard.png')
    print('PASS Game Center opens with history')
    ctx.close()

    ctx, ext = launch(p, profile)
    page = ctx.new_page(); page.goto(f'chrome-extension://{ext}/popup.html')
    page.get_by_text('175 lifetime XP').wait_for()
    print('PASS progress survives browser restart')

    # Data exactly as Phase 1 saved it: six solves on the six previous days.
    page.evaluate('''() => {
      const solves = {};
      for (let i = 1; i <= 6; i++) {
        const d = new Date(); d.setDate(d.getDate() - i);
        solves['old-' + i] = { slug: 'old-' + i, title: 'Old ' + i, difficulty: 'Hard', topics: [], xp: 200, solvedAt: d.getTime() };
      }
      return chrome.storage.local.set({ progress: { version: 1, solves } });
    }''')
    page.get_by_text('6-day').wait_for()
    page.get_by_text('solve to keep').wait_for()
    lc = ctx.new_page(); lc.goto('https://leetcode.com/problems/two-sum/')
    lc.locator('#leetquest-root').get_by_text('Lv').wait_for()
    calls.clear()
    lc.evaluate("submit('101')")
    lc.locator('#leetquest-root').get_by_text('Consistent Warrior +150 XP').wait_for(timeout=15000)
    page.get_by_text('7-day').wait_for()
    print('PASS Phase 1 data upgrades; 7-day streak unlocks badge')
    ctx.close()
assert not errors, errors
print('ALL PASSED')
