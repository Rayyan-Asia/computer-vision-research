/* ---------- traced walkthroughs: TDA and ClearCLIP (beats, moving data, one running example) ---------- */
{const {A,O,I,I2,M,S,S2,L,f,tx,bx,ar,vec,VW,photo,hb,gmap,legendH,mat}=DK;
const RM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const sv=(b,l)=>`<svg viewBox="0 0 640 330" class="dsvg" role="img" aria-label="${esc(l)}">${b}</svg>`;
/* N: show content from beat `at` on (animated in at that beat). */
const N=(b,at,c)=>b<at?'':(b===at?`<g class="bnew">${c}</g>`:c);
/* pkt: a labelled dot that travels along path d during beat `at`. */
const pkt=(b,at,d,o={})=>(b!==at||RM)?'':`<g><animateMotion dur="${o.dur||1.5}s" begin="${o.begin||0}s" fill="freeze" path="${d}" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .2 1"/><circle r="${o.r||7}" style="fill:${o.c||A};stroke:var(--surface);stroke-width:2"/>${o.label?`<text y="-12" text-anchor="middle" style="fill:${o.c||A};font:600 11px var(--font-mono)">${esc(o.label)}</text>`:''}</g>`;
const ring=(b,at,x,y,w,h)=>b===at?`<rect class="pulse" x="${x}" y="${y}" width="${w}" height="${h}" rx="9" style="fill:none;stroke:${O};stroke-width:2.6"/>`:'';
const edge=(b,at,x1,y1,x2,y2,c=A)=>b<at?ar(x1,y1,x2,y2,{c:L,d:1}):ar(x1,y1,x2,y2,{c})+(b===at&&!RM?`<line class="flow" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${c}"/>`:'');
const bxN=(b,at,x,y,w,h,o)=>N(b,at,bx(x,y,w,h,o));
const txN=(b,at,x,y,t,o)=>N(b,at,tx(x,y,t,o));
const n2=v=>v.toFixed(2),n3=v=>v.toFixed(3);
const cross=(x,y,w,h)=>`<line x1="${x+4}" y1="${y+4}" x2="${x+w-4}" y2="${y+h-4}" style="stroke:${O};stroke-width:2.4"/><line x1="${x+w-4}" y1="${y+4}" x2="${x+4}" y2="${y+h-4}" style="stroke:${O};stroke-width:2.4"/>`;
const chk=(x,y,c)=>tx(x,y,'✓',{c:c||A,w:600,s:16});
const sm=l=>{const e=l.map(v=>Math.exp(v-Math.max(...l))),z=e.reduce((a,b)=>a+b,0);return e.map(v=>v/z)};

/* ===================== TDA: one running example ===================== */
const CLS=['husky','malamute','beagle'];
const TV=[[.8,.2,.6,.9,.3,.5,.7,.1],[.7,.3,.6,.8,.4,.5,.6,.2],[.2,.8,.3,.4,.9,.6,.1,.7]];
const IV=[.6,.8,.2,.7,.9,.4,.3,.6];
const COS=[.31,.30,.28],LG=COS.map(c=>c*100),PR=sm(LG);
const HN=-PR.reduce((a,p)=>a+p*Math.log(p),0),HR=HN/Math.log2(3);
const PA=2,PB=5,NA=.117,NB=1;
const PSIM=[[.85,.78,1.0],[.55],[]],PW=PSIM.map(r=>r.map(s=>PA*Math.exp(-PB*(1-s)))),PSUM=PW.map(r=>r.reduce((a,b)=>a+b,0));
const NSIM=[1.0,.90],NMASK=[[1,1,1],[1,1,0]],NW=NSIM.map(s=>NA*Math.exp(-NB*(1-s)));
const NPEN=[0,1,2].map(j=>NW.reduce((a,w,i)=>a+w*NMASK[i][j],0));
const FIN=LG.map((l,j)=>l+PSUM[j]-NPEN[j]),FPR=sm(FIN);
const col3=[20,225,430];
/* shared cache-column drawing: entries = [[H,...] per class] */
const cacheCols=(b,at,ent,o={})=>{let s='';CLS.forEach((c,i)=>{const x=col3[i];s+=tx(x+40,54,c,{w:600,s:13});
  for(let k=0;k<3;k++){const e=ent[i][k];s+=bx(x,64+k*44,84,34,{f:e!=null?S:S2,c:(o.hl&&o.hl[0]===i&&o.hl[1]===k)?O:L,d:e==null,t:e!=null?'H = '+n2(e):'empty',s:12,m:1,tc:e!=null?I:M})}});return s};
const stageMap={tda:['Inputs','Text encoder','Image encoder','CLIP scores','Entropy','Positive cache','Negative cache','Final answer'],
 clearclip:['Words','Cut into patches','Blocks 1 to 11','Last block','Patch vectors','Label map']};

var DECKSTAGES=stageMap;
DECKS.tda=[
{t:'The setup: a stream of photos, class names, and one frozen CLIP',stage:0,
 beats:[['A stream of photos arrives one at a time. None has a label.','input: image 1 of N (no label)'],['The only other thing we are given is the list of class names.','input: classes = [husky, malamute, beagle]'],['CLIP is the only network. It is used as released and never changes.','CLIP weights: frozen, 0 updates'],['TDA adds two empty caches beside CLIP. They fill up as photos flow through.','positive cache = { } · negative cache = { }']],
 what:'We have a stream of photos and a list of class names. No photo comes with a label, and the model has to name each one as it arrives.',
 how:'CLIP is used frozen, exactly as released. TDA never changes its weights. Everything TDA adds sits around CLIP and only changes how its scores are used. The next steps follow one photo (the husky) through the whole pipeline, with the same example numbers on every step. The numbers are illustrative, but the arithmetic follows the official code.',
 svg:b=>{let s='';
  for(let i=0;i<4;i++)s+=photo(16+i*74,44,64,50,{op:i?.5:1,c:i?null:A});
  s+=tx(150,114,'photo stream, no labels',{s:12,c:I2})+tx(48,36,'image 1',{s:11.5,c:A,w:600});
  s+=pkt(b,0,'M48 70 C200 70 300 120 360 160',{label:'image 1',dur:2});
  s+=b<2?bx(330,150,150,64,{t:['CLIP','?'],d:1,op:.35}):N(b,2,bx(330,150,150,64,{t:['CLIP','frozen: no training'],c:A,w:600}));
  s+=edge(b,0,304,70,380,148)+N(b,1,bx(470,26,150,86,{f:S})+['husky','malamute','beagle'].map((n,i)=>tx(545,56+i*22,n,{m:1,s:12.5,c:I2})).join('')+tx(545,20,'class names',{w:600,s:12.5})+edge(b,1,520,114,470,160));
  s+=N(b,3,bx(210,262,170,52,{t:['positive cache','(empty)'],d:1,c:O})+bx(410,262,170,52,{t:['negative cache','(empty)'],d:1,c:O})+ar(375,216,310,260,{c:O})+ar(435,216,495,260,{c:O}));
  s+=ring(b,2,326,146,158,72);
  return sv(s,'A photo stream, class names, frozen CLIP and two empty caches')}},

{t:'The caption (text) encoder turns each class name into numbers',stage:1,
 beats:[['Each class name is wrapped in a sentence.','text: "a photo of a husky."'],['Each sentence travels through CLIP’s text encoder.','tokens → transformer → one vector per sentence'],['Out comes one list of numbers (a vector) per class.','t_husky, t_malamute, t_beagle : each d numbers, d = 1024 (RN50) or 512 (ViT-B/16)'],['The vectors are stacked into a class matrix and stored. This ran once; it is reused for every image.','W = [t_husky; t_malamute; t_beagle], shape 3 × d, each row scaled to length 1']],
 what:'Each class name is wrapped in a sentence, “a photo of a husky.”, and passed through CLIP’s text encoder. Out comes a vector for each class. The vectors are stacked into one matrix that is stored.',
 how:'This runs once, before any image arrives. Its use is to give every class a position in CLIP’s shared space, so photos can later be compared with the classes. It is what makes the model zero-shot: a new class only needs a new sentence, not training photos. Each vector is divided by its own length so that comparing two of them later is just a cosine.',
 svg:b=>{let s=bx(250,42,92,228,{t:['Text','encoder'],c:O,w:600,f:S2});
  CLS.forEach((n,i)=>{const y=60+i*72;
   s+=bx(12,y,196,44,{t:'a photo of a '+n+'.',m:1,s:11.5});
   s+=edge(b,1,210,y+22,248,y+22)+pkt(b,1,`M210 ${y+22} L344 ${y+22}`,{c:O,begin:i*.35,dur:1.3});
   s+=N(b,2,edge(b,2,342,y+22,376,y+22,O)+vec(382,y+11,TV[i],{c:O})+tx(382+VW(8)+10,y+27,'t_'+n.slice(0,4),{a:'start',m:1,s:12,c:I2}))});
  s+=N(b,3,`<rect x="374" y="52" width="${VW(8)+8}" height="212" rx="8" style="fill:none;stroke:${A};stroke-width:2;stroke-dasharray:5 4"/>`+tx(382+VW(8)/2,284,'class matrix W',{c:A,w:600,s:12.5})+tx(382+VW(8)/2,302,'stored once',{c:I2,s:12}));
  return sv(s,'Class sentences pass through the text encoder into class vectors')}},

{t:'The image encoder turns the photo into numbers',stage:2,
 beats:[['The photo arrives. This step runs for every single image.','input: RGB photo (224 × 224 × 3 after resize and crop)'],['It goes through CLIP’s image encoder (a ResNet or a ViT, whichever backbone was chosen).','pixels → network → vector'],['Out comes one list of numbers describing the whole photo.','raw image vector, d numbers'],['It is divided by its own length, so the vector has length 1. This is v.','v = raw / |raw| , so |v| = 1 , same d as the class vectors']],
 what:'The incoming photo goes through CLIP’s image encoder and comes out as a vector of the same length as the class vectors.',
 how:'The image encoder is the heavy part and runs for every image, so it is the main cost of the whole method. Because the two encoders were trained together, a husky photo lands near the sentence “a photo of a husky”. Next step measures that nearness. The vector v is kept, because TDA also stores it in the caches.',
 svg:b=>{let s=photo(20,96,120,92,{c:A})+tx(80,206,'the husky photo',{s:12.5,c:I2});
  s+=edge(b,1,146,142,196,142)+pkt(b,1,'M146 142 L250 142',{label:'pixels',dur:1.2});
  s+=bx(198,100,150,84,{t:['Image encoder','(RN50 or ViT-B/16)'],c:A,w:600,s:12.5});
  s+=N(b,2,edge(b,2,350,142,396,112)+vec(402,100,IV,{c:A,h:24})+tx(402+VW(8)/2,90,'raw vector',{s:12,c:I2}));
  s+=N(b,3,ar(461,130,461,166,{c:O})+tx(540,152,'÷ its length',{s:12.5,c:O,w:600})+vec(402,172,IV.map(v=>v*.9),{c:A,h:24})+tx(402+VW(8)/2,222,'v  (length 1)',{s:13,m:1,c:A,w:600}));
  s+=ring(b,3,396,166,130,38);
  return sv(s,'The photo goes through the image encoder to become the vector v')}},

{t:'Compare the photo with each class: CLIP’s scores',stage:3,
 beats:[['We now hold v (the photo) and one vector per class.','v: d numbers · W: 3 × d'],['Compare v with the husky vector: multiply matching numbers and add them up. That is the cosine similarity.',`v · t_husky = ${COS[0]}`],['The same for the other two classes.',`cosines = [${COS.join(', ')}]`],['Multiply by CLIP’s fixed scale of 100. These are the logits.',`logits = [${LG.map(v=>v.toFixed(0)).join(', ')}]`],['Softmax turns logits into probabilities that add up to 1. This is plain zero-shot CLIP.',`p = [${PR.map(n2).join(', ')}]`]],
 what:'The photo vector is compared with every class vector. The closer two vectors point, the higher the score. The scores become probabilities.',
 how:'Similarity is the cosine of the angle between two vectors. Real CLIP cosines are small and close together (here 0.31, 0.30, 0.28). Multiplying by 100 and applying softmax stretches the small gaps into a clear ranking. Here CLIP still prefers husky only moderately (71%) with malamute at 26%, which is the kind of case TDA tries to improve.',
 svg:b=>{let s=tx(73,118,'photo v',{w:600,c:A,s:13})+vec(14,126,IV,{c:A,h:24});
  s+=tx(350,44,'cosine',{s:12,c:I2,w:600})+txN(b,3,420,44,'× 100',{s:12,c:I2,w:600})+txN(b,4,545,44,'softmax',{s:12,c:I2,w:600});
  CLS.forEach((n,i)=>{const y=60+i*68,on=(b===1&&i===0)||b===2&&i>0;
   s+=tx(176,y+12,n,{a:'start',s:12.5,w:600})+vec(176,y+18,TV[i],{c:O,h:22});
   s+=ar(138,138,172,y+29,{c:b>=1&&(i===0||b>=2)?A:L,d:!(b>=1&&(i===0||b>=2))});
   if(b===1&&i===0)s+=pkt(b,1,`M138 138 L172 ${y+29}`,{dur:1,r:6});
   if(b>=1&&(i===0||b>=2))s+=`<g class="${(b===1&&i===0)||(b===2&&i>0)?'bnew':''}">`+tx(350,y+34,n2(COS[i]).replace(/^0/,'.'),{m:1,s:15,w:600,c:A})+`</g>`;
   if(b>=3)s+=`<g class="${b===3?'bnew':''}">`+tx(420,y+34,LG[i].toFixed(0),{m:1,s:15,w:600})+`</g>`;
   if(b>=4)s+=`<g class="${b===4?'bnew':''}">`+hb(500,y+14,[''],[PR[i]],{w:100,rh:30,hl:i===0?0:null,fmt:v=>(v*100).toFixed(0)+'%'})+`</g>`});
  s+=ring(b,1,170,56,126,52);
  return sv(s,'Cosine, scale and softmax turn two vectors into class probabilities')}},

{t:'Entropy: how much should we trust this guess?',stage:4,
 beats:[['Start from CLIP’s probabilities for this photo.',`p = [${PR.map(n2).join(', ')}]`],['Entropy adds up −p·ln p for each class. A peaked distribution gives a small number, a spread one a large number.',`${PR.map(p=>n2(-p*Math.log(p))).join(' + ')} = ${n2(HN)} nats`],['The code divides by log₂(number of classes) to get a normalised score.',`H = ${n2(HN)} ÷ log₂(3) = ${n2(HN)} ÷ ${Math.log2(3).toFixed(3)} = ${n2(HR)}`],['Place H on the entropy scale. It falls inside the negative-cache window [0.2, 0.5].',`0.2 < ${n2(HR)} < 0.5 → eligible for the negative cache`],['Routing: every image is offered to the positive cache. Only images inside the window also go to the negative cache.',`this image → positive cache (class husky) AND negative cache`]],
 what:'Entropy measures how spread out the probabilities are. Concentrated on one class means low entropy and a trustworthy guess. Spread over several classes means high entropy and an unreliable guess.',
 how:'TDA computes the entropy of every prediction and uses it as a trust meter. In the code every image is offered to the positive cache of its predicted class, where low entropy wins a slot. Only images whose entropy lies inside a window (0.2 to 0.5) are also stored in the negative cache. The code divides entropy in nats by log₂ of the class count, so the largest possible value is ln 2, about 0.69, whatever the number of classes.',
 svg:b=>{let s=hb(76,46,CLS,PR,{w:120,hl:0,fmt:v=>(v*100).toFixed(0)+'%'});
  s+=N(b,1,PR.map((p,i)=>tx(250,64+i*24,(i?'+ ':'  ')+'−'+n2(p)+' × ln '+n2(p)+' = '+n2(-p*Math.log(p)),{a:'start',m:1,s:12})).join('')+tx(250,138,'= '+n2(HN)+' nats',{a:'start',m:1,s:14,w:600,c:A}));
  s+=N(b,2,ar(330,146,330,168,{c:O})+bx(236,170,190,34,{t:'÷ log₂(3) = '+n2(HR),m:1,s:13,c:O,w:600}));
  const X=v=>40+v/.7*560;
  s+=N(b,3,`<rect x="40" y="244" width="560" height="14" rx="4" style="fill:${S2}"/><rect x="${X(.2)}" y="244" width="${X(.5)-X(.2)}" height="14" rx="3" style="fill:${O};opacity:.85"/>`+[0,.2,.5,.69].map(v=>tx(X(v),276,String(v),{s:11.5,m:1,c:I2})).join('')+tx(X(.35),238,'negative-cache window',{s:12,c:O,w:600})+`<polygon points="${X(HR)},262 ${X(HR)-7},273 ${X(HR)+7},273" style="fill:${A}"/>`+tx(X(HR),296,'H = '+n2(HR),{m:1,s:12.5,c:A,w:600}));
  s+=N(b,4,ar(X(HR)-40,284,150,318,{c:A})+tx(150,326,'positive cache: always',{s:12,c:A,w:600,a:'end'})+ar(X(HR)+40,284,500,318,{c:O})+tx(500,326,'negative cache: inside window',{s:12,c:O,w:600,a:'start'}));
  return sv(s,'Entropy of the prediction and where it falls on the window')}},

{t:'Positive cache, part 1: offer the image a slot',stage:5,
 beats:[['The image is offered to the positive cache of the class CLIP predicted: husky.','pred = argmax p = husky · image feature v and H = 0.45 travel together'],['The husky list already has 3 of 3 slots used. Compare H = 0.45 with the worst stored entry, 0.52.','0.45 < 0.52 ?'],['0.45 is lower (more confident), so the worst entry is evicted.','evict: [v₃ , H = 0.52]'],['The new entry is stored and the list is sorted by entropy. Malamute and beagle are untouched.','husky = [0.20, 0.28, 0.45]']],
 what:'TDA keeps, for each class, a few of the images CLIP was most sure about. The new image is offered to the cache of the class CLIP predicted for it.',
 how:'Each class has k slots (k = 3 on ImageNet). If there is room, the image is stored together with its entropy. If the class is full, the image replaces the stored one with the highest entropy, but only if its own entropy is lower. Then the list is sorted by entropy. This is update_cache in the official code. There is no age rule, so an old entry can stay forever.',
 svg:b=>{const before=[[.20,.28,.52],[.30],[]],after=[[.20,.28,.45],[.30],[]];
  let s=cacheCols(b,0,b>=3?after:before,{hl:b>=1&&b<3?[0,2]:null});
  s+=N(b,2,b===2?cross(col3[0],64+2*44,84,34):'')+(b>=3?`<g class="bnew"><rect x="${col3[0]-4}" y="${64+2*44-4}" width="92" height="42" rx="8" style="fill:none;stroke:${A};stroke-width:2.4"/></g>`:'');
  s+=bx(400,238,220,46,{f:S,c:A,t:['new image · H = 0.45','predicted class: husky'],s:12.5,w:600});
  s+=ar(400,262,col3[0]+60,194,{c:A})+pkt(b,0,`M400 262 L${col3[0]+62} 196`,{label:'v, H',dur:1.6});
  s+=ring(b,1,col3[0]-6,58,96,150);
  s+=txN(b,1,col3[0]+40,212,'full: 3 of 3',{c:O,w:600,s:12.5});
  s+=txN(b,3,col3[1]+40,212,'untouched',{c:M,s:12})+txN(b,3,col3[2]+40,212,'untouched',{c:M,s:12});
  s+=tx(170,312,b>=3?'husky list after: [0.20, 0.28, 0.45]':'husky list before: [0.20, 0.28, 0.52]',{m:1,s:12.5,c:I2});
  return sv(s,'The image competes for a slot in the husky list of the positive cache')}},

{t:'Positive cache, part 2: use the cache to boost the scores',stage:5,
 beats:[['Now ask the cache about this image. Note the image was just stored, so it is in its own list.','cache_keys = every stored v · query = this v'],['Compare v with every stored feature (cosine, as before). The image matches itself perfectly (1.00).','s = cosine(v, stored v) for every entry'],['Turn each similarity into a weight: α · exp(−β · (1 − s)), here α = 2 and β = 5.',`weights = ${PW[0].map(n2).join(', ')} | ${PW[1].map(n2).join(', ')}`],['Add the weights of each class. Beagle’s list is empty, so it gets 0.','sums: husky '+n2(PSUM[0])+' · malamute '+n2(PSUM[1])+' · beagle 0.00'],['These sums are added to CLIP’s logits for the matching classes.','logits += [+'+n2(PSUM[0])+', +'+n2(PSUM[1])+', +0.00]']],
 what:'For the new image, TDA looks at how similar it is to the cached images of each class. Classes with many close matches get a boost added to their CLIP score.',
 how:'The weight of one cached entry is α · exp(−β · (1 − s)), where s is the cosine similarity between the new image and that entry. A close match (s near 1) gets a weight near α, a distant one almost nothing. β controls how sharply weight falls and α how loud the cache is. In the code the image is stored first and then compared, so it always matches itself with weight α. Husky has three entries, malamute one.',
 svg:b=>{const ent=[[.20,.28,.45],[.30],[]];let s=cacheCols(b,0,ent,{hl:b===0?[0,2]:null});
  CLS.forEach((c,i)=>{const x=col3[i];ent[i].forEach((e,k)=>{const y=64+k*44;
   s+=N(b,1,tx(x+92,y+22,'s='+n2(PSIM[i][k]),{a:'start',m:1,s:12,c:A,w:600}))+N(b,2,tx(x+143,y+22,'→ '+n2(PW[i][k]),{a:'start',m:1,s:12,c:O,w:600}))});
   s+=N(b,3,`<line x1="${x}" y1="214" x2="${x+160}" y2="214" style="stroke:${M}"/>`+tx(x+40,238,'Σ = '+n2(PSUM[i]),{m:1,s:15,w:600,c:O}))});
  s+=txN(b,1,col3[0]+42,204,'↑ this image (self)',{s:11,c:O,w:600});
  s+=N(b,4,bx(110,252,420,44,{f:S,c:O,t:['CLIP logits  '+LG.map(v=>v.toFixed(0)).join(', ')+'   +   cache  '+PSUM.map(n2).join(', ')],m:1,s:12.5}));
  return sv(s,'Similarities become weights that are summed per class')}},

{t:'Negative cache, part 1: store the images CLIP was unsure about',stage:6,
 beats:[['H = 0.45 is inside the window, so this image also goes into the negative cache.','0.2 < 0.45 < 0.5 → store'],['For the stored image, look at CLIP’s probability for every class and keep those above the mask threshold 0.03.',`p = [${PR.map(n2).join(', ')}] · threshold 0.03`],['That gives a 0/1 mask over the classes. Here all three are above 0.03.','mask = [1, 1, 1]'],['The image feature v and the mask are stored together, next to an older card.','neg_cache[husky] gets (v, H, mask)']],
 what:'Images CLIP was only moderately sure about are also kept, in a second cache, together with a mask over classes. They are used to push scores down rather than up.',
 how:'Only images whose entropy falls inside the window [0.2, 0.5] are stored. Each is stored with a mask built from the mask threshold: classes whose probability was above 0.03 get a 1. A later image that resembles a stored one gets a penalty on the classes marked 1. The exact sign convention is one of the points the Weaknesses box says to check against the paper. The code shown here only subtracts.',
 svg:b=>{const X=v=>40+v/.7*560;let s=`<rect x="40" y="34" width="560" height="12" rx="4" style="fill:${S2}"/><rect x="${X(.2)}" y="34" width="${X(.5)-X(.2)}" height="12" rx="3" style="fill:${O};opacity:.85"/><polygon points="${X(HR)},52 ${X(HR)-6},62 ${X(HR)+6},62" style="fill:${A}"/>`+tx(X(HR)+14,66,'H = '+n2(HR)+' inside window',{a:'start',s:12,c:A,w:600});
  s+=N(b,1,CLS.map((c,i)=>tx(60,108+i*34,c,{a:'start',s:13})+tx(160,108+i*34,n3(PR[i]),{a:'start',m:1,s:13})+tx(232,108+i*34,'> 0.03 ?',{a:'start',m:1,s:12,c:I2})).join('')+tx(160,84,'CLIP p',{a:'start',s:12,c:I2,w:600}));
  s+=N(b,2,CLS.map((c,i)=>bx(300,92+i*34,46,26,{t:'1',m:1,f:O,c:O,tc:'#fff',w:600})+ar(290,105+i*34,298,105+i*34,{c:O})).join('')+tx(323,84,'mask',{s:12,c:O,w:600}));
  s+=N(b,3,tx(500,92,'negative cache',{w:600,s:13})+bx(400,100,200,40,{f:S,c:L,t:'older card · mask [1, 1, 0]',m:1,s:11})+bx(400,150,200,40,{f:S,c:A,t:'this image · mask [1, 1, 1]',m:1,s:11,w:600})+ar(350,170,396,170,{c:A}));
  s+=pkt(b,3,'M350 170 L396 170',{label:'v, mask',dur:1.2});
  s+=tx(320,290,'the stored mask is just a list of 0 and 1, one per class',{c:I2,s:12.5});
  return sv(s,'An uncertain image is stored with a mask over classes')}},

{t:'Negative cache, part 2: subtract a small penalty',stage:6,
 beats:[['Look up the image in the negative cache. Two cards are stored.','cards: (v₁, mask [1,1,1]) · (v₂, mask [1,1,0])'],['Compare v with each card (cosine) and turn it into a weight, with α = 0.117 and β = 1.',`s = [${NSIM.map(n2).join(', ')}] → w = [${NW.map(n3).join(', ')}]`],['Each card’s weight is written into the classes that its mask marks with 1.','weight × mask, per class'],['Add the columns. This is the penalty per class.',`penalty = [${NPEN.map(n2).join(', ')}]`],['The penalty is subtracted from the logits. With α this small, the effect is a small nudge.','logits −= [' +NPEN.map(n2).join(', ')+']']],
 what:'Stored uncertain images are compared with the new one, and the classes they marked get a small penalty.',
 how:'The penalty uses the same shape as the positive cache, α · exp(−β · (1 − s)), but with its own α (0.117) and β (1.0) and the 0/1 masks as values. It is subtracted from the logits. In this example both masks mark husky and malamute, so they lose the same amount and the ranking between them does not change. The negative cache matters when a stored image’s mask differs by class.',
 svg:b=>{const cx=[150,206,262];let s=tx(80,56,'cards',{s:12,c:I2,w:600})+CLS.map((c,j)=>tx(cx[j]+23,56,c.slice(0,4),{s:11.5,c:I2,w:600})).join('');
  [0,1].forEach(i=>{const y=68+i*50;
   s+=bx(14,y,106,36,{t:i?'older card':'this image',s:12,f:S,c:i?L:A,w:i?400:600});
   NMASK[i].forEach((m,j)=>{s+=bx(cx[j],y,46,36,{t:b>=2?n2(NW[i]*m):String(m),m:1,s:12.5,f:m?(b>=2?S:O):S2,c:m?O:L,tc:m?(b>=2?O:'#fff'):M,w:m?600:400})});
   s+=N(b,1,tx(340,y+22,'s = '+n2(NSIM[i]),{a:'start',m:1,s:12.5,c:A,w:600})+tx(430,y+22,'→ w = '+n3(NW[i]),{a:'start',m:1,s:12.5,c:O,w:600}))});
  s+=N(b,3,`<line x1="150" y1="176" x2="308" y2="176" style="stroke:${M}"/>`+tx(80,204,'penalty',{s:12.5,w:600,c:O})+NPEN.map((v,j)=>bx(cx[j],184,46,36,{t:n2(v),m:1,s:13,w:600,c:O,tc:O,f:S})).join(''));
  s+=N(b,4,bx(110,252,420,44,{f:S,c:O,m:1,s:12.5,t:['CLIP logits '+LG.map(v=>v.toFixed(0)).join(', ')+'  −  penalty '+NPEN.map(n2).join(', ')]}));
  s+=ring(b,0,10,62,114,92);
  return sv(s,'Two stored cards produce a penalty per class')}},

{t:'Putting it together: the final prediction',stage:7,
 beats:[['CLIP’s own logits for this image.',`CLIP = [${LG.map(v=>v.toFixed(1)).join(', ')}]`],['Add the positive-cache boost.',`+ pos = [${PSUM.map(n2).join(', ')}]`],['Subtract the negative-cache penalty.',`− neg = [${NPEN.map(n2).join(', ')}]`],['The sum is the final logit. Softmax gives the final probabilities.',`final = [${FIN.map(v=>v.toFixed(1)).join(', ')}] → p = [${FPR.map(n2).join(', ')}]`],['The class with the highest final score is the answer. The caches keep what they learned, and the next image arrives.','answer: husky · caches carried to image 2']],
 what:'The final score for each class is CLIP’s score, plus the positive-cache boost, minus the negative-cache penalty. The class with the highest final score is the answer.',
 how:'Orange marks everything TDA added. Nothing is trained and CLIP is unchanged, so the cost per image is one CLIP pass plus a few cache look-ups. That is why the paper reports about 16 minutes on ImageNet against more than 12 hours for gradient-based test-time tuning. The cache then carries its state to the next image, so the same image would be answered with more evidence later.',
 svg:b=>{const cx=[130,214,298,382];let s='';
  [['CLIP',A],['+ positive',O],['− negative',O],['= final',I]].forEach((h,k)=>{s+=N(b,k===3?3:k,tx(cx[k]+30,48,h[0],{s:12.5,w:600,c:h[1]}))});
  CLS.forEach((c,i)=>{const y=62+i*60;
   s+=tx(14,y+28,c,{a:'start',w:600,s:13.5});
   s+=bxN(b,0,cx[0],y,60,40,{t:LG[i].toFixed(1),m:1,s:13,c:A,f:S})+bxN(b,1,cx[1],y,60,40,{t:'+'+n2(PSUM[i]),m:1,s:13,c:O,f:S,tc:O})+bxN(b,2,cx[2],y,60,40,{t:'−'+n2(NPEN[i]),m:1,s:13,c:O,f:S,tc:O})+bxN(b,3,cx[3],y,60,40,{t:FIN[i].toFixed(1),m:1,s:13.5,w:600,c:i===0&&b>=4?A:L,f:S2});
   s+=N(b,3,hb(470,y+6,[''],[FPR[i]],{w:100,rh:30,hl:i===0?0:null,fmt:v=>(v*100).toFixed(0)+'%'}))});
  s+=N(b,4,bx(110,256,300,40,{t:'answer: husky',c:A,w:600,s:15,f:S})+`<path d="M410 276 C470 276 560 276 560 236" style="fill:none;stroke:${M};stroke-width:1.8;stroke-dasharray:4 3"/>`+tx(520,302,'caches kept → next image',{s:12,c:I2}));
  return sv(s,'CLIP logits plus positive boost minus negative penalty give the final answer')}},

{t:'Over the stream: the caches fill and the correction gets stronger',stage:7,
 beats:[['Image 1: the caches are empty, so the answer is plain zero-shot CLIP.','images seen: 1 · husky 1/3'],['After about 10 images each class has a few confident examples.','images seen: ~10 · husky 2/3, malamute 1/3'],['After about 50 images the common classes are full. New images now have close matches to vote with.','images seen: ~50 · husky 3/3, malamute 3/3, beagle 1/3'],['From now on a new image only enters if it is more confident than the worst stored one. The cache keeps improving, with no training.','images seen: 100+ · all lists full, entries sorted by entropy']],
 what:'The caches start empty and fill as photos pass. Early photos are answered nearly as plain CLIP, and later ones get more help.',
 how:'This slide is a schematic, not a measurement: the counts are made up to show the idea. It also shows the main weakness. Anything wrong that enters the cache early can stay in it, because eviction only looks at entropy and not at age or truth. That is the gap the project could target.',
 svg:b=>{const fills=[[1,0,0],[2,1,0],[3,3,1],[3,3,3]][b];let s='';
  CLS.forEach((c,i)=>{const x=col3[i];s+=tx(x+40,54,c,{w:600,s:13});for(let k=0;k<3;k++){const on=k<fills[i];s+=bx(x,64+k*44,84,34,{f:on?S:S2,c:on?(b===3&&k===2?O:A):L,d:!on,t:on?'stored':'empty',s:12,tc:on?I:M})}});
  s+=`<rect x="40" y="226" width="560" height="10" rx="5" style="fill:${S2}"/><rect x="40" y="226" width="${[40,160,330,560][b]}" height="10" rx="5" style="fill:${A}"/>`+tx(40,258,'little cache evidence',{a:'start',s:12,c:I2})+tx(600,258,'strong cache evidence',{a:'end',s:12,c:I2});
  s+=tx(320,296,'schematic: counts are illustrative',{s:12,c:M});
  return sv(s,'Cache fill levels over the stream (schematic)')}}
];

/* ===================== ClearCLIP: one running example ===================== */
const WORDS=['sky','car','road','person'];
const WV=[[.2,.8,.3,.5,.9,.1],[.9,.2,.7,.4,.1,.6],[.5,.5,.9,.2,.3,.8],[.3,.9,.2,.9,.5,.4]];
/* photo grid for ClearCLIP: 10 x 6 patches using DK.GT classes */
const GRID=DK.GT;
const patchTok=(x,y,c,o={})=>`<rect x="${x}" y="${y}" width="${o.w||16}" height="${o.h||26}" rx="3" style="fill:${c};opacity:${o.op||.9}"/>`;
const tokRow=(x,y,n,b,at,o={})=>{let s=`<rect x="${x}" y="${y}" width="16" height="28" rx="3" style="fill:${O}"/>`+tx(x+8,y+46,'CLS',{s:9.5,c:O,w:600});
  for(let i=0;i<n;i++){const cl=GRID[Math.floor(i/5)%6][(i*2)%10];s+=`<rect x="${x+20+i*19}" y="${y}" width="16" height="28" rx="3" style="fill:${cl==='c'?A:cl==='s'?M:cl==='r'?I2:O};opacity:${o.dim?.35:.8}"/>`}return s};
/* last-block diagram. cfg: res, ffn, qq: bool ; hi: index of highlighted stage 0..6 ; b beat for animation */
const blockDia=(b,cfg,hi,o={})=>{let s='';
  s+=bx(14,150,78,50,{t:['patch','tokens'],f:S,s:12,c:hi===0?O:L});
  s+=bx(118,150,150,50,{t:cfg.qq?['attention','q · q']:['attention','q · k'],c:cfg.qq?O:(hi===1?O:L),w:cfg.qq?600:400,s:12.5});
  s+=bx(318,150,86,50,{t:'FFN',s:13,op:cfg.ffn?1:.3,d:!cfg.ffn,c:cfg.ffn&&hi===3?O:L});
  s+=bx(466,150,126,50,{t:['output','patch vectors'],f:S,s:12,c:hi===5?O:L});
  s+=ar(92,175,116,175)+ar(268,175,292,175)+ar(404,175,438,175,{c:cfg.ffn?M:L,d:!cfg.ffn});
  const pl=(cx,on)=>`<circle cx="${cx}" cy="175" r="12" style="fill:${S};stroke:${on?M:L};stroke-width:1.5" opacity="${on?1:.3}"/><line x1="${cx-5}" y1="175" x2="${cx+5}" y2="175" style="stroke:${on?I:M};stroke-width:1.6" opacity="${on?1:.3}"/><line x1="${cx}" y1="170" x2="${cx}" y2="180" style="stroke:${on?I:M};stroke-width:1.6" opacity="${on?1:.3}"/>`;
  s+=pl(296,cfg.res)+pl(448,cfg.res&&true);
  s+=cfg.res?`<path d="M102 150 L102 112 L296 112 L296 163" style="fill:none;stroke:${M};stroke-width:1.8"/><path d="M296 187 L296 244 L448 244 L448 187" style="fill:none;stroke:${M};stroke-width:1.8"/>`+tx(200,104,'skip path 1 (residual)',{s:11.5,c:I2})+tx(372,262,'skip path 2 (residual)',{s:11.5,c:I2}):
   `<path d="M102 150 L102 112 L296 112 L296 163" style="fill:none;stroke:${L};stroke-width:1.5;stroke-dasharray:4 4"/><path d="M296 187 L296 244 L448 244 L448 187" style="fill:none;stroke:${L};stroke-width:1.5;stroke-dasharray:4 4"/>`+tx(200,104,'skip path 1: removed',{s:11.5,c:O,w:600})+tx(372,262,'skip path 2: removed',{s:11.5,c:O,w:600});
  return s};

DECKS.clearclip=[
{t:'The goal: a label for every pixel, with words typed at test time',stage:0,
 beats:[['The input is one photo.','input: image H × W × 3'],['And a list of words, typed at test time. The model never saw segmentation labels for them.','input: classes = [sky, car, road, person]'],['The output is a label for every region of the photo, drawn from the list.','output: label map, one word per patch → per pixel'],['Nothing is trained. ClearCLIP only changes how CLIP’s last layer is computed.','trained parameters: 0']],
 what:'Given a photo and a list of words, such as sky, car, road and person, colour every region of the photo with the word that fits. This is open-vocabulary segmentation.',
 how:'“Open vocabulary” means the words are typed at test time and the model was never trained on segmentation labels. ClearCLIP gets this out of CLIP, a model trained only to match whole photos to captions. The next steps follow one street photo through the whole pipeline.',
 svg:b=>{let s=photo(16,86,150,112)+tx(91,216,'street photo',{s:12.5,c:I2});
  s+=N(b,1,bx(222,92,140,100,{f:S,t:['words:','sky','car','road','person'],s:12.5,m:1}))+edge(b,1,168,142,220,142);
  s+=N(b,2,gmap(422,86,20,0,1)+edge(b,2,364,142,418,142)+tx(522,226,'label for each patch',{s:12,c:I2})+legendH(190,262));
  s+=pkt(b,2,'M168 142 L420 142',{label:'photo + words',dur:1.8});
  s+=N(b,3,tx(320,306,'no segmentation training: CLIP’s last layer is computed differently',{s:12.5,c:O,w:600}));
  return sv(s,'A street photo and a word list become a label map')}},

{t:'The word side: CLIP’s text encoder turns each word into numbers',stage:0,
 beats:[['Each word is wrapped in a sentence.','"a photo of a sky." · "a photo of a car." …'],['The sentences go through CLIP’s text encoder.','text encoder (frozen, same as in TDA)'],['One vector per word comes out and is stored. This is done once.','word vectors t_sky … t_person, shape 4 × 512 (ViT-B/16)']],
 what:'Each word is turned into a vector by CLIP’s text encoder. This happens once, before the photo is looked at.',
 how:'This is the same text encoder as in TDA. The word vectors will later be compared with a vector for every patch. The vectors live in the same space as the image vectors CLIP learns, which is why a patch vector can be matched with a word at all.',
 svg:b=>{let s=bx(262,40,94,236,{t:['Text','encoder'],c:O,w:600,f:S2});
  WORDS.forEach((w,i)=>{const y=52+i*58;s+=bx(14,y,206,40,{t:'a photo of a '+w+'.',m:1,s:11.5})+edge(b,1,222,y+20,260,y+20)+pkt(b,1,`M222 ${y+20} L358 ${y+20}`,{c:O,begin:i*.3,dur:1.2})+N(b,2,edge(b,2,358,y+20,394,y+20,O)+vec(400,y+8,WV[i],{c:O})+tx(400+VW(6)+10,y+25,'t_'+w,{a:'start',m:1,s:12,c:I2}))});
  s+=N(b,2,tx(480,300,'stored for the whole run',{s:12.5,c:I2}));
  return sv(s,'Words become vectors via the text encoder')}},

{t:'The photo is cut into patches and each patch becomes a token',stage:1,
 beats:[['The photo is cut into a grid of small squares called patches (16 × 16 pixels for ViT-B/16).','448 × 448 crop → 28 × 28 = 784 patches (drawn here as 10 × 6)'],['One patch is pulled out and flattened into a list of 768 raw pixel numbers (16 × 16 × 3).','patch → 768 numbers'],['A linear layer turns each patch into a token of width 768. Position information is added so the model knows where it sat.','token = linear(patch) + position embedding'],['A special CLS token is put at the front. All tokens go to the transformer as one sequence.','sequence = [CLS, p₁ … p₇₈₄] , 785 × 768']],
 what:'The photo is cut into a grid of patches. Each patch is turned into a vector called a token, and all tokens enter the transformer together.',
 how:'In ViT-B/16 a patch is 16 × 16 pixels. A convolution with stride 16 does the cutting and the linear mapping in one go. A position vector is added to every token, because attention by itself ignores where tokens are. The CLS token is a summary slot that normal CLIP reads for its one-answer-per-photo output. ClearCLIP ignores it and uses the patch tokens instead.',
 svg:b=>{let s=gmap(24,36,36,0,1);
  if(b>=0)for(let i=0;i<=10;i++)s+=`<line x1="${24+i*36}" y1="36" x2="${24+i*36}" y2="252" style="stroke:var(--surface);stroke-width:1.5" opacity="${b>=0?.9:0}"/>`;
  for(let j=0;j<=6;j++)s+=`<line x1="24" y1="${36+j*36}" x2="384" y2="${36+j*36}" style="stroke:var(--surface);stroke-width:1.5"/>`;
  s+=ring(b,1,24+4*36,36+3*36,36,36);
  s+=N(b,1,ar(384,148,430,104,{c:A})+`<rect x="436" y="40" width="62" height="62" rx="4" style="fill:${A};opacity:.85"/>`+tx(467,118,'one patch',{s:11.5,c:I2})+ar(500,70,520,70,{c:A})+vec(524,58,[.3,.9,.5,.7,.2,.8],{c:A,w:10,h:24})+tx(570,100,'768 numbers',{s:11,c:I2}));
  s+=pkt(b,1,'M384 148 L466 72',{dur:1.2,r:6});
  s+=N(b,2,ar(570,106,570,150,{c:O})+tx(570,168,'linear layer',{s:11.5,c:O,w:600})+vec(524,180,[.5,.4,.9,.2,.7,.6],{c:O,w:10,h:24})+tx(570,222,'+ position',{s:11.5,c:O,w:600}));
  s+=N(b,3,tokRow(40,274,13,b,3)+tx(330,292,'… 785 tokens',{s:11.5,c:I2,a:'start'}));
  return sv(s,'The photo is cut into patches that become tokens')}},

{t:'Blocks 1 to 11 run exactly as in normal CLIP',stage:2,
 beats:[['The token sequence enters the stack of 12 transformer blocks.','tokens: 785 × 768'],['Blocks 1 to 11: in each, tokens exchange information (attention) and are refined (FFN). Nothing here is changed.','blocks 1 … 11: unchanged'],['Only block 12, the last one, is modified by ClearCLIP.','last_n_layers = 1']],
 what:'The tokens pass through eleven ordinary transformer blocks. ClearCLIP leaves them alone and only changes the twelfth.',
 how:'Each block mixes information between patches with attention and then refines every patch with a feed-forward network (FFN). By the end of block 11 each token already holds a mixture of its own content and context. ClearCLIP’s claim is that the last block is where the harm happens for dense tasks, so it is the only one rewritten. The code exposes how many blocks to change (last_n_layers), which defaults to 1.',
 svg:b=>{let s=tokRow(14,60,6,b,0)+edge(b,0,150,74,176,74);
  for(let i=0;i<12;i++){const x=180+(i%6)*72,y=i<6?40:126,last=i===11;
   s+=bx(x,y,62,64,{t:['block',String(i+1)],s:12,c:last&&b>=2?O:(b>=1&&!last?A:L),w:last&&b>=2?600:400,op:b===0?.55:1,f:last&&b>=2?S:S2})}
  s+=pkt(b,1,'M176 72 L606 72 L606 110 L172 110 L172 158 L572 158',{dur:3.4,label:'tokens'});
  s+=ring(b,2,534,120,74,76);
  s+=txN(b,1,300,222,'blocks 1 to 11: unchanged, same as CLIP',{s:12.5,c:A,w:600})+txN(b,2,571,214,'modified',{s:12.5,c:O,w:600});
  s+=bxN(b,2,150,252,340,46,{f:S,c:O,t:['ClearCLIP edits only block 12','so the cost is the same as one CLIP pass'],s:12});
  return sv(s,'A stack of twelve transformer blocks; only the last is changed')}},

{t:'Inside the last block of normal CLIP',stage:3,
 beats:[['Patch tokens enter the block.','input: X, 785 × 768'],['Attention step: every token compares its query with all keys to decide whom to listen to, then mixes their values.','attn = softmax(q · kᵀ) · v → out_proj'],['Skip path 1 (residual) adds the block’s input back to the attention output.','X₁ = X + attn(X)'],['The FFN refines each token on its own.','F = FFN(X₁), a small network per token'],['Skip path 2 adds X₁ back again. This is the block’s output, and CLIP reads it for its one answer per photo.','X₂ = X₁ + F']],
 what:'The last block takes the patch vectors, lets patches exchange information (attention), then refines each patch (the FFN). Two skip paths add each stage’s input back to its output.',
 how:'The skip path is called a residual connection. It keeps the original information flowing. The FFN (feed-forward network) is a small network applied to each patch on its own. Both help CLIP describe the whole image, which is what it was trained to do. The residual also carries a whole-image summary into every patch, which is what hurts per-patch labelling.',
 svg:b=>{let s=tx(320,34,'one transformer block, as in normal CLIP',{w:600,s:14})+blockDia(b,{res:true,ffn:true,qq:false},[0,1,1,3,5][b]);
  s+=ring(b,0,10,146,86,58)+ring(b,1,114,146,158,58)+ring(b,3,314,146,94,58)+ring(b,4,462,146,134,58);
  s+=pkt(b,1,'M92 175 L194 175',{label:'q, k, v',dur:1.3});
  s+=pkt(b,2,'M102 150 L102 112 L296 112 L296 163',{label:'X',dur:1.7,c:O});
  s+=pkt(b,3,'M326 175 L360 175',{label:'tokens',dur:1.1});
  s+=pkt(b,4,'M296 187 L296 244 L448 244 L448 187',{label:'X₁',dur:1.7,c:O});
  return sv(s,'A transformer block with attention, FFN and two residual paths')}},

{t:'The symptom: plain CLIP’s patch vectors give a noisy label map',stage:4,
 beats:[['Take the output patch vectors of normal CLIP’s last block, one per patch.','vectors: 784 × 512 (after projection)'],['Compare each patch vector with the word vectors.','cosine(patch, word) for 4 words'],['Each patch takes its best word. Many patches get the wrong word, so the map is speckled.','label = argmax over words'],['Measured on PASCAL VOC20 with ViT-B/16: 41.78 mIoU (the paper reports 41.8). The target map is on the right.','mIoU (CLIP) = 41.78 · measured by us']],
 what:'Using the last block’s patch vectors as they are, many patches get the wrong word. A road patch is called sky, a car patch is called person, and the map looks speckled.',
 how:'Words and patches are compared by vector similarity. Because the patch vectors carry a lot of whole-image information through the residual, the nearest word is often the same for the whole picture or changes randomly from patch to patch. The speckled map is a schematic. The 41.78 is measured on the real dataset (VOC20).',
 svg:b=>{let s=tx(170,30,'Plain CLIP patch vectors',{w:600,s:13.5});
  s+=gmap(40,44,26,0,1).replace(/opacity:[\d.]+/g,'opacity:.35');
  s+=N(b,1,ar(300,120,350,120,{c:A})+tx(325,106,'compare',{s:11.5,c:I2})+WORDS.map((w,i)=>tx(396,70+i*22,w,{m:1,s:12,c:I2,a:'start'})).join('')+tx(416,52,'with words',{s:12,c:I2,w:600}));
  s+=N(b,2,gmap(40,44,26,.4,3)+tx(170,256,'noisy map (schematic)',{s:12,c:I2}));
  s+=N(b,3,tx(500,150,'target',{w:600,s:13.5})+gmap(460,160,17,0,1)+bx(450,50,160,60,{f:S,c:O,t:['41.78 mIoU','VOC20, measured'],s:13,w:600}));
  s+=pkt(b,1,'M300 120 L370 100',{dur:1,r:5});
  return sv(s,'A speckled label map from plain CLIP next to the target')}},

{t:'ClearCLIP change 1: cut both skip paths',stage:3,
 beats:[['In normal CLIP the skip paths carry the block’s input around the attention and the FFN.','output = X + attn + FFN stuff'],['That path also carries a whole-image summary (“this is a street scene”) into every patch.','global signal rides along on the skip path'],['ClearCLIP cuts it. Now the output depends only on what attention produced.','output = attn(X)']],
 what:'The residual skip paths are removed from the last block. Only the attention output is kept.',
 how:'The authors show the residual adds noise that helps whole-image recognition but hurts spatial detail: a patch on a wheel still says “street scene”. Without it, a patch’s output comes only from the attention step, which mixes in similar patches. In their code the single switch ignore_residual removes the residual and the FFN together, so the “residual only” row of the paper’s ablation cannot be reproduced from the shipped code.',
 svg:b=>{let s=tx(320,34,'cutting the residual',{w:600,s:14})+blockDia(b,{res:b<2,ffn:true,qq:false},b===2?1:0);
  s+=pkt(b,1,'M102 150 L102 112 L296 112 L296 163',{label:'whole-image summary',dur:1.8,c:O});
  s+=N(b,2,tx(200,128,'✂',{s:22,c:O,w:600})+tx(372,226,'✂',{s:22,c:O,w:600}));
  s+=ring(b,2,114,146,158,58);
  s+=txN(b,2,320,304,'skip paths gone: the global summary can no longer drown out the patch’s own content',{s:12.5,c:O,w:600});
  return sv(s,'The residual skip paths are cut from the last block')}},

{t:'ClearCLIP change 2: drop the feed-forward layer',stage:3,
 beats:[['The FFN is a small network applied to each token on its own.','FFN: 768 → 3072 → 768 per token'],['Its output is what normal CLIP adds at the end of the block. It helps whole-image recognition and adds noise per patch.','FFN output → added to residual'],['ClearCLIP skips it entirely for the last block.','block output = attention output only']],
 what:'The FFN is deleted from the last block. The patch vectors go straight from attention to the output.',
 how:'The FFN works on each token alone, so it cannot add spatial context, only reshape each token’s content. The paper’s Table 1 average rises from 27.3 to 37.5 mIoU when both the residual and the FFN are removed. Removing the FFN is also cheaper, a small bonus.',
 svg:b=>{let s=tx(320,34,'dropping the FFN',{w:600,s:14})+blockDia(b,{res:false,ffn:b<2,qq:false},b===0?3:1);
  s+=pkt(b,0,'M268 175 L360 175',{label:'tokens',dur:1.4});
  s+=N(b,2,tx(361,142,'✂',{s:22,c:O,w:600})+ar(268,175,460,175,{c:O})+tx(364,214,'straight to output',{s:12,c:O,w:600}));
  s+=txN(b,2,320,304,'the last block now consists of attention only',{s:12.5,c:O,w:600});
  return sv(s,'The FFN is removed from the last block')}},

{t:'ClearCLIP change 3: attention from query to query',stage:3,
 beats:[['Each patch has a query q (what I look for) and a key k (what I contain).','q, k, v for every token, from one linear layer'],['Normal attention compares q with k. The weights are spread over many patches, including unrelated ones.','weights = softmax(q · kᵀ)'],['ClearCLIP compares q with q instead. Patches that look alike now get large weights for each other.','weights = softmax(q · qᵀ)'],['Each patch’s output is the weighted mix of the values of the patches it listens to: patches of one object become alike.','out = weights · v → out_proj']],
 what:'The attention weights are computed from queries against queries instead of queries against keys.',
 how:'In the table, rows are the patch that listens and columns the patch listened to. Patches 1 and 2 are car, 3 and 4 are sky. With q·k a car patch listens to the sky almost as much as to the car. With q·q the weights form two blocks: car with car, sky with sky. The code applies softmax(q·qᵀ·scale), then mixes the values and applies the output projection. SCLIP adds a second term (k·kᵀ) to this.',
 svg:b=>{const qk=[[.3,.1,.4,.2],[.2,.2,.3,.3],[.4,.1,.2,.3],[.2,.3,.2,.3]],qq=[[.5,.4,.05,.05],[.4,.5,.05,.05],[.05,.05,.6,.3],[.05,.05,.3,.6]];
  let s=N(b,0,['car','car','sky','sky'].map((n,i)=>bx(14,52+i*54,88,38,{t:'patch '+(i+1)+' ('+n+')',s:11.5,f:S})+vec(112,60+i*54,[.8,.3,.6],{c:A,w:10,h:22})+vec(158,60+i*54,[.2,.9,.5],{c:O,w:10,h:22})).join('')+tx(125,44,'q',{w:600,m:1,c:A})+tx(171,44,'k',{w:600,m:1,c:O}));
  s+=N(b,1,tx(340,36,b===1?'q · k   (normal)':'q · k   (before)',{w:600,s:12.5,c:b===1?A:M})+mat(232,52,qk,46,{lab:['1','2','3','4']}));
  s+=N(b,2,tx(540,36,'q · q   (ClearCLIP)',{w:600,s:12.5,c:O})+mat(448,52,qq,36,{lab:['1','2','3','4'],c:O}));
  s+=N(b,2,tx(540,236,'two blocks:',{s:12,c:O,w:600})+tx(540,254,'car↔car, sky↔sky',{s:12,c:I2}));
  s+=N(b,3,ar(540,264,540,282,{c:O})+tx(540,302,'each patch = mix of similar patches',{s:12,c:O,w:600}));
  s+=ring(b,2,444,48,150,150);
  return sv(s,'Query-key and query-query attention weights for four patches')}},

{t:'The output: one clean vector per patch, in the same space as the words',stage:4,
 beats:[['The block output now holds the attention result for every token.','tokens: 785 × 768'],['The CLS token is dropped. ClearCLIP keeps the patch tokens.','patch tokens: 784 × 768'],['A layer norm and the final projection map each patch into CLIP’s shared space, the same one the word vectors live in.','tokens @ proj → 784 × 512']],
 what:'The CLS token is set aside and every patch token is projected into the same space as the word vectors.',
 how:'In the code the same layer norm (ln_post) and projection (proj) that normal CLIP applies to its single photo vector are applied to every patch token. Only the CLS summary is ignored. After this step each patch has a vector that can be compared with a word vector directly.',
 svg:b=>{let s=tokRow(30,70,16,b,0);
  s+=N(b,1,`<rect x="26" y="62" width="24" height="46" rx="5" style="fill:none;stroke:${O};stroke-width:2;stroke-dasharray:4 3"/>`+tx(38,128,'drop',{s:11.5,c:O,w:600})+tx(38,142,'CLS',{s:11.5,c:O,w:600}));
  s+=N(b,2,ar(320,116,320,160,{c:A})+bx(220,162,200,40,{t:'layer norm  +  projection',c:A,w:600,s:13})+ar(320,204,320,232,{c:A})+tx(320,250,'one 512-number vector per patch',{s:12.5,c:A,w:600})+WV.map((v,i)=>vec(60+i*130,262,v.map(x=>x*.9),{c:A,w:9,h:24})).join(''));
  s+=pkt(b,2,'M320 116 L320 240',{dur:1.4,label:'patches'});
  return sv(s,'Patch tokens pass through layer norm and projection into the word space')}},

{t:'Labelling: each patch takes the closest word',stage:5,
 beats:[['Take one patch vector and compare it with the four word vectors.','cosine(patch, t_word) , four numbers'],['The word with the highest similarity wins. This patch is labelled “car”.','argmax = car'],['Do the same for every patch. The table shows the similarity of 6 patches with 4 words.','cosine table, patches × words'],['The winners are painted into the label map: the car is one block, the road is one block.','label map, one word per patch']],
 what:'Each patch vector is compared with the vector of every word. The patch takes the word with the highest similarity, which gives a clean label map.',
 how:'A temperature (logit scale, 50 in the code) sharpens the similarities before the softmax over the words. A probability threshold can turn unsure patches into background. The table is a schematic with made-up values, but the rule is the real one: argmax over words per patch.',
 svg:b=>{const sims=[[.12,.31,.18,.14],[.10,.29,.20,.13],[.26,.11,.14,.12],[.14,.12,.30,.10],[.13,.15,.31,.12],[.28,.10,.12,.11]],win=sims.map(r=>r.indexOf(Math.max(...r)));
  let s=WORDS.map((w,j)=>tx(150+j*58,48,w,{s:11.5,c:I2,w:600})).join('');
  s+=N(b,0,bx(14,60,86,34,{t:'patch 1',f:S,s:12,c:A,w:600})+WORDS.map((w,j)=>bx(122+j*58,60,52,34,{t:n2(sims[0][j]).replace(/^0/,'.'),m:1,s:12.5,f:(b>=1&&j===win[0])?A:S,tc:(b>=1&&j===win[0])?'#fff':I,c:(b>=1&&j===win[0])?A:L,w:(b>=1&&j===win[0])?600:400})).join('')+ar(100,77,120,77));
  s+=pkt(b,0,'M100 77 L148 77',{dur:1,r:5});
  s+=N(b,2,sims.slice(1).map((r,i)=>{const y=60+(i+1)*40;return bx(14,y,86,34,{t:'patch '+(i+2),f:S,s:12})+r.map((v,j)=>bx(122+j*58,y,52,34,{t:n2(v).replace(/^0/,'.'),m:1,s:12.5,f:j===win[i+1]?A:S,tc:j===win[i+1]?'#fff':I,c:j===win[i+1]?A:L})).join('')}).join(''));
  s+=N(b,3,ar(362,170,420,170,{c:A})+gmap(430,100,18,0,1).replace(/<rect/g,'<rect rx="2"')+legendH(380,246).replace(/x="(\d+)"/g,(m,x)=>m));
  return sv(s,'Cosine similarity of patches with words and the winning word per patch')}},

{t:'Large photos: slide a window, stitch, and score',stage:5,
 beats:[['A large photo does not fit the 448 px input. It is read through a window that slides across it.','window 448 px, stride 224 px'],['The first window is labelled as above.','window 1 → label map 1'],['The second window overlaps it by half. It is labelled separately.','window 2 → label map 2'],['Where windows overlap, the scores are averaged. Then the map is scaled up to the photo’s pixels.','overlap: mean of logits · upsample to H × W'],['Result on PASCAL VOC20, ViT-B/16, our run on the RTX 3060: plain CLIP 41.78 mIoU, ClearCLIP 80.92 (paper: 41.8 and 80.9).','VOC20 mIoU: CLIP 41.78 → ClearCLIP 80.92 · about 105 s per variant']],
 what:'Large photos are processed in overlapping windows, labelled one by one and stitched. The final map is scaled to pixels and compared with the true labels.',
 how:'The crop and stride (448 and 224 in the base config) decide how much windows overlap. More overlap is smoother and slower, so it is a hyperparameter you can sweep. mIoU is the average over classes of intersection over union between the predicted and true regions. The last two numbers are measured, not schematic.',
 svg:b=>{let s=`<rect x="24" y="58" width="592" height="140" rx="8" style="fill:${S};stroke:${L}"/>`+tx(320,48,'a large photo',{s:12,c:I2});
  s+=N(b,0,`<rect x="30" y="64" width="270" height="128" rx="6" style="fill:${A};opacity:.12;stroke:${A};stroke-width:2.2"/>`+tx(165,212,'window 1',{s:12,c:A,w:600}));
  s+=N(b,2,`<rect x="170" y="70" width="270" height="116" rx="6" style="fill:${O};opacity:.12;stroke:${O};stroke-width:2.2;stroke-dasharray:6 4"/>`+tx(305,230,'window 2',{s:12,c:O,w:600}));
  s+=N(b,3,`<rect x="170" y="64" width="130" height="128" style="fill:${A};opacity:.28"/>`+tx(235,246,'overlap: averaged',{s:12,c:I2,w:600}));
  s+=pkt(b,1,'M165 130 L520 262',{dur:1.4,label:'labels'});
  s+=N(b,3,gmap(470,218,15,0,1)+tx(545,310,'stitched map',{s:12,c:I2}));
  s+=N(b,4,bx(150,262,340,52,{f:S,c:O,t:['CLIP 41.78  →  ClearCLIP 80.92 mIoU','VOC20, ViT-B/16, measured'],s:13,w:600}));
  return sv(s,'Overlapping windows are labelled, averaged and stitched')}}
];
}
