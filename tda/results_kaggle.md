# TDA on Kaggle (notebook version 1, run 9 Dec 2026)

Notebook: https://www.kaggle.com/code/rayyanasia/tda-reproduction (private). Source: `kaggle/tda/tda_run.py`. Raw logs and `timing.json`: `kaggle/tda/output_v1/`.
Official code `kdiAAA/TDA` at `e697fb0`, **no file edited and no patch applied**: the runner was called as in the official `scripts/` (`--config configs --wandb-log`, `WANDB_MODE=offline`, wandb 0.15.12), which avoids the crash we hit on the Mac. Environment installed by the script: Python 3.9, torch 1.12.1+cu113. GPU: Kaggle's (T4 class; peak memory below). All accuracies are the `Averaged test accuracy` values from the logs, one run each (stream seed fixed by the code), top-1 %.

## Cross-domain benchmark (6 of the 10 datasets)

| dataset | RN50 ours | RN50 paper | ViT-B/16 ours | ViT-B/16 paper |
|---|---|---|---|---|
| FGVC Aircraft | 16.89 | 17.61 | 25.20 | 23.91 |
| Caltech101 | 89.45 | 89.70 | 93.96 | 94.24 |
| DTD | 43.85 | 43.74 | 44.98 | 47.40 |
| Oxford Flowers | 68.33 | 68.74 | 71.38 | 71.42 |
| Oxford Pets | 85.58 | 86.18 | 89.81 | 88.63 |
| UCF101 | 64.16 | 64.18 | 71.40 | 70.66 |

Paper values are read from Table 3 of the extracted paper text (column positions checked against the 10-dataset order). Differences are mostly within 1 point; the largest are DTD with ViT-B/16 (-2.4), Aircraft with ViT-B/16 (+1.3) and Aircraft with RN50 (-0.7). Our earlier RTX 3060 run gave DTD ViT-B/16 44.92, so the DTD gap is reproducible on both machines. Single runs, no variance estimate.

## OOD benchmark (2 of the 5 datasets)

| dataset | RN50 ours | RN50 paper | ViT-B/16 ours | ViT-B/16 paper |
|---|---|---|---|---|
| ImageNet-A | 30.71 | 30.29 | 60.06 | 60.11 |
| ImageNet-R | 62.82 | 62.58 | 80.66 | 80.24 |

## Time and memory
- Whole notebook: **31,063 s (8.6 h)**.
- Cross-domain (6 datasets): 361 s (RN50), 296 s (ViT-B/16).
- OOD (ImageNet-A and -R, 64 views per image): 14,416 s (4.0 h, RN50), 15,467 s (4.3 h, ViT-B/16). ImageNet-R is the dominant cost.
- Downloads and setup: environment 55 s, datasets 18 to 166 s each, EuroSAT 134 s before failing.
- Peak GPU memory allocated: 297 MB (RN50 cross-domain), 350 MB (ViT cross-domain), 647 MB (RN50 OOD), 695 MB (ViT OOD).

## Not reproduced
- **Food101** and **EuroSAT:** download failed (the official addresses refused). **Stanford Cars, SUN397:** no reachable source. **ImageNet, ImageNetV2, ImageNet-Sketch:** not obtainable (registration / blocked / Drive). So the 10-dataset and 5-dataset averages of the paper cannot be reproduced here.
- Caltech101 downloaded after all (the probe's 404 was for one address; the script falls back to a second).
