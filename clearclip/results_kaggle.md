# ClearCLIP on Kaggle (notebook versions 2 to 5, 9 Dec 2026)

Notebook: https://www.kaggle.com/code/rayyanasia/clearclip-reproduction (private). Source: `kaggle/clearclip/clearclip_run.py`. Raw logs: `kaggle/clearclip/output_v2/`.
Official code `mc-lan/ClearCLIP` at `ad68a40`, no repository file edited; wrapper configs only fill `data_root` and the model variant. Environment installed by the script: Python 3.10, torch 1.13.1+cu117, mmcv 2.0.1, mmengine 0.8.4, mmseg 1.1.1. GPU: Tesla T4 (15 GB). CLIP ViT-B/16.

All numbers below were read from the evaluation logs (`mIoU:` line of the last iteration), not from the status field.

| dataset | variant | mIoU | paper / README | wall time (s) | peak GPU alloc (MB) |
|---|---|---|---|---|---|
| VOC20 | CLIP | 41.78 | 41.8 | 150 | 413 |
| VOC20 | attention only | 75.75 | not reported | 149 | 413 |
| VOC20 | ClearCLIP | 80.92 | 80.9 | 149 | 413 |
| VOC21 | CLIP | 10.12 | 10.1 (found in the extracted paper text, table position not checked) | 153 | 414 |
| VOC21 | ClearCLIP | 51.80 | 51.8 | 151 | 414 |
| COCO-Object | CLIP | 2.15 | not checked | 523 | 394 |
| COCO-Object | ClearCLIP | 33.04 | 33.0 (extracted paper text, table position not checked) | 515 | 394 |
| COCO-Stuff164k | CLIP | 4.38 | 4.4 (README results image) | 566 | 446 |
| COCO-Stuff164k | ClearCLIP | 23.89 | 23.9 | 559 | 446 |
| ADE20K | CLIP | 2.14 | 2.1 (README results image) | 211 | 378 |
| ADE20K | ClearCLIP | 16.65 | 16.7 | 208 | 378 |

Same as our RTX 3060 run on VOC20 (41.78, 75.74, 80.92; the attention-only value differs by 0.01, a rounding difference). About 1.4 times slower per run than the 3060 (about 105 s per VOC20 variant there).

Stage times (s): environment 42, code 3, VOC download 98, ADE20K download 99, COCO download 111, evaluations about 150 to 210 each. Whole notebook 1,525 s (25.4 min), including the failed COCO steps.

## Not reproduced
- **COCO-Object and COCO-Stuff164k:** data preparation failed. The mmseg converter reads `annotations/{train2017,val2017}` and asserts all 123,287 label maps exist; the script had put them in another folder and had deleted the train maps ("Wrong length of list 0 & 0"). Fixed in the script (maps unzipped into `annotations`, train kept); a third version has to be pushed (needs a free Kaggle GPU slot).
- **PASCAL Context 59/60:** the label file host returns "public access not permitted".
- **Cityscapes:** needs registration.

## Update (version 4, 9 Dec)
- **COCO-Stuff164k now reproduced** (4.38 and 23.89 mIoU, paper 4.4 and 23.9). Version 4 repeated the VOC and ADE20K runs with identical numbers (so those results are stable) and took 3,085 s (51 min): COCO data preparation 672 s (the mmseg label conversion alone about 11 min), COCO-Stuff evaluations 566 s and 559 s on 5,000 images, peak GPU 446 MB. Raw logs: `kaggle/clearclip/output_v4/`.
- Versions 2 and 3 failed in the COCO step for two bugs of ours (wrong annotation folder, then a harmless `ls | head` check that failed under strict shell settings after the converter had printed "Done!"). Both fixed in the script.
- **COCO-Object reproduced in version 5** (2.15 and 33.04 mIoU). The authors' converter `datasets/cvt_coco_object.py` raises `AttributeError: module 'mmcv' has no attribute 'mkdir_or_exist'` with their own pinned mmcv 2.0.1 (it also uses `track_progress` and `track_parallel_progress`, removed from mmcv 2.x). Version 5 ran it **unchanged** through a wrapper outside the repo (`shim_cvt.py`) that aliases the three names from mmengine before running it. Version 5 repeated only COCO data prep (660 s) and COCO-Object conversion (599 s) plus the two COCO-Object evaluations (523 s and 515 s); total 2,346 s (39 min). Peak GPU 394 MB. Raw logs: `kaggle/clearclip/output_v5/`.
- Still unavailable: PASCAL Context 59/60 (label file blocked), Cityscapes (registration).
