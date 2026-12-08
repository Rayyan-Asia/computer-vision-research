import json,re,os
import mvfa_content as C
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
PAGE=HERE+'../shortlist.html'
src=open(PAGE).read()
assert "id:'mvfa'" not in src,'already applied'
def rep(a,b,cnt=1):
    global src
    assert src.count(a)==cnt,(a[:70],src.count(a))
    src=src.replace(a,b)
esc=lambda s:s.replace('</','<\\/')
# 1 paper entry
i=src.index('/* ============================== SCLIP')
src=src[:i]+C.PAPER_ENTRY+'\n'+src[i:]
# 2 chip
rep("${chip('','Rank '+p.rank+' of 6')}","${chip('',p.extra?'Extra pick: medical domain':'Rank '+p.rank+' of 6')}")
# 3 tabs
rep("...PAPERS.flatMap(p=>[[p.id,p.tab,p.rank],...(p.id==='tda'?[['tdapaper','TDA paper']]:p.id==='clearclip'?[['ccpaper','ClearCLIP paper']]:[])])",
    "...PAPERS.filter(p=>p.id!=='mvfa').flatMap(p=>[[p.id,p.tab,p.rank],...(p.id==='tda'?[['tdapaper','TDA paper']]:p.id==='clearclip'?[['ccpaper','ClearCLIP paper'],['mvfa','MVFA-AD (medical)'],['mvfapaper','MVFA paper']]:[])])")
# 4 content block before reader script
rep("const GL=[[","const GL=["+C.GLNEW+"[")
blk='<script>\n/* ---------- MVFA-AD content ---------- */\n'+C.STORY+C.BLOCKS+C.DEEP+'</script>\n'
rep('<script>\n/* ---------- paper reader tabs' if '<script>\n/* ---------- paper reader tabs' in src else '<script>\nconst PAPERTXT=',blk+('<script>\n/* ---------- paper reader tabs' if '<script>\n/* ---------- paper reader tabs' in src else '<script>\nconst PAPERTXT='))
# 5 data + readers
a=src.index('const PAPERTXT=');b=src.index('/* ---------- paper reader tabs')
src=src[:a]+'const PAPERTXT='+esc(json.dumps(json.load(open(HERE+'papertxt.json')),ensure_ascii=False))+';\nconst PVOC='+esc(json.dumps(json.load(open(HERE+'vocab.json')),ensure_ascii=False))+';\n'+src[b:]
rep("const READERS={","""const READERS={
 mvfapaper:{k:'mv',title:'Adapting Visual-Language Models for Generalizable Anomaly Detection in Medical Images',venue:'CVPR 2024 (Highlight)',authors:'Huang, Jiang, Feng, Zhang, Wang, Wang',pages:'16 pages (arXiv version, with appendix)',
  links:[['Paper page (CVPR open access)','https://openaccess.thecvf.com/content/CVPR2024/html/Huang_Adapting_Visual-Language_Models_for_Generalizable_Anomaly_Detection_in_Medical_Images_CVPR_2024_paper.html'],['arXiv 2403.12570','https://arxiv.org/abs/2403.12570'],['Official code','https://github.com/MediaBrain-SJTU/MVFA-AD']],
  pdf:'papers/MVFA-AD (CVPR 2024).pdf',
  run:['Vanilla Anomaly Detection','Zero-/Few-Shot Anomaly Detection','Medical Anomaly Detection','Visual-Language Modeling','Multi-level Visual Feature Adapter (MVFA)','Visual-Language Feature Alignment','Language Feature Formatting','Discussion','Zero-Shot Branch','Few-Shot Branch','Datasets','Competing Methods and Baselines','Evaluation Protocols','Model Configuration and Training Details','Few-Shot Setting','Zero-Shot Setting','In-Domain Evaluation','Feature Adaptation vs. Feature Alignment','Feature Ensemble in Multi-Level']},""")
# 6 deck
deck=open(HERE+'mvfa_deck.js').read()
rep("];\n}\n\n/* ---------- walkthrough decks: PatchCore","];\n"+deck+"\n}\n\n/* ---------- walkthrough decks: PatchCore")
open(PAGE,'w').write(src)
print(len(src))
