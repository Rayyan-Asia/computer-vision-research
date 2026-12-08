import re,json,clean,build
SP=build.SP
def expand(items,EQ,FN):
    out=[]
    for it in items:
        if 'p' not in it: out.append(it);continue
        parts=re.split(r'(§[A-Z]+\d*§)',it['p']);
        for part in parts:
            m=re.fullmatch(r'§([A-Z]+)(\d*)§',part)
            if m:
                k=m.group(1)+m.group(2)
                if m.group(1)=='EQ': out.append(EQ[k])
                else: out.append({'fn':FN[k]})
            elif part.strip(): out.append({'p':part.strip()})
    return out
def fixchars(t):
    t=t.replace('f˜','f̃').replace('x̃','x̃').replace('ˆl','l̂').replace('lˆ','l̂')
    t=t.replace('keyvalue','key-value').replace('state-ofthe-art','state-of-the-art').replace('state-ofthe-art','state-of-the-art').replace('ρpercentile','ρ-percentile')
    return t
# ================= TDA
TH=["Abstract","1. Introduction","2. Related Work","3. Method","3.1. Preliminaries","3.2. Training-free Dynamic Adapter","3.3. Relationship with TPT and Tip-Adapter","4. Experiments","4.1. Experimental Setup","4.2. Comparisons with State-of-the-art","4.3. Ablation Studies","5. Conclusion"]
t=build.split_heads(build.items,TH)
SUB=[("high-entropy predictions as: n where H","high-entropy predictions as: §EQ1§ where H"),
("calculated as follows: Pcache (ftest ) = A(ftest FTtrain )Ltrain , where A(z)","calculated as follows: §EQ2§ where A(z)"),
("PTA (ftest ) = Pcache (ftest ) + ftest WcT .","P_TA(f_test) = P_cache(f_test) + f_test · W_cᵀ."),
("Et processes class 1 The shot capacity refers to the maximum number of pairs per class. names with","Et processes class names with"),
("limiting shot capacity1 in","limiting shot capacity¹ in"),
("for match- ing information.","for matching information."),
("obtained as: Ppos (ftest ) = A(ftest QT p )L̂p , where A is","obtained as: §EQ3§ where A is"),
("class probabilities as: L̂n = −1[pl < P (Qn )], where higher","class probabilities as: §EQ4§ where higher"),
("between τl and τh : γ(ftest ) : τl < H(ftest WcT ) < τh .","between τl and τh : §EQ5§"),
("obtained as: Pneg (ftest ) = −A(ftest QT n )L̂n , where A is","obtained as: §EQ6§ where A is"),
("as follows: PTDA (ftest ) = ftest WcT + Ppos (ftest ) + Pneg (ftest ). (7)","as follows: §EQ7§"),
("is a one-hot encoded vector of a categorical distribution","is a one-hot encoded vector of a categorical distribution")]
EQ={'EQ1':{'eq':'P_TPT(f̃_test) = (1 / ρn) · Σ_{i=1..n} 1[ H(f̃_i · p_cᵀ) ≤ τ ] · f̃_i · p_cᵀ','n':'(1)','say':'average the predictions of only those augmented views whose entropy is low enough'},
'EQ2':{'eq':'P_cache(f_test) = A( f_test · F_trainᵀ ) · L_train','n':'(2)','say':'compare the test photo with stored photos, then read off their labels, weighted by similarity'},
'EQ3':{'eq':'P_pos(f_test) = A( f_test · Q_pᵀ ) · L̂_p','n':'(3)','say':'the positive-cache boost for each class'},
'EQ4':{'eq':'L̂_n = −1[ p_l < P(Q_n) ]','n':'(4)','say':'mark with −1 every class whose probability was above the threshold p_l'},
'EQ5':{'eq':'γ(f_test) :  τ_l < H( f_test · W_cᵀ ) < τ_h','n':'(5)','say':'only store in the negative cache if the entropy lies inside the window'},
'EQ6':{'eq':'P_neg(f_test) = −A( f_test · Q_nᵀ ) · L̂_n','n':'(6)','say':'the negative-cache penalty for each class'},
'EQ7':{'eq':'P_TDA(f_test) = f_test · W_cᵀ + P_pos(f_test) + P_neg(f_test)','n':'(7)','say':'CLIP score + positive boost + negative penalty = TDA’s final score'}}
for i,it in enumerate(t):
    if 'p' in it or 'cap' in it:
        k='p' if 'p' in it else 'cap'
        s=it[k]
        for a,b in SUB: s=s.replace(a,b)
        s=s.replace('Abstract ','')
        it[k]=fixchars(s)
FN={'FN1':'¹ The shot capacity refers to the maximum number of pairs per class.'}
# insert footnote after "capacity¹" paragraph: place after the first eq3 chunk is complicated; append FN token at end of the paragraph chunk containing it
for it in t:
    if 'p' in it and 'capacity¹' in it['p']:
        it['p']=it['p'].replace('Et processes class names with','Et processes class names with')
        it['p']=it['p'].replace('obtained as: §EQ3§','obtained as: §EQ3§')
        it['p']=it['p'].replace('limiting shot capacity¹ in','limiting shot capacity¹ in')
tda=expand(t,EQ,FN)
# footnote appended right after the paragraph that cites it
o=[]
for it in tda:
    o.append(it)
    if 'p' in it and 'capacity¹' in it['p']: o.append({'fn':FN['FN1']})
tda=[x for x in o]
# ================= ClearCLIP
ps=clean.clean(SP+'cc_raw.txt',"ClearCLIP: Decomposing","References")
fn3=ps[39]; ps[39]='';ps[26]='CCHEAD33'
HEAD={'Introduction':'1 Introduction','Related Work':'2 Related Work','Methodology':'3 Methodology','Preliminary on CLIP':'3.1 Preliminary on CLIP','Motivation':'3.2 Motivation','CCHEAD33':'3.3 ClearCLIP','Experiments':'4 Experiments','Experimental Setups':'4.1 Experimental Setups','Analysis and Discussion':'4.2 Analysis and Discussion','Comparison to State-of-the-art':'4.3 Comparison to State-of-the-art','Conclusion':'5 Conclusion'}
ps=[re.sub(r'\s+3\.3$|\s+4\.2$|\s+4\.3$|\s+3\.1$|\s+3\.2$|\s+4\.1$','',p) for p in ps]
cc=build.assemble(ps[2:],HEAD,{'ClearCLIP','Corresponding author.'})
# first item is abstract paragraph
CH=[('Abstract. ','')]
for it in cc:
    for k in ('p','cap'):
        if k in it:
            s=it[k]
            s=s.replace('Abstract. ','')
            s=s.replace('dense prediction ⋆','dense prediction.')
            s=s.replace('Fig. ','Fig. ')
            cut=s.find('For brevity, we omit the layer number')
            if cut>=0:
                s=s[:cut]+("For brevity, we omit the layer number and format a residual attention block as follows: §EQ1§ §EQ2§ §EQ3§ where LN denotes layer normalization, Proj represents a projection layer, and FFN stands for a feed-forward network. X_res and X_attn denote the residual connection and the attention output. Additionally, Attn_qk = softmax(q kᵀ / √d_k) represents the q-k attention, where d_k is the dimension of k. "
                "Contrastive pre-training. CLIP employs a transformer-based visual encoder V and text encoder T to produce visual representations X_cls^visual and text representations X^text for each image-text pair. The pre-training of CLIP is grounded in the contrastive loss. Given a batch of image-text pairs, CLIP is trained to maximize the cosine similarity between the visual representations X_cls^visual and their corresponding text representations X^text, while simultaneously minimizing the similarity of these representations from different pairs. "
                "Open-vocabulary dense inference. To adapt CLIP for open-vocabulary semantic segmentation, a baseline approach is to perform dense patch-level classification. Given an image, the image encoder V is used to extract its visual representations X^visual = [x_cls^visual, X_dense^visual]ᵀ, where X_dense^visual ∈ R^(hw×d) denotes the local patch representations in the d-dimensional latent space. For the textual features, object labels with C classes are firstly integrated into a prompt template “a photo of a {label}.” to obtain the text descriptions. These descriptions are then fed into CLIP’s text encoder to generate the text representations for all C classes X^text ∈ R^(C×d). The final segmentation map M ∈ R^(hw×1) is computed as follows: §EQ4§")
            s=s.replace("we introduce a scaling factor α3 , Xsum = Xres + αXattn , which controls the relative influence of Xattn over Xres .","we introduce a scaling factor α (footnote 3), X_sum = X_res + α·X_attn , which controls the relative influence of X_attn over X_res .")
            s=re.sub(r'Specifically, we propose to use the attention output of the last self-attention layer4 X\^\{.*$','Specifically, we propose to use the attention output of the last self-attention layer (footnote 4) §EQ7§',s,flags=re.S)
            s=s.replace("H(X^L) = ","H(X^L) = ")
            it[k]=fixchars(s)
# the entropy equation (5) sits inside a longer paragraph: find garble
for it in cc:
    if 'p' in it and 'normalized entropies' in it['p']:
        s=it['p']
        m=re.search(r'which is calculated by\s+H\(X\^L\).*?\(5\)',s,re.S)
        assert m, s[s.find('normalized entropies'):][:600]
        it['p']=s[:m.start()]+'which is calculated by §EQ5§'+s[m.end():]
EQ2={'EQ1':{'eq':'q = Proj_q(LN(X)),   k = Proj_k(LN(X)),   v = Proj_v(LN(X))','n':'(1)','say':'each token makes a query, a key and a value from a normalised copy of itself'},
'EQ2':{'eq':'X_sum = X_res + X_attn = X + Proj( Attn_qk · v )','n':'(2)','say':'the block output so far = the original tokens (residual) + the attention result'},
'EQ3':{'eq':'X = X_sum + FFN( LN( X_sum ) )','n':'(3)','say':'then the feed-forward network adds its own contribution, again on top of what came in'},
'EQ4':{'eq':'M = argmax_c  cos( X_dense^visual , X^text )','n':'(4)','say':'for each patch, pick the class whose text vector points most nearly the same way'},
'EQ5':{'eq':'H(X^L) = −( 1 / log(h·w·d) ) · Σ_{i,j} p(X^L_ij) · log p(X^L_ij) ,   p(X^L_ij) = exp(X^L_ij) / Σ_{m,n} exp(X^L_mn)','n':'(5)','say':'normalised entropy of a feature map: near 1 means the values are spread evenly, near 0 means a few values dominate'},
'EQ7':{'eq':'X^visual = X_attn = Proj( Attn_(·)(·) · v )','n':'','say':'ClearCLIP: use only the attention output, with any query/key pairing (q-q by default)'}}
FN2={}
cc=expand(cc,EQ2,FN2)
# footnotes
cc.append({'fn':'Footnote 3 (from the paper): '+fn3})
cc.append({'fn':'Footnote 4 (from the paper): The final projection layer is omitted here for brevity.'})
json.dump({'tda':tda,'cc':cc},open(SP+'papertxt.json','w'),ensure_ascii=False,indent=0)
for name,L in (('tda',tda),('cc',cc)):
    print('=====',name,len(L),sum(len(x.get('p',''))for x in L))
    for i,x in enumerate(L):
        k=list(x)[0];print(i,k,(x[k] if k!='p' else x[k][:60]+' … '+x[k][-45:])[:130])

# ---- final normalisation
def norm(s):
    for a,b in [('Xsum','X_sum'),('Xres','X_res'),('Xattn','X_attn'),('X L','X^L'),('CLIPB/16','CLIP-B/16'),('Attnqk','Attn_qk'),('Attnqq','Attn_qq'),('Attnkk','Attn_kk'),('Attnvv','Attn_vv'),('https: //','https://'),('Xcls','X_cls'),('testtime','test-time'),('trainingfree','training-free'),('visionlanguage','vision-language'),('stateof-the-art','state-of-the-art'),('imagetext','image-text'),('highnorm','high-norm'),('openvocabulary','open-vocabulary'),('selfself','self-self'),('selfsupervised','self-supervised'),('con- trastive','contrastive'),('Follow- ing','Following'),(' * Equal Contribution. † Corresponding Author.',''),('ground-truth labels yN','ground-truth labels y_N')]:
        s=s.replace(a,b)
    return s
for L in (tda,cc):
    for it in L:
        for k in ('p','cap','fn'):
            if k in it: it[k]=norm(it[k])
json.dump({'tda':tda,'cc':cc},open(SP+'papertxt.json','w'),ensure_ascii=False)
if not cc[0].get('h'): cc.insert(0,{'h':'Abstract'})
json.dump({'tda':tda,'cc':cc},open(SP+'papertxt.json','w'),ensure_ascii=False)
