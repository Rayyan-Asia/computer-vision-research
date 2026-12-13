import re,json,clean
SP=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
CAP=re.compile(r'^(Figure|Table|Fig\.) ?\d')
def dehy(p):
    p=re.sub(r'(?<=[a-z])- (?=[a-z])','',p)
    return p
def assemble(paras,headings,drop,minw=20):
    items=[];pending=[];prose=None
    def emit():
        nonlocal prose,pending
        if prose is not None: items.append({'p':prose});prose=None
        for c in pending: items.append({'cap':c})
        pending=[]
    for p in paras:
        p=p.strip()
        if p in drop: continue
        if p in headings:
            emit();items.append({'h':headings[p]});continue
        w=len(p.split())
        if CAP.match(p) and w>=15:
            pending.append(dehy(p));continue
        if w<minw: continue
        p=dehy(p)
        if prose is not None and (p[0].islower() or prose[-1] not in '.:!?)"”'):
            prose+=' '+p
        else:
            emit();prose=p
    emit();return items
