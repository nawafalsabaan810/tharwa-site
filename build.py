"""Turn the prototype (site/) into uploadable staging and main sites. Run: python3 -I build.py"""
import pathlib, shutil, sys
here = pathlib.Path(__file__).resolve().parent
src = here / 'site'
ENVS = {
    'staging': ('https://czpbsguhyefhoamhsqxw.supabase.co', 'sb_publishable_nXw74HvGJRqQQPmqDv7VmQ_xjposAPH'),
    'main':    ('https://rvrugnabtvtdsidevdqn.supabase.co', 'sb_publishable_lejGpO-sWM5Q-yySdu7igA_5w_GbeVn'),
}

def patch(path, old, new):
    text = path.read_text(encoding='utf-8')
    if old not in text:
        sys.exit(f'{path.name}: expected text not found, the prototype changed: {old[:60]}')
    path.write_text(text.replace(old, new), encoding='utf-8')

for env, (url, key) in ENVS.items():
    out = here / 'dist' / f'tharwa-{env}'
    shutil.rmtree(out, ignore_errors=True)
    shutil.copytree(src, out)
    (out / 'config.js').write_text(f"window.THARWA_CONFIG={{env:'{env}',url:'{url}',key:'{key}'}};\n")
    shutil.copy(here / 'backend.js', out / 'backend.js')
    html = out / 'index.html'
    patch(html, '<script src="admin.js">', '<script src="config.js"></script>\n<script src="backend.js"></script>\n<script src="admin.js">')
    lines = [l for l in html.read_text(encoding='utf-8').splitlines() if 'claude:search' not in l]
    html.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    if env == 'staging':   # staging previews must load its own picture
        patch(html, 'https://tharwahub.com/', 'https://tharwa-staging.nawafalsabaan810.workers.dev/')
    admin = out / 'admin.js'
    patch(admin, "$('#adminBody',el).innerHTML='<p class=\"empty\">This area is for the THARWA team. Sign in with an admin account to open it.</p>';return}",
          "window.TharwaSignIn($('#adminBody',el));return}")
    patch(admin, "await load();paint();\n}",
          "$('.admin-head',el).insertAdjacentHTML('beforeend','<button type=\"button\" class=\"more\" id=\"signOut\">Sign out</button>');$('#signOut',el).onclick=()=>window.TharwaSignOut();\n  await load();paint();\n}")
    patch(admin, 'could not be sent. Please sign in and try again.', 'could not be sent. Please try again.')
    patch(out / 'site.js', 'could not be sent. Please sign in and try again.', 'could not be sent. Please try again.')
    i18n = out / 'i18n.js'
    patch(i18n, 'Please sign in and try again.', 'Please try again.')
    patch(i18n, 'سجّل الدخول وحاول', 'يرجى المحاولة')
    headers = '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n'
    if env == 'staging':
        headers += '  X-Robots-Tag: noindex\n'
        patch(html, '<title>THARWA</title>', '<meta name="robots" content="noindex">\n<title>THARWA (staging)</title>')
    (out / '_headers').write_text(headers)
    shutil.make_archive(str(out), 'zip', out)
    print('built', out.name)
