"""Make a few real database requests to each project. Uses the public keys already in build.py."""
import pathlib, re, sys, urllib.request

config = (pathlib.Path(__file__).parent / 'build.py').read_text(encoding='utf-8')
projects = re.findall(r"'(staging|main)':\s*\('(https://[a-z]+\.supabase\.co)', '(sb_publishable_[\w-]+)'\)", config)
if len(projects) != 2:
    sys.exit('could not read both projects from build.py')
failed = False
for name, url, key in projects:
    try:
        for _ in range(3):
            request = urllib.request.Request(f'{url}/rest/v1/site?select=id&limit=1', headers={'apikey': key})
            urllib.request.urlopen(request, timeout=30).read()
        print(name, 'ok')
    except Exception as error:
        failed = True
        print(name, 'FAILED:', error)
sys.exit(failed)
