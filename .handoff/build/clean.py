import re,json,sys
def clean(path,start,end):
    t=open(path,encoding='utf8').read()
    a=t.index(start);b=t.index(end,a)
    lines=t[a:b].split('\n')
    paras=[];cur=[]
    def flush():
        nonlocal cur
        if cur:
            paras.append(' '.join(cur));cur=[]
    for ln in lines:
        s=ln.strip()
        if not s: flush();continue
        if re.fullmatch(r'\d{1,5}',s): continue   # page numbers
        if re.match(r'^(ECCV|CVPR)',s) or s.startswith('This CVPR paper') or s.startswith('Except for this') or s.startswith('the final published'): continue
        cur.append(s)
    flush()
    out=[]
    for p in paras:
        p=re.sub(r'(\w)- (\w)',lambda m:m.group(1)+m.group(2) if m.group(2).islower() else m.group(0),p) if False else p
        p=re.sub(r'(?<=[a-z])-\s(?=[a-z])','-',p)   # keep hyphen joins conservative
        out.append(p)
    return out
if __name__=='__main__':
    ps=clean(sys.argv[1],sys.argv[2],sys.argv[3])
    for i,p in enumerate(ps):
        print(i,len(p.split()),p[:90].replace('\n',' '))
