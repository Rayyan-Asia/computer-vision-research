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
- Training time: measured for Brain only, see below.

## Not done
- From-scratch training for the other five datasets and for the zero-shot setting.
- The original BMAD data (BraTS, Synapse, Camelyon16 registration) was not used; these are the authors' preprocessed copies.

## Trained from scratch: Brain, few-shot K = 4 (notebook version 4, 9 to 10 Dec)
Same official code at `a30bf7b`, no file edited, `train_few.py --obj Brain --shot 4` then `test_few.py`. Tesla T4. Logs and `timing.json`: `kaggle/mvfa/output_v4/`.

| | image AUC | pixel AUC |
|---|---|---|
| ours, trained from scratch | 92.04 | 96.97 |
| README implementation (released checkpoint, which we also reproduced as 92.31 / 97.30) | 92.31 | 97.30 |
| paper | 92.44 | 97.30 |

- Training: 11,774 s (3.3 h) for 50 epochs, peak GPU memory **4,716 MB** (fits the 6 GB RTX 3060, with little headroom). Test: 244 s, 3,267 MB. Whole notebook 12,045 s.
- Most of each epoch is the evaluation on the test set that the training script runs after every epoch (about 235 s).
- **The kept checkpoint is the epoch that scored best on the test set: epoch 2 of 0 to 49** (92.04 image / 96.97 pixel). The last epoch scored 90.25 / 96.79, and image AUC ranged from 87.75 to 92.32 over the 50 epochs. So choosing on the test set adds about 1.8 image-AUC points here (one run). This supports the planned hypothesis about a validation split.

## Correction about the cancelled version 2
An earlier note said all six few-shot trainings had finished in version 2 because six checkpoint files existed. The script saves a checkpoint as soon as an epoch improves, so a file does not mean a training finished. With Brain taking 3.3 h, five trainings (Liver, Brain, HIS, RESC, OCT17) probably finished and ChestXray was cut off part-way. This is inferred from the run order and per-dataset test times, not read from logs.

## Estimate for the rest (not measured)
Scaling by test-set evaluation time per epoch: Liver about 1.8 h, HIS 1.3 h, RESC 1.7 h, OCT17 0.8 h, ChestXray about 10 h (17,194 test images), so about 15.6 h for the other five few-shot trainings. Zero-shot training is expected to be larger and was not estimated.
