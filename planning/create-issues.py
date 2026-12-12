#!/usr/bin/env python3
"""Preview by default. --apply requires gh auth and explicit owner/repo."""
import argparse,csv,json,pathlib,subprocess,re
p=argparse.ArgumentParser();p.add_argument('--repo',required=True);p.add_argument('--apply',action='store_true');a=p.parse_args()
if not re.fullmatch(r'[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+',a.repo):p.error('Expected OWNER/REPO')
rows=list(csv.DictReader((pathlib.Path(__file__).parent/'backlog.csv').open(encoding='utf-8-sig')))
def gh(*args):return subprocess.check_output(['gh',*args],text=True)
if not a.apply:
 for r in rows: print(f"{r['id']} [{r['milestone']} / {r['priority']}] {r['title']} | depends on {r['depends_on'] or 'none'}")
 print(f'Preview only: {len(rows)} issues for {a.repo}. No GitHub writes.')
 raise SystemExit(0)
gh('repo','view',a.repo,'--json','nameWithOwner')
existing=json.loads(gh('api','--paginate','--slurp',f'repos/{a.repo}/issues?state=all&per_page=100'))
titles={i['title'].split(':',1)[0] for page in existing for i in page if 'pull_request' not in i}
for label,color in [('P0','b60205'),('P1','fbca04')]+[(f'M{i}','1d76db') for i in range(5)]:
 gh('label','create',label,'--repo',a.repo,'--color',color,'--force')
for r in rows:
 if r['id'] in titles: print('Skip',r['id']);continue
 body=f"## Goal\n{r['title']}\n\n## Dependencies\n{r['depends_on'] or 'None'}\n\n## References\n{r['references']} (numbered docs under docs/; Q IDs under qa/scenarios.md)\n\n## Acceptance criteria\n"+'\n'.join('- [ ] '+x.strip() for x in r['acceptance_criteria'].split(';') if x.strip())+'\n\nFollow AGENTS.md; include tests and PR evidence.'
 print(gh('issue','create','--repo',a.repo,'--title',r['id']+': '+r['title'],'--body',body,'--label',r['priority'],'--label',r['milestone']).strip())
