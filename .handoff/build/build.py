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
# ---------------- TDA
tda=clean.clean(SP+'tda_raw.txt',"Abstract","References")
TH={}  # heading splitting done after assembly
items=assemble(tda,{},set())

# ---------- post-processing TDA
def split_heads(items,heads):
    out=[]
    for it in items:
        if 'p' not in it: out.append(it);continue
        t=it['p']
        # find headings in order
        pos=[]
        for h in heads:
            m=re.search(re.escape(h),t)
            if m: pos.append((m.start(),h))
        pos.sort()
        if not pos: out.append(it);continue
        last=0
        for s,h in pos:
            if t[last:s].strip(): out.append({'p':t[last:s].strip()})
            out.append({'h':h});last=s+len(h)
        if t[last:].strip(): out.append({'p':t[last:].strip()})
    return out
def cut_eq(items,rules):
    """rules: list of (regex_start_of_garbled_eq, [blocks to insert]) applied inside paragraphs; text after eq continues."""
    out=[]
    for it in items:
        if 'p' not in it: out.append(it);continue
        t=it['p'];done=False
        for pat,blocks,after in rules:
            m=re.search(pat,t,re.S)
            if m:
                pre=t[:m.start()].strip()
                if pre: out.append({'p':pre})
                out.extend(blocks)
                rest=t[m.end():].strip()
                if rest: out.append({'p':rest})
                done=True;break
        if not done: out.append(it)
    return out
