# Adds the paper's figures and tables (cropped from papers/MVFA-AD (CVPR 2024).pdf into mvfa_figs/*.png) to the MVFA reader data.
# Items with an image get 'img' (data URI), 'alt' and 'tbl' (True: caption above the image, False: image above the caption).
import json,base64,os,re,sys
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
d=json.load(open(HERE+'papertxt.json'))
mv=[x for x in d['mv'] if 'img' not in x and not x.get('appx')]   # idempotent: rebuild from the text-only items
def uri(n): return 'data:image/png;base64,'+base64.b64encode(open(HERE+'mvfa_figs/'+n+'.png','rb').read()).decode()
ALT={'fig1':'Figure 1: overview of adapting a natural-image vision-language model to medical anomaly detection','fig2':'Figure 2: architecture of the multi-level adaptation and comparison framework','fig3':'Figure 3: few-shot comparison on six datasets for K = 2, 4, 8, 16','fig4':'Figure 4: heat maps from single layers and the ensemble on a retinal OCT scan','fig5':'Figure 5: anomaly segmentation on brain MRI, liver CT and retinal OCT compared with April-GAN','fig6':'Figure 6: t-SNE of RESC features without and with the adapter',
 'tab1':'Table 1: few-shot comparison with other methods','tab2':'Table 2: zero-shot comparison','tab3':'Table 3: in-domain and out-domain few-shot comparison','tab4':'Table 4: adapters versus projectors','tab5':'Table 5: single-level and multi-level training','fig7':'Figure 7: state and template prompts','fig8':'Figure 8: abnormal and normal examples with predicted scores','fig9':'Figure 9: heat maps from four single layers and the ensemble','fig10':'Figure 10: model structures of the ablation settings',
 'tab6':'Table 6: summary of the datasets','tab7':'Table 7: few-shot results for K = 2, 4, 8, 16','tab8':'Table 8: layer ablation without multi-level training','tab9':'Table 9: layer ablation with multi-level training','tab10':'Table 10: MVTec AD in-domain results','tab11':'Table 11: dual-adapter versus single-adapter'}
out=[]
for it in mv:
    if 'cap' in it:
        m=re.match(r'(Figure|Fig\.|Table) (\d+)[.:]',it['cap'])
        if m:
            k=('fig' if m.group(1)!='Table' else 'tab')+m.group(2)
            if k in ALT and os.path.exists(HERE+'mvfa_figs/'+k+'.png'):
                it=dict(it); it['img']=uri(k); it['alt']=ALT[k]; it['tbl']=(k.startswith('tab'))
    out.append(it)
# Figure 2's caption was missing from the extracted text: add it just before Section 3
i=next(j for j,x in enumerate(out) if x.get('h','').startswith('3. Problem Formulation'))
out.insert(i,{'cap':'Figure 2. The architecture of multi-level adaptation and comparison framework for zero-/few-shot medical anomaly detection.','img':uri('fig2'),'alt':ALT['fig2'],'tbl':False})
APX=[('tab6','Table 6. Summary of datasets from different medical modalities.'),
('fig7','Figure 7. Lists of state and template level prompts employed in this paper to construct text features.'),
('tab7','Table 7. Comparisons with state-of-the-art few-shot anomaly detection methods with K = 2, 4, 8, 16. The AUCs (in %) for anomaly classification (AC) and anomaly segmentation (AS) are reported. The best result is in bold, and the second-best result is underlined.'),
('tab8','Table 8. Ablation study of multi-level features without multi-level training. The AUCs (in %) for classification (AC) and segmentation (AS) under the few-shot setting (k=4) are reported. The best result is in bold, and the second-best result is underlined.'),
('tab9','Table 9. Ablation study of multi-level features with multi-level training. The AUCs (in %) for classification (AC) and segmentation (AS) under the few-shot setting (k=4) are reported. The best result is in bold, and the second-best result is underlined.'),
('fig8','Figure 8. Examples of (a) abnormal and (b) normal samples on chest X-ray, histopathology, and retinal OCT. The predicted scores by our method are shown with each sample. The higher the score, the more likely to be an anomaly.'),
('tab10','Table 10. Comparisons with state-of-the-art methods on in-domain dataset MVTec AD. The AUCs (in %) for classification (AC) and segmentation (AS) under the few-shot setting (k=4) are reported.'),
('fig9','Figure 9. Visualization of anomaly segmentation heatmaps from the four single layers and the multi-layer ensemble results. The white dashed boxes demarcate regions that have been missed or erroneously segmented.'),
('fig10','Figure 10. Model structures corresponding to the ablation experimental settings.'),
('tab11','Table 11. Ablation studies of the architecture of dual-adapter against single-adapter in MVFA. The AUCs (in %) for classification (AC) and segmentation (AS) under the few-shot setting (K=4) are reported, with the best result marked in bold.')]
out.append({'h':'Appendix: figures and tables','appx':True})
out.append({'p':'Only the figures and tables of the paper’s appendix are shown here, as pictures cropped from the PDF. The appendix text is not reproduced.','appx':True})
for k,c in APX: out.append({'cap':c,'img':uri(k),'alt':ALT[k],'tbl':k.startswith('tab'),'appx':True})
d['mv']=out
json.dump(d,open(HERE+'papertxt.json','w'),ensure_ascii=False)
print(len(out),sum(1 for x in out if 'img' in x),'images')
