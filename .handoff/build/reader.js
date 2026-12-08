/* ---------- paper reader tabs: original text with hoverable vocabulary (TDA, ClearCLIP) ---------- */
const READERS={
 tdapaper:{k:'tda',title:'Efficient Test-Time Adaptation of Vision-Language Models',venue:'CVPR 2024',authors:'Karmanov, Guan, Lu, El Saddik, Xing',pages:'10 pages',
  links:[['Paper page (CVPR open access)','https://openaccess.thecvf.com/content/CVPR2024/html/Karmanov_Efficient_Test-Time_Adaptation_of_Vision-Language_Models_CVPR_2024_paper.html'],['arXiv 2403.18293','https://arxiv.org/abs/2403.18293'],['Official code','https://github.com/kdiAAA/TDA']],
  pdf:'papers/TDA (CVPR 2024).pdf',
  run:['Positive Cache','Negative Cache','Benchmarks','Implementation details','Results on the OOD Benchmark']},
 ccpaper:{k:'cc',title:'ClearCLIP: Decomposing CLIP Representations for Dense Vision-Language Inference',venue:'ECCV 2024',authors:'Lan, Chen, Ke, Wang, Feng, Zhang',pages:'25 pages with appendix',
  links:[['Paper page (ECVA)','https://ecva.net/papers/eccv_2024/papers_ECCV/html/6346_ECCV_2024_paper.php'],['arXiv 2407.12442','https://arxiv.org/abs/2407.12442'],['Official code','https://github.com/mc-lan/ClearCLIP']],
  pdf:'papers/ClearCLIP (ECCV 2024).pdf',
  run:['Vision-language pre-training','Open-vocabulary semantic segmentation','ViT architecture','Contrastive pre-training','Open-vocabulary dense inference','Residual connection','Feed-forward network','Our solution','Datasets & metric','Baselines','Ablation study','Different architectures','Effect of amplifying the norm of attention output','Quantitative results','Qualitative results','Acknowledgments']}
};
function readerPanel(id){
  const R=READERS[id],items=PAPERTXT[R.k];
  const runRe=new RegExp('(?=(?:'+R.run.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\. )','g');
  let html='',open=false;
  const close=()=>{if(open){html+='</div>';open=false}};
  items.forEach(it=>{
    if(it.h){close();const lvl=/^\d+\.\d+/.test(it.h)?'h3':'h2';html+=`<div class="rsec"><${lvl}>${esc(it.h)}</${lvl}>`;open=true;return}
    if(!open){html+='<div class="rsec">';open=true}
    if(it.p){it.p.split(runRe).forEach(seg=>{seg=seg.trim();if(!seg)return;const m=R.run.find(r=>seg.startsWith(r+'. '));
      html+=m?`<p><b>${esc(m)}.</b> ${esc(seg.slice(m.length+2))}</p>`:`<p>${esc(seg)}</p>`})}
    else if(it.eq)html+=`<div class="eq"><code>${esc(it.eq)}</code>${it.n?`<span class="en">${esc(it.n)}</span>`:''}<div class="say"><b>In words:</b> ${esc(it.say||'')}</div></div>`;
    else if(it.cap)html+=`<p class="cap">${esc(it.cap)}<span> The figure or table itself is not reproduced here: see the PDF.</span></p>`;
    else if(it.fn)html+=`<p class="fnote">${esc(it.fn)}</p>`;
  });close();
  return `<section class="rdr" id="${id}-sec"><h2>Original paper: ${esc(R.title)}</h2>
  <div class="hero">${chip('',R.venue)}${chip('',R.pages)}<span class="tm" style="color:var(--muted);font-size:13px">${esc(R.authors)}</span></div>
  <p class="lead">The text of the paper, reflowed from the official open-access PDF. Underlined words are jargon. <b>Hover over one, tap it, or tab to it</b> to see a plain-words and a technical explanation. Click it to keep the explanation open.</p>
  <div class="box warn"><p><span class="disc">Read this first</span>The paper text is reproduced; the vocabulary explanations were written for this page from general knowledge and are not part of the paper. Figures, tables, references and the appendix are left out. Open the original for those: ${R.links.map(l=>`<a href="${l[1]}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join(' · ')}. A local copy of the PDF is in the project repository: <code>${esc(R.pdf)}</code>. Check any quote or number against it before using it in the report.</p></div>
  <details class="vocab" open><summary>Vocabulary used in this paper <span class="vcount"></span></summary>
   <input class="glsearch" type="search" placeholder="Search terms" aria-label="Search vocabulary" data-vs="${id}">
   <div class="vgrid" id="${id}-vg"></div></details>
  <article class="reader">${html}</article></section>`;
}
function readerInit(id,panel){
  const R=READERS[id],V=PVOC[R.k];
  const defs=V.map((v,i)=>({i,re:new RegExp(v[1],/\\b[A-Z]|[A-Z]{2,}|Stuff|Object/.test(v[1])?'':'i')})).sort((a,b)=>b.re.source.length-a.re.source.length);
  const used=new Set();
  panel.querySelectorAll('.rsec').forEach(sec=>{
    for(const d of defs){
      const w=document.createTreeWalker(sec,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()&&!n.parentElement.closest('h2,h3,.eq,.pterm,code,.fnote')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
      let n;
      while((n=w.nextNode())){
        const m=d.re.exec(n.nodeValue);if(!m||!m[0])continue;
        const a=n.splitText(m.index);a.splitText(m[0].length);
        const sp=document.createElement('span');sp.className='pterm';sp.tabIndex=0;sp.dataset.t=d.i;sp.dataset.r=id;
        a.parentNode.replaceChild(sp,a);sp.appendChild(a);used.add(d.i);break;
      }
    }
  });
  const vg=panel.querySelector('#'+id+'-vg');
  const order=[...used].sort((a,b)=>V[a][0].localeCompare(V[b][0],'en',{sensitivity:'base'}));
  vg.innerHTML=order.map(i=>`<details class="vcard" data-t="${i}"><summary>${esc(V[i][0])}</summary><p><b>In plain words.</b> ${esc(V[i][2])}</p><p><b>Technical.</b> ${esc(V[i][3])}</p><button type="button" class="vfind" data-t="${i}" data-r="${id}">Show where it appears</button></details>`).join('');
  panel.querySelector('.vcount').textContent='('+order.length+' terms)';
  const q=panel.querySelector('[data-vs]');q.oninput=()=>{const s=q.value.toLowerCase();vg.querySelectorAll('.vcard').forEach(c=>{c.hidden=s&&!c.textContent.toLowerCase().includes(s)})};
}
const ptip=document.createElement('div');ptip.id='ptip';ptip.setAttribute('role','tooltip');document.body.appendChild(ptip);
let pcur=null,ppin=false,ptm=null;
function pShow(el,pin){
  clearTimeout(ptm);if(pcur)pcur.classList.remove('on');pcur=el;ppin=!!pin;
  const v=PVOC[READERS[el.dataset.r].k][+el.dataset.t];if(!v)return;
  ptip.innerHTML=`<b>${esc(v[0])}</b><div class="pl"><span>In plain words</span>${esc(v[2])}</div><div class="pt"><span>Technical</span>${esc(v[3])}</div>${ppin?'<small>Pinned: click elsewhere or press Esc to close.</small>':'<small>Click the word to keep this open.</small>'}`;
  ptip.style.display='block';el.classList.add('on');
  const r=el.getClientRects()[0]||el.getBoundingClientRect(),w=ptip.offsetWidth,h=ptip.offsetHeight;
  const x=Math.min(Math.max(8,r.left),innerWidth-w-8);let y=r.bottom+4;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-4);
  ptip.style.left=x+'px';ptip.style.top=y+'px';
}
function pHide(){clearTimeout(ptm);if(pcur)pcur.classList.remove('on');pcur=null;ppin=false;ptip.style.display='none'}
document.addEventListener('mouseover',e=>{const t=e.target.closest&&e.target.closest('.pterm');
  if(t){clearTimeout(ptm);if(t!==pcur&&!ppin)pShow(t,false)}
  else if(e.target.closest&&e.target.closest('#ptip')){clearTimeout(ptm)}
  else if(pcur&&!ppin){clearTimeout(ptm);ptm=setTimeout(pHide,180)}});
document.addEventListener('focusin',e=>{const t=e.target.closest&&e.target.closest('.pterm');if(t&&!ppin)pShow(t,false)});
document.addEventListener('click',e=>{
  const f=e.target.closest&&e.target.closest('.vfind');
  if(f){const p=f.closest('[role=tabpanel]'),t=p.querySelector('.reader .pterm[data-t="'+f.dataset.t+'"]');
    if(t){t.scrollIntoView({block:'center',behavior:'smooth'});t.classList.add('flash');setTimeout(()=>{t.classList.remove('flash');pShow(t,true)},700)}return}
  const t=e.target.closest&&e.target.closest('.pterm');
  if(t){if(pcur===t&&ppin)pHide();else pShow(t,true);return}
  if(!(e.target.closest&&e.target.closest('#ptip')))pHide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')pHide();
  if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('pterm')){e.preventDefault();pShow(e.target,true)}});
window.addEventListener('scroll',()=>{if(pcur&&!ppin)pHide()},{passive:true});
