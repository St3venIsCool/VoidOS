#!/usr/bin/env python3
"""Set the build number in both places it lives.  Usage:  python3 tools/bump.py 2026.12.12.1
The new number must be higher than the current one (compared as dotted integers). Nothing is written unless both places are found and agree."""
import os,re,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
new=sys.argv[1] if len(sys.argv)>1 else ''
assert re.fullmatch(r'\d+(\.\d+)+',new),'a build number looks like 2026.12.12.1'
key=lambda v:[int(x) for x in v.split('.')]
targets=[('src/boot.js',r"MINE='(\d[\d.]*)'"),('src/kernel/14-setup-backups.js',r"const VOID_BUILD='(\d[\d.]*)'")]
plan=[]
for path,pat in targets:
    p=os.path.join(ROOT,path);t=open(p,encoding='utf-8',newline='').read();ms=list(re.finditer(pat,t))
    assert len(ms)==1,f'expected exactly one build number in {path}, found {len(ms)}'
    plan.append((p,t,ms[0]))
olds={m.group(1) for _,_,m in plan}
assert len(olds)==1,f'the two build numbers disagree: {sorted(olds)}; fix that first'
old=olds.pop();assert key(new)>key(old),f'{new} is not higher than {old}'
for p,t,m in plan:
    open(p,'w',encoding='utf-8',newline='').write(t[:m.start(1)]+new+t[m.end(1):]);print(os.path.relpath(p,ROOT),old,'->',new)
print('Now update VOID_NOTES in src/kernel/16-updater.js.')
