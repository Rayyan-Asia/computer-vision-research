# MVFA-AD on Kaggle: tests with the authors' released checkpoints (notebook version 1, 8 to 9 Dec 2026)

Notebook: https://www.kaggle.com/code/rayyanasia/mvfa-ad-reproduction (private). Raw logs and `results.json`: `kaggle/mvfa/output_v1/` (downloaded by hand from the notebook's Output tab).
Official code `MediaBrain-SJTU/MVFA-AD` at `a30bf7bb2c51772a36e7be58d3c072be480620fe`, no file edited. CLIP ViT-L/14-336 weights from OpenAI, the authors' released few-shot (4-shot) and zero-shot checkpoints, the authors' preprocessed BMAD datasets (Google Drive). Kaggle Tesla T4. **This run did not train anything:** it ran `test_few.py --shot 4` and `test_zero.py` for the six datasets. The from-scratch training run (version 2) was cancelled by Kaggle at its 12-hour cap, and its output could not be downloaded (see `kaggle/BLOCKERS.md`).

All values are the `AUC` and `pAUC` lines printed by the test scripts (AUC = image-level anomaly classification, pAUC = pixel-level anomaly segmentation), one run each, in %.

## Few-shot, K = 4

| dataset | image AUC ours | image AUC README impl. (paper) | pixel AUC ours | pixel AUC README impl. (paper) | test time (s) |
|---|---|---|---|---|---|
| HIS | 82.71 | 82.71 (82.71) | | | 92 |
| ChestXray | 81.95 | 81.95 (81.95) | | | 722 |
| OCT17 | 99.38 | 99.38 (99.38) | | | 54 |
| BrainMRI | 92.31 | 92.31 (92.44) | 97.30 | 97.30 (97.30) | 262 |
| LiverCT | 81.18 | 81.18 (81.18) | 99.69 | 99.69 (99.73) | 128 |
| RESC | 96.23 | 96.18 (96.18) | 98.97 | 98.97 (98.97) | 124 |
| average | 88.96 | 88.95 (88.97) | 98.65 | 98.65 (98.67) | 1,382 total |

## Zero-shot (leave-one-out, unseen modality and anatomy)

| dataset | image AUC ours | image AUC README impl. (paper) | pixel AUC ours | pixel AUC README impl. (paper) | test time (s) |
|---|---|---|---|---|---|
| HIS | 76.90 | 76.90 (77.90) | | | 81 |
| ChestXray | 71.13 | 71.11 (71.11) | | | 699 |
| OCT17 | 95.40 | 95.40 (95.40) | | | 48 |
| BrainMRI | 79.80 | 79.80 (78.63) | 89.68 | 89.68 (90.27) | 211 |
| LiverCT | 81.19 | 81.18 (76.24) | 97.93 | 97.93 (97.85) | 94 |
| RESC | 89.01 | 88.99 (83.31) | 90.42 | 90.44 (92.05) | 110 |
| average | 82.24 | 82.23 (80.43) | 92.68 | 92.68 (93.39) | 1,243 total |

README columns are from the official repository's README ("Implementation" and "Paper"). The test results with the released checkpoints agree with the README's implementation column to within 0.05 points everywhere, so the released checkpoints and code are reproducible on Kaggle. The paper's own zero-shot numbers differ more from the README (for example Liver 76.24 against 81.18), which is the authors' own discrepancy.

## Time and memory
- Peak GPU memory in every test run: **3,267 MB** (so the tests fit the 6 GB RTX 3060).
- Test time per dataset: 48 s (OCT17) to 722 s (ChestXray, 17,194 images); 23 min for all six few-shot tests and 21 min for all six zero-shot tests.
- Training time: not measured here. The cancelled version 2 shows (from the checkpoint file times on the partial download) that the six few-shot trainings finished in about 10 h in total and the zero-shot trainings did not finish before Kaggle's 12-hour cap. A separate Brain-only training run is in progress (version 4) to get a measured per-dataset training time.

## Not done
- From-scratch training results (version 2 cancelled, output not retrievable); version 4 trains and tests Brain only.
- The original BMAD data (BraTS, Synapse, Camelyon16 registration) was not used; these are the authors' preprocessed copies.
