
/* ===================== MVFA-AD (medical anomaly detection) ===================== */
{const RNG=DK.rng,GR=8;
const scan=(x,y,w,h,blob,o={})=>`<g${o.op?` opacity="${o.op}"`:''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" style="fill:${S2};stroke:${o.c||L};stroke-width:${o.c?2:1.2}"/><ellipse cx="${f(x+w/2)}" cy="${f(y+h/2)}" rx="${f(w*.36)}" ry="${f(h*.42)}" style="fill:${M};opacity:.32"/><ellipse cx="${f(x+w/2)}" cy="${f(y+h/2)}" rx="${f(w*.27)}" ry="${f(h*.33)}" style="fill:${I2};opacity:.22"/>${blob?`<circle cx="${f(x+w*.62)}" cy="${f(y+h*.38)}" r="${f(w*.085)}" style="fill:${O};opacity:.95"/>`:''}</g>`;
const BL=new Set(['5,2','6,2','5,3','6,3']);
const rz=RNG(7);const ZS=[],FS=[];for(let j=0;j<GR;j++){ZS.push([]);FS.push([]);for(let i=0;i<GR;i++){const b=BL.has(i+','+j);ZS[j].push(b?.55+rz()*.25:.1+rz()*.32);FS[j].push(b?.7+rz()*.25:.05+rz()*.14)}}
const FIN2=ZS.map((r,j)=>r.map((v,i)=>.5*v+.5*FS[j][i]));
const heatg=(x,y,cell,V,col,o={})=>{let s='';V.forEach((r,j)=>r.forEach((v,i)=>{s+=`<rect x="${x+i*cell}" y="${y+j*cell}" width="${cell-1}" height="${cell-1}" style="fill:${col};opacity:${f(Math.min(1,.06+.94*v))}"/>`}));
  if(o.box)s+=`<rect x="${x+5*cell-1}" y="${y+2*cell-1}" width="${cell*2+1}" height="${cell*2+1}" style="fill:none;stroke:${O};stroke-width:1.6;stroke-dasharray:4 3"/>`;return s};
const grid8=(x,y,cell)=>{let s='';for(let i=0;i<=GR;i++)s+=`<line x1="${x+i*cell}" y1="${y}" x2="${x+i*cell}" y2="${y+GR*cell}" style="stroke:${L}"/><line x1="${x}" y1="${y+i*cell}" x2="${x+GR*cell}" y2="${y+i*cell}" style="stroke:${L}"/>`;return s};
DECKSTAGES.mvfa=['The task','Frozen CLIP','Adapters','Text prompts','Training','Zero-shot branch','Few-shot branch','Final map'];
const FV=[.6,.8,.2,.7,.9,.4,.3,.6],TXN=[.2,.9,.3,.5,.1,.8,.4,.7],TXA=[.9,.1,.8,.2,.7,.3,.9,.2];
DECKS.mvfa=[
{t:'The task: find what is abnormal in a medical scan, from very few examples',stage:0,
 beats:[['Normal scans are easy to get. Scans that show disease are rare.','data: a few normal scans, almost no abnormal ones'],['Hospitals differ: brain MRI, liver CT, retinal OCT, chest X-ray and tissue slides all look unlike each other.','5 kinds of image (modalities) in the benchmark'],['At test time a new scan arrives from a kind or body part the model may never have been trained on.','input: one new scan, unseen modality or organ'],['The model must say two things: is this scan abnormal (a yes/no score), and where (a map with one score per pixel).','output: image-level score (AC) + pixel map (AS)']],
 what:'Anomaly detection means finding the unusual. In medicine the unusual is a lesion, a tumour or a damaged retina. The model must score the whole scan (anomaly classification, AC) and mark where the problem is (anomaly segmentation, AS).',
 how:'Labelled abnormal scans are scarce and every modality and body part has its own look, so one model has to work across them. The paper therefore tests two settings. Few-shot: a handful (K = 4 by default) of labelled scans of the target type are available. Zero-shot: the model is trained on other modalities and organs and tested on a new one. The score is AUC, which measures how well abnormal scans are ranked above normal ones. The next steps follow one brain MRI slice with a small lesion.',
 svg:b=>{let s='';
  [0,1,2].forEach(i=>s+=scan(16+i*66,60,58,58,false,{op:i?.55:1}));s+=tx(112,138,'normal scans (few)',{s:12,c:I2});
  s+=N(b,0,scan(16,160,58,58,true,{c:O,op:.6})+tx(112,236,'abnormal (rare)',{s:12,c:O}));
  s+=N(b,1,['MRI','CT','OCT','X-ray','tissue'].map((m,i)=>bx(250+i*74,56,66,34,{t:m,s:12,f:S})).join('')+tx(425,112,'very different looks',{s:12,c:I2}));
  s+=N(b,2,scan(262,150,110,110,true,{c:A})+tx(317,278,'new scan, unseen type',{s:12,c:A,w:600}));
  s+=N(b,3,ar(378,205,430,205,{c:A})+bx(434,160,92,46,{t:['image score','AC: 0.91'],m:1,s:12,c:A,f:S})+heatg(540,166,10,ZS,A).replace(/opacity:[\d.]+/g,m=>m)+tx(580,262,'pixel map (AS)',{s:12,c:I2}));
  s+=pkt(b,2,'M64 190 C140 190 200 210 262 205',{label:'new scan',dur:1.6});
  return sv(s,'A few normal scans, many modalities, a new scan arrives and needs a score and a map')}},

{t:'Why plain CLIP does not work on medical scans',stage:1,
 beats:[['CLIP was trained on web photos and captions. Its image encoder describes objects (a dog, a car).','trained on: natural photos + captions'],['A scan is fed in. The photo-trained features describe it with object-like semantics, not with “normal” or “abnormal”.','scan → features about shapes and objects'],['Two gaps: a domain gap (photos versus scans) and a task gap (naming objects versus spotting irregularities).','gap 1: domain · gap 2: task'],['The fix keeps CLIP’s knowledge and nudges its features: small add-on layers called adapters.','CLIP frozen · adapters trainable']],
 what:'CLIP can compare a picture with words, which is why people reuse it for zero-shot tasks. But it learned from natural photos, and it learned to name objects.',
 how:'Earlier CLIP-based anomaly detectors such as WinCLIP and April-GAN worked on industrial parts. Medical scans add a bigger domain shift, and the model must change from “what object is this” to “is anything irregular here”. Retraining all of CLIP on a few scans would overfit, so the paper freezes CLIP and trains only small adapters.',
 svg:b=>{let s=photo(16,50,90,70)+tx(61,138,'web photo',{s:12,c:I2})+edge(b,0,110,86,168,86)+bx(172,56,120,60,{t:['CLIP','image encoder'],c:A,w:600,s:12.5})+tx(232,134,'“a dog”',{m:1,s:12,c:I2});
  s+=N(b,1,scan(16,170,90,90,true)+edge(b,1,110,215,168,215)+bx(172,186,120,60,{t:['CLIP','(unchanged)'],c:A,w:600,s:12.5})+edge(b,1,296,215,340,215)+bx(344,190,130,52,{t:['“some shape”','not “abnormal”'],s:12,f:S,c:O,tc:O}));
  s+=N(b,2,`<path d="M520 60 L520 150" style="stroke:${O};stroke-width:2;stroke-dasharray:4 3;fill:none"/>`+tx(628,84,'domain gap',{s:12.5,c:O,w:600,a:'end'})+tx(628,104,'photos ≠ scans',{s:12,c:I2,a:'end'})+tx(628,170,'task gap',{s:12.5,c:O,w:600,a:'end'})+tx(628,190,'objects ≠ anomalies',{s:12,c:I2,a:'end'}));
  s+=N(b,3,bx(344,262,270,44,{t:'frozen CLIP + small adapters',c:A,w:600,s:13,f:S})+ring(b,3,340,258,278,52));
  s+=pkt(b,1,'M61 215 L172 215',{label:'scan',dur:1.2});
  return sv(s,'CLIP trained on photos describes a scan with object semantics')}},

{t:'The frozen backbone, cut into four levels',stage:1,
 beats:[['The scan is cut into patches (14 × 14 pixels for ViT-L/14). At 240 px that is a 17 × 17 grid, drawn here as 8 × 8.','240 px → 17 × 17 = 289 patch tokens (+ class token), each 1024 numbers'],['The tokens pass through 24 transformer layers. The paper groups them into 4 stages of 6.','S1 = layers 1–6 · S2 = 7–12 · S3 = 13–18 · S4 = 19–24'],['After each stage the features are tapped: four feature levels, from low-level texture (early) to semantic content (late).','taps after layers 6, 12, 18, 24 (code: features_list)'],['The backbone itself never changes. Every tap will get its own adapter.','backbone weights: frozen']],
 what:'The CLIP vision encoder is a ViT-L/14 (24 layers). The scan becomes a grid of patch tokens that travel through all layers. MVFA reads the features at four depths, not only at the end.',
 how:'Early layers hold local texture and edges, late layers hold more semantic information. Anomalies can look different at each of those scales, so using four levels (called “multi-level”) is the central design choice. The code takes the taps after layers 6, 12, 18 and 24 (features_list = [6, 12, 18, 24]).',
 svg:b=>{let s=scan(16,70,100,100,true)+(b>=0?grid8(20,74,11).replace(/<line/g,'<line opacity=".8"'):'');
  s+=ring(b,0,16,70,100,100);
  s+=N(b,1,edge(b,1,122,120,160,120)+[0,1,2,3].map(i=>bx(166+i*114,86,104,68,{t:['S'+(i+1),'layers '+(i*6+1)+'–'+(i*6+6)],s:12,c:b>=2?A:L,w:b>=2?600:400,f:S})).join('')+[0,1,2].map(i=>ar(272+i*114,120,280+i*114,120)).join(''));
  s+=pkt(b,1,'M122 120 L640 120',{label:'tokens',dur:3.2});
  s+=N(b,2,[0,1,2,3].map(i=>`<line x1="${218+i*114}" y1="154" x2="${218+i*114}" y2="192" style="stroke:${O};stroke-width:2"/>`+bx(168+i*114,194,100,34,{t:'F'+(i+1)+' (level '+(i+1)+')',m:1,s:12,c:O,tc:O,f:S})).join(''));
  s+=N(b,3,bx(166,252,456,40,{t:'CLIP backbone: frozen (no weights change)',c:A,w:600,s:13,f:S}));
  return sv(s,'The scan becomes patch tokens that pass through four stages of a frozen CLIP encoder')}},

{t:'An adapter: a small trainable layer pair with a residual mix',stage:2,
 beats:[['At a tap, the 1024-number feature of every patch enters a tiny adapter.','F_l: 289 × 1024'],['First layer squeezes it to 768 numbers (a bottleneck). This 768-number version is what the model later compares with the text.','Linear 1024 → 768 + activation'],['Second layer expands it back to 1024.','Linear 768 → 1024 + activation'],['The result is mixed into the original feature. Mostly the original CLIP feature is kept, so its knowledge is not lost.','paper: F* = γ·A(F) + (1−γ)·F with γ = 0.1 · code: 0.8·F + 0.1·seg + 0.1·det'],['The mixed feature goes on to the next stage. Only the adapter weights are ever trained.','trainable: adapters only (the backbone is frozen)']],
 what:'An adapter is a mini network added inside a big frozen one. Here it is two linear layers with a narrow middle, plus a mix with the original feature.',
 how:'The paper writes A_l(F_l) = ReLU(F_lᵀ W_l,1) W_l,2 and F_l* = γ A_l(F_l)ᵀ + (1 − γ) F_l with γ = 0.1, so the original feature dominates. In the released code the activation is LeakyReLU, the bottleneck width is 768, and two adapters (one for segmentation, one for detection) are mixed in as 0.8·x + 0.1·seg + 0.1·det. The narrow output of the first layer is what gets compared with the text. Because the adapted feature feeds the next stage, adapters at different depths are trained together through gradients.',
 svg:b=>{let s=bx(14,128,92,56,{t:['feature F_l','1024 numbers'],s:12,f:S})+vec(24,194,FV,{c:A,h:16,w:9});
  s+=edge(b,0,108,156,142,156);
  s+=bx(144,112,110,88,{t:['squeeze','1024 → 768'],c:b>=1?A:L,w:b>=1?600:400,s:12.5,f:S});
  s+=N(b,1,edge(b,1,256,156,282,156)+vec(286,142,[.5,.9,.3,.6,.8,.2],{c:A,w:12,h:28})+tx(330,222,'768 numbers, compared with the text',{s:11.5,c:A,w:600}));
  s+=N(b,2,edge(b,2,372,156,398,156)+bx(400,112,92,88,{t:['expand','768 → 1024'],c:A,w:600,s:12.5,f:S}));
  s+=N(b,3,ar(446,200,446,228,{c:O})+bx(380,230,170,44,{t:['0.8 · original','+ 0.1 seg + 0.1 det'],m:1,s:11.5,c:O,tc:O,f:S})+`<path d="M60 128 L60 98 L596 98 L596 252 L552 252" style="fill:none;stroke:${M};stroke-width:1.8;stroke-dasharray:4 3"/>`+tx(320,92,'original feature (kept, mostly)',{s:11.5,c:I2}));
  s+=N(b,4,ar(560,252,610,252,{c:A})+tx(592,276,'next stage',{s:11.5,c:A,w:600}));
  s+=pkt(b,0,'M60 184 L144 156',{label:'F',dur:1.2,r:6});
  s+=pkt(b,3,'M446 200 L446 230',{c:O,dur:1.0,r:6});
  s+=ring(b,1,140,108,118,96)+ring(b,2,396,108,100,96);
  return sv(s,'An adapter squeezes and expands the feature and mixes it into the original')}},

{t:'Two adapters per level: one for the whole image, one for each pixel',stage:2,
 beats:[['Detecting “is there an anomaly anywhere” (AC) and “which pixels” (AS) need different features.','two tasks, two feature types'],['At every level there are two parallel adapters: a classification adapter and a segmentation adapter.','F_cls,l and F_seg,l at l = 1…4'],['Each gets its own training signal and its own optimiser step.','det_adapters · seg_adapters (code)'],['The final CLIP output also passes through two small projectors for level 4.','F_cls,4 = F_vis·W_cls · F_seg,4 = F_vis·W_seg']],
 what:'Each level has a classification (global) adapter and a segmentation (local) adapter that run side by side.',
 how:'Image-level decisions need a summary of the whole scan, pixel-level decisions need fine local detail. Keeping separate adapters lets each specialise. The paper counts three adapters plus one projector per branch; the code places adapters at all four taps and runs two optimisers (Adam, learning rate 1e-3).',
 svg:b=>{let s='';[0,1,2,3].forEach(i=>{const x=30+i*148;s+=bx(x,50,126,34,{t:'level '+(i+1)+' feature',s:12,f:S});
  s+=N(b,1,ar(x+40,86,x+40,112,{c:A})+bx(x,114,60,46,{t:['cls','adapter'],c:A,s:11.5,f:S,w:600})+ar(x+84,86,x+84,112,{c:O})+bx(x+66,114,60,46,{t:['seg','adapter'],c:O,s:11.5,f:S,w:600})+tx(x+30,184,'global',{s:11.5,c:A})+tx(x+96,184,'local',{s:11.5,c:O}))});
  s+=txN(b,0,320,36,'one feature per level, two jobs',{s:12.5,c:I2});
  s+=N(b,2,bx(110,214,420,40,{t:'each adapter set has its own Adam optimiser',c:L,s:12.5,f:S}));
  s+=N(b,3,bx(150,268,340,40,{t:['level 4: projectors W_cls and W_seg','replace the adapter'],s:12,c:M,f:S}));
  s+=ring(b,1,26,110,566,56);
  return sv(s,'Classification and segmentation adapters side by side at each level')}},

{t:'The text side: “normal” and “abnormal” sentences',stage:3,
 beats:[['The model needs two reference points in the shared space: one for normal, one for abnormal.','two classes: normal, abnormal'],['Short generic sentences describe each state, filled into 35 sentence templates.','35 templates × state words'],['All sentences go through CLIP’s text encoder, then the normal ones and the abnormal ones are averaged separately.','average of 35 text vectors per state'],['Result: a 2 × d text matrix F_text, computed once and reused.','F_text ∈ R^(2×d) (d = 768 for ViT-L/14)']],
 what:'Instead of class names, MVFA uses two kinds of sentence: one describing a normal image and one describing an abnormal image.',
 how:'The paper follows WinCLIP and uses simple, generic state words so that the prompts work for every body part. 35 templates (for example “a photo of a {}”) are filled with the words, encoded, and averaged separately for normal and abnormal. This is the “prompt ensemble” in the code (encode_text_with_prompt_ensemble). Nothing about this part is trained.',
 svg:b=>{let s='';
  s+=N(b,0,bx(14,50,170,40,{t:'a normal image',s:12.5,f:S,c:A})+bx(14,170,170,40,{t:'an abnormal image',s:12.5,f:S,c:O}));
  s+=N(b,1,[2,1].map(i=>bx(200+i*5,50-i*5,142,30,{s:11,f:S2,c:L})+bx(200+i*5,170-i*5,142,30,{s:11,f:S2,c:L})).join('')+bx(200,50,142,30,{t:'template 1 of 35',s:11,f:S,m:1})+bx(200,170,142,30,{t:'template 1 of 35',s:11,f:S,m:1}));
  s+=N(b,2,bx(372,70,96,150,{t:['Text','encoder'],c:O,w:600,f:S2})+edge(b,2,352,72,370,100,O)+edge(b,2,352,192,370,170,O)+bxN(b,2,490,60,130,40,{t:'mean → t_normal',s:11.5,m:1,f:S,c:A})+bxN(b,2,490,190,130,40,{t:'mean → t_abnormal',s:11.5,m:1,f:S,c:O}));
  s+=N(b,3,vec(496,110,TXN,{c:A,w:11,h:22})+vec(496,240,TXA,{c:O,w:11,h:22})+tx(560,290,'F_text: 2 vectors, stored',{s:12,c:I2,w:600}));
  s+=pkt(b,1,'M184 70 L372 130',{c:A,dur:1.5,r:6})+pkt(b,1,'M184 190 L372 160',{c:O,dur:1.5,r:6});
  return sv(s,'Templates filled with normal and abnormal states become two averaged text vectors')}},

{t:'Training: line each patch up with “normal” or “abnormal”',stage:4,
 beats:[['A few labelled scans (K of them, with pixel masks for abnormal ones) are shown to the model.','K = 4 shots by default · plus augmentation'],['At every level, each patch’s adapted feature is compared with the two text vectors and turned into a probability of “abnormal”.','softmax(F_seg,l · F_textᵀ) per patch'],['That probability map is compared with the true mask (Dice + Focal loss), and the image-level score with the true label (BCE loss).','L_l = Dice + Focal + BCE'],['The four level losses are added up and only the adapters are updated. 50 epochs, Adam, learning rate 1e-3.','L_adapt = Σ over 4 levels · trainable: adapters']],
 what:'Training teaches the adapters to move each patch feature toward the “normal” text vector when the patch is healthy and toward “abnormal” when it is not.',
 how:'The loss has three parts: Dice and Focal losses compare the pixel map with the true mask, a binary cross-entropy compares the image score with the true image label. All weights λ are 1. Because the loss is applied at all four levels, every adapter gets a direct signal. In the released code the few-shot images are augmented, training runs for 50 epochs, and the best epoch is chosen by the test-set AUC, which makes the reported numbers optimistic.',
 svg:b=>{let s=N(b,0,[0,1,2,3].map(i=>scan(14+i*52,70,46,46,i===3,{c:i===3?O:undefined})).join('')+tx(110,134,'K labelled scans',{s:12,c:I2}));
  s+=N(b,1,edge(b,1,222,92,262,92)+bx(264,66,110,52,{t:['adapted patch','features'],s:12,f:S,c:A})+edge(b,1,376,92,414,92)+heatg(418,60,9,ZS,A)+tx(454,148,'abnormal prob. map',{s:11.5,c:I2}));
  s+=N(b,2,bx(264,170,110,46,{t:['true mask','(from the labels)'],s:11.5,f:S})+heatg(418,176,9,FS.map(r=>r.map(v=>v>.4?1:0)),O)+tx(454,254,'true mask',{s:11.5,c:O})+bx(264,226,144,46,{t:['loss','Dice + Focal + BCE'],s:11.5,f:S,c:O,w:600,tc:O}));
  s+=N(b,3,bx(20,226,226,60,{t:['sum over 4 levels','update the adapters only'],s:12.5,c:A,w:600,f:S})+tx(133,304,'backbone frozen · text vectors fixed',{s:11.5,c:I2}));
  s+=pkt(b,1,'M222 92 L376 92',{dur:1.5,r:6});
  return sv(s,'Adapted patch features are compared with text, scored against the mask and the loss updates the adapters')}},

{t:'Test, zero-shot branch: compare patches with the text',stage:5,
 beats:[['A new scan goes through the frozen backbone with the trained adapters.','one forward pass, no gradients'],['Every patch feature at every level is compared with t_normal and t_abnormal.','cos(patch, text) → softmax over 2 states'],['Each patch gets a probability of being abnormal. Averaged over the four levels it is the zero-shot map.','S_zero = mean over 4 levels (then upsampled to the image size)'],['The image-level score takes the strongest response.','c_zero = max over the map (paper) ']],
 what:'The text vectors are the only reference. A patch looks abnormal if its feature is closer to the “abnormal” sentence than to the “normal” one.',
 how:'This branch needs no reference images, which is why it is called zero-shot: it is trained on other organs and modalities (leave-one-out in the paper) and applied to a new one. The map is on a 17 × 17 grid and is restored to the image size by bilinear interpolation (BI in the paper’s notation). It is noisy because the text description is generic.',
 svg:b=>{let s=scan(16,70,110,110,true,{c:A})+tx(71,198,'test scan',{s:12,c:I2})+edge(b,0,130,125,168,125)+bx(170,92,120,66,{t:['frozen CLIP','+ adapters'],c:A,w:600,s:12.5,f:S});
  s+=N(b,1,edge(b,1,294,125,330,125)+bx(332,94,104,26,{t:'vs t_normal',s:11.5,m:1,f:S})+bx(332,128,104,26,{t:'vs t_abnormal',s:11.5,m:1,f:S,c:O}));
  s+=N(b,2,edge(b,2,440,125,458,125)+heatg(460,72,10,ZS,A,{box:true})+tx(500,166,'S_zero',{s:12,c:A,w:600})+tx(500,182,'noisy, but finds the area',{s:11.5,c:I2}));
  s+=N(b,3,bx(332,214,200,40,{t:'c_zero = strongest response',m:1,s:12,f:S,c:A}));
  s+=pkt(b,0,'M130 125 L170 125',{label:'scan',dur:1.0,r:6});
  return sv(s,'Patch features compared with the normal and abnormal text vectors give a noisy abnormal map')}},

{t:'Test, few-shot branch: compare patches with real normal scans',stage:6,
 beats:[['K normal reference scans are run through the same adapted network ahead of time.','K = 4 normal references'],['Their patch features, at each level, are stored in a memory bank. Nothing is trained here.','memory bank G: all reference patch features, per level'],['For every patch of the test scan, find the closest stored normal feature (nearest neighbour search).','min over m ∈ G of Dist(F, m)'],['The distance is 1 − cosine similarity. A patch far from every normal patch is suspicious: it gets a high score.','Dist = 1 − cos · far from normal = abnormal'],['The few-shot map is much cleaner here, because real normal examples are a stronger reference than a sentence.','S_few, averaged over 4 levels']],
 what:'This branch is a nearest-neighbour check against a handful of normal scans. It is the same idea as PatchCore, applied to the adapted features.',
 how:'In the few-shot setting the model builds a feature memory bank from the K normal reference images. For each test patch it takes the smallest cosine distance to anything in the bank. Normal anatomy finds a close match, a lesion does not. This is also the KNN-style baseline the course asks for: run it on the raw CLIP features without adapters and compare.',
 svg:b=>{let s=N(b,0,[0,1,2,3].map(i=>scan(14+i*52,48,46,46,false)).join('')+tx(110,112,'K normal references',{s:12,c:I2}));
  s+=N(b,1,edge(b,1,110,118,110,146,A)+bx(30,148,160,54,{t:['memory bank G','(normal patch features)'],s:12,c:A,w:600,f:S}));
  s+=N(b,2,scan(240,60,90,90,true,{c:A})+ar(334,110,372,110,{c:A})+bx(374,80,90,60,{t:['nearest','normal patch?'],s:12,f:S}));
  s+=N(b,2,`<path d="M190 175 C260 190 330 160 374 124" style="fill:none;stroke:${A};stroke-width:1.8;stroke-dasharray:4 3"/>`);
  s+=N(b,3,bx(374,160,162,34,{t:'Dist = 1 − cos(F, m)',m:1,s:11.5,f:S,c:O,tc:O}));
  s+=N(b,4,heatg(520,70,10,FS,O,{box:true})+tx(560,166,'S_few',{s:12,c:O,w:600})+tx(560,182,'cleaner',{s:11.5,c:I2}));
  s+=pkt(b,1,'M110 118 L110 150',{dur:1,r:6,c:A});
  s+=pkt(b,3,'M334 110 L374 110',{label:'nearest',dur:1,r:6});
  return sv(s,'Nearest-neighbour search against a memory bank of normal reference patches')}},

{t:'Putting the two branches together: the final anomaly map',stage:7,
 beats:[['Both maps are rescaled to 0–1 (min-max) so they can be compared.','each map ÷ its range over the test set (code)'],['They are blended with equal weights.','S_pred = 0.5 · S_zero + 0.5 · S_few (β1 = β2 = 0.5 in the code)'],['The image score is blended the same way.','c_pred = 0.5 · c_zero + 0.5 · c_few'],['The scan is flagged and the lesion is outlined. AUC then measures how well all abnormal scans rank above all normal ones.','output: image score + heat map']],
 what:'The final prediction is a weighted sum of the zero-shot and few-shot scores, for the whole image and for every pixel.',
 how:'The paper writes the weights as β1 and β2. In the code both are fixed at 0.5 and each map is first min-max normalised over the whole test set, which uses test-set statistics. The code also appears to average the few-shot map for the image-level score where the paper writes a max; check this when reading the code. Results (paper abstract, average AUC): +6.24 (zero-shot) and +7.33 (few-shot) points for classification and +2.03 and +2.37 for segmentation over April-GAN.',
 svg:b=>{let s=heatg(30,70,12,ZS,A)+tx(78,184,'zero-shot',{s:12,c:A,w:600})+heatg(168,70,12,FS,O)+tx(216,184,'few-shot',{s:12,c:O,w:600});
  s+=N(b,0,tx(78,204,'0–1 scaled',{s:11,c:I2})+tx(216,204,'0–1 scaled',{s:11,c:I2}));
  s+=N(b,1,ar(300,118,350,118,{c:A})+bx(206-0,238,120,34,{t:'0.5·a + 0.5·b',m:1,s:12,f:S,c:O,tc:O})+heatg(360,70,12,FIN2,A,{box:true})+tx(408,184,'S_pred',{s:12,c:A,w:600}));
  s+=N(b,2,bx(500,84,120,50,{t:['image score','c_pred'],m:1,s:12,f:S,c:A,w:600}));
  s+=N(b,3,tx(320,296,'AUC: how well abnormal scans rank above normal ones',{s:12.5,c:I2,w:600}));
  s+=pkt(b,1,'M300 118 L360 118',{dur:1.2,r:6});
  return sv(s,'The zero-shot and few-shot maps are blended into the final anomaly map')}}
];
}
