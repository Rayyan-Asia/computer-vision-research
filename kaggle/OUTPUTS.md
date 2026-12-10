# Which Kaggle outputs are trustworthy

Written 9 Dec 2026. "Committed" folders are verified against the logs (the real mIoU / AUC / accuracy lines were read; `timing.json` status was not trusted).

| folder | what it is | status |
|---|---|---|
| `tda/output_v1` | TDA v1, finished, 8.6 h | **committed**, valid (results in `tda/results_kaggle.md`) |
| `clearclip/output_v2` | ClearCLIP v2: VOC20, VOC21, ADE20K | **committed**, valid (COCO stages failed for our own bugs, see note) |
| `clearclip/output_v4` | ClearCLIP v4: adds COCO-Stuff | **committed**, valid (COCO-Object failed in the authors' converter) |
| `clearclip/output_v5` | ClearCLIP v5: COCO-Object via a wrapper | **committed**, valid |
| `mvfa/output_v1` | MVFA-AD v1: tests with the authors' released checkpoints, 13 files downloaded by hand | **committed**, valid (`mvfa/results.md`) |
| `mvfa/output_v4` | MVFA-AD v4: Brain few-shot trained from scratch | **committed**, valid (`mvfa/results.md`); the `.pth` checkpoint is local only |
| `clearclip/output` | ClearCLIP v1: environment install failed, every stage falsely "ok", no model ran | **corrupt, not committed** |
| `clearclip/output_v3` | ClearCLIP v3: same numbers as v2, COCO step failed on a harmless `ls \| head` under strict shell settings | **superseded duplicate, not committed** |
| `mvfa/output_v3` | MVFA-AD v3: stopped at setup (typo in the CLIP weights URL) | **failed run, deleted 9 Dec** |
| `mvfa/output_v2` | MVFA-AD v2 (cancelled at 12 h): partial CLI download of 20,000+ files, 5.7 GB, with the six from-scratch few-shot adapter checkpoints under `MVFA-AD/ckpt/few-shot/*.pth` (about 50 MB each) | **local only, git-ignored** (size); logs not retrieved |
| `mvfa/output`, `mvfa/output_logs` | empty folders from failed downloads | **deleted 9 Dec** |

The checkpoints in `mvfa/output_v2/MVFA-AD/ckpt/few-shot/` are our own from-scratch few-shot training results and are the only copy; copy them somewhere safe if they are needed.
