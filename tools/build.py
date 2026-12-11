#!/usr/bin/env python3
"""Build VOID_OS.html from src/.   Usage:  python3 tools/build.py [out]    (default: dist/VOID_OS.html)

src/index.html is the page. Anywhere it has  @@include src/some/file@@  the exact contents of that file are put in.
A marker alone on its line (with the file ending in a newline) replaces the whole line; an inline marker is replaced as-is."""
import os,re,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _read(p):
    assert p.startswith('src/') and '..' not in p,'bad include path: '+p
    return open(os.path.join(ROOT,p),encoding='utf-8',newline='').read()
def build():
    out=open(os.path.join(ROOT,'src/index.html'),encoding='utf-8',newline='').read()
    def line(m):
        t=_read(m.group(1));assert t.endswith('\n'),m.group(1)+' must end with a newline';return t
    out=re.sub(r'^@@include ([^@\n]+)@@\n',line,out,flags=re.M)
    out=re.sub(r'@@include ([^@\n]+)@@',lambda m:_read(m.group(1)),out)
    return out
if __name__=='__main__':
    out=sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'dist','VOID_OS.html')
    os.makedirs(os.path.dirname(os.path.abspath(out)),exist_ok=True)
    open(out,'w',encoding='utf-8',newline='').write(build());print('built',out)
