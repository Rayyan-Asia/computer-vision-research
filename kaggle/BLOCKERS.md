# Blockers and challenges for the MVFA-AD Kaggle runs

Last updated 13 Dec 2026. "Found" means observed in this project; "assumed" means not yet checked.

## Kaggle platform
- **Notebook stuck in QUEUED** (MVFA-AD v2): about an hour, cause never established. Likely v1 (still running) blocking v2, or no free GPU slot. The CLI only returns a status word, no reason. Found.
- **Status vs the browser:** the CLI said RUNNING while the web page showed the notebook finished; `kaggle kernels output` returned nothing while running. Output can only be pulled after COMPLETE. After the 12 h cap the CLI showed RUNNING for about 3 h before CANCEL_ACKNOWLEDGED, so trust it only after the fact. Found.
- **No cancel command** in the CLI; a stuck or superseded version has to be stopped from the web page. Found.
- **Only 2 GPU notebooks can run at once** ("Maximum batch GPU session count of 2 reached"). Found.
- **Default environment is Python 3.13 / torch 2.11**; the official repository pins much older versions, so the notebook installs its own environment. Found.
- **Disk:** `/kaggle/working` is 20 GB and is also the saved output, so big data and the environment go to `/tmp`. Found.
- **Quota and limits:** 12 h per session; weekly GPU quota unknown (sources say about 30 h, the user heard 40). Unknown.
- **Token handling:** the API token is only visible to Claude Code if the environment variable `KAGGLE_API_TOKEN` was set before it started (`~/.zshrc`). Found.

## Data
- MVFA-AD uses the authors' preprocessed Google Drive copies (quota errors possible); the original BMAD data (BraTS, Synapse, Camelyon16) needs registration and was not used.

## Fidelity to the official code ("1-to-1")
- The pinned commit `a30bf7b` is untouched; only data and environment are added.
- Differences that remain: newer GPU and driver, library versions where the old ones cannot be installed, and run-to-run randomness.
- Shell pipes under `set -o pipefail` turned a harmless `ls | head` into a failed stage, and scripts without exit-code checks reported "ok" for failed stages. Check commands must be `check=False`. Found.

## The cancelled run (version 2) and its download
- Kaggle cancelled version 2 after about 12 h. The full pipeline (12 trainings of 50 epochs) does not fit one session, so it has to be split into several notebooks. Found.
- MVFA-AD stores datasets and checkpoints inside `/kaggle/working` (inside the cloned repo), so the saved output was several GB and `kaggle kernels output` took hours (20,000+ files), then hit HTTP 429 and a connection reset. Future notebooks must keep data in `/tmp`. `--file-pattern` fetches only matching files. Found.
- Six checkpoint files in version 2 did not mean six finished trainings (a checkpoint is saved at every improving epoch); probably five finished and ChestXray was cut off. Inferred, not read from logs.

## Time and memory
- Brain few-shot from scratch (version 4): 3.3 h training, 4,716 MB peak. The per-epoch test-set evaluation dominates training time.
- Estimates for the rest (not measured): Liver 1.8 h, HIS 1.3 h, RESC 1.7 h, OCT17 0.8 h, ChestXray about 10 h (close to the 12 h cap; it needs its own notebook).
