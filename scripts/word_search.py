import re

terms = [
    'sign in', 'log in', 'login', 'signup', 'account', 'household',
    'family', 'credentials', 'simulat', 'mock', 'fake', 'real device',
    'hardware', 'secure', 'trusted', 'customers'
]

path = 'src/pages/LandingPage.tsx'
with open(path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

print('=== WORD SEARCH IN src/pages/LandingPage.tsx ===')
for t in terms:
    hits = []
    pattern = re.compile(re.escape(t), re.IGNORECASE)
    for idx, line in enumerate(lines, 1):
        if pattern.search(line):
            hits.append((idx, line.strip()))
    print(f'Term: "{t}" -> {len(hits)} hits')
    for line_no, content in hits:
        print(f'   Line {line_no}: {content}')
