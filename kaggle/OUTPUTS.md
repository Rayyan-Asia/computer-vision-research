# Which Kaggle outputs are trustworthy

Updated 13 Dec 2026. "Committed" folders are verified against the logs.

| folder | what it is | status |
|---|---|---|
| `mvfa/output_v1` | MVFA-AD v1: tests with the authors' released checkpoints, 13 files downloaded by hand | **committed**, valid (`mvfa/results.md`) |
| `mvfa/output_v4` | MVFA-AD v4: Brain few-shot trained from scratch | **committed**, valid (`mvfa/results.md`); the `.pth` checkpoint is local only |
| `mvfa/output_v2` | MVFA-AD v2 (cancelled at 12 h): partial download of 20,000+ files, 5.7 GB, with the few-shot adapter checkpoints under `MVFA-AD/ckpt/few-shot/*.pth` (about 50 MB each) | **local only, git-ignored** (size); logs not retrieved |

The checkpoints in `mvfa/output_v2/MVFA-AD/ckpt/few-shot/` are our own from-scratch few-shot training results and the only copy; copy them somewhere safe if they are needed.
