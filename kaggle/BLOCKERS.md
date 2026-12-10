# Blockers and challenges for the Kaggle reproductions

Last updated 9 Dec 2026. "Found" means observed in this project; "assumed" means not yet checked.

## Kaggle platform
- **Notebook stuck in QUEUED** (MVFA-AD v2): about an hour, cause never established. Likely v1 (still running) blocking v2, or no free GPU slot. The CLI only returns a status word, no reason. Found.
- **Status vs the browser:** CLI said RUNNING while the user saw the notebook "pass"; `kaggle kernels output` returned nothing while running. Output can only be pulled after COMPLETE. Found.
- **No cancel command** in the CLI; a stuck or superseded version has to be stopped from the web page. Found.
- **Default environment is Python 3.13 / torch 2.11 (CPU build on the probe, GPU build on GPU notebooks assumed).** Both official repos pin much older stacks (TDA: Python 3.7-3.9, torch 1.12, wandb 0.15.12; ClearCLIP: Python 3.10, torch 1.13.1, mmcv 2.0.1). The ClearCLIP script installs the authors' versions in a Python 3.10 venv via `uv` (untested until the first run completes). Found for the versions, assumed for the fix.
- **Disk:** `/kaggle/working` is 20 GB and is also the saved output, so big data and the venv go to `/tmp` (its size was not measured; assumed larger). `/kaggle/temp` does not exist. Found.
- **Quota and limits:** 12 h per session; weekly GPU quota unknown (sources say about 30 h, the user heard 40). Unknown.
- **Token handling:** the API token is only visible to Claude Code if the environment variable `KAGGLE_API_TOKEN` was set before it started (`~/.zshrc`); an `export` typed in another terminal does not carry over. Found.

## Datasets (reachability probe, 9 Dec, HEAD requests only, so a 404 may be a server refusing HEAD)
- Reachable: Oxford Pets, Flowers102, DTD, FGVC Aircraft, ImageNet-A, ImageNet-R, PASCAL VOC2012, VOC2010, COCO val2017, COCO-Stuff maps, ADE20K.
- **TDA cross-domain missing:** Caltech101 (404 at the DATASETS.md address), Food101 (404), SUN397 (404, and about 37 GB anyway), Stanford Cars (404, dataset believed taken down), EuroSAT (no response). UCF101 midframes and the split files are Google Drive links (quota errors possible). So at most about 5 of the 10 datasets are runnable unless mirrors are used, and a substitute mirror would no longer be the authors' exact data.
- **TDA OOD:** ImageNet needs the user to accept the terms and is large; ImageNetV2 returned 403; ImageNet-Sketch is on Google Drive. Only ImageNet-A and -R were reachable.
- **ClearCLIP missing:** PASCAL Context 59/60 (the label JSON host returned 409 "public access not permitted"), Cityscapes (registration), so Table 2 can only be partly reproduced.
- **MVFA-AD:** uses the authors' preprocessed Google Drive copies (quota errors possible); the original BMAD data (BraTS, Synapse, Camelyon16) needs registration. Not used.

## Fidelity to the official code ("1-to-1")
- **TDA:** vanilla code crashes without `wandb.init` on new wandb, so the notebook should pass `--wandb-log` with `WANDB_MODE=offline` (as the official scripts do) instead of using our patch. Not yet tested.
- **ClearCLIP:** the shipped configs have an empty `data_root` and the base config is neither plain CLIP nor ClearCLIP, so wrapper configs that inherit from the official ones are unavoidable (repo files stay unedited).
- **MVFA-AD:** the pinned commit is untouched; only data and environment are added.
- Differences that remain in any Kaggle run: newer GPU/driver, library versions where the old ones can't be installed, and run-to-run randomness.

## Time estimates (not measured)
- MVFA-AD full run: 12 trainings of 50 epochs each; unknown until `timing.json` exists.
- ClearCLIP: VOC20 took about 105 s per variant on the RTX 3060; COCO-Stuff (5,000 val images) and ADE20K (2,000) will be longer.
- TDA: 50 to 80 s per dataset on the 3060 for small datasets; ImageNet variants use 64 views per image and are much heavier.

## Added 9 Dec (second pass)
- **Only 2 GPU notebooks can run at once.** Pushing the TDA notebook while MVFA-AD and ClearCLIP were running failed with "Maximum batch GPU session count of 2 reached". TDA is pushed when a slot frees (a session cron job does this; if it is gone, run `cd kaggle/tda && kaggle kernels push -p .`). Found.
- **ClearCLIP v1 failed silently.** The environment stage failed (`uv` could not find `tqdm==4.65.2` because it stopped at the PyTorch extra index), but every later stage reported "ok" at 0 s because shell pipes and `;` hid the failures, so the first `timing.json` looked fine while no model ran. Fixed in v2 (`uv ... --index-strategy unsafe-best-match`, `set -o pipefail`, the script stops if the environment fails, real exit codes). Lesson: never trust the status field, read the log lines and numbers. Found.
- **Data steps worked anyway:** VOC2012, ADE20K and COCO val2017 plus COCO-Stuff maps downloaded in 59 s, 27 s and 48 s respectively on Kaggle. Found.
- **The two data converters (mmseg COCO-Stuff, ClearCLIP COCO-Object) have not run successfully yet** (they ran without numpy/mmcv in v1). Unknown until v2 finishes.

## Update 9 Dec, ClearCLIP v2 result
- ClearCLIP v2 finished in 25.4 min: VOC20, VOC21 and ADE20K reproduce the paper (see `clearclip/results_kaggle.md`). Env and data downloads worked on Kaggle's T4. COCO preparation failed (converter needs all 123,287 label maps under `annotations/`; fixed in the script, v3 not pushed yet because both GPU slots are used by MVFA-AD and TDA). Context59/60 and Cityscapes remain unavailable.
- TDA v1 was pushed once ClearCLIP freed a slot.

## Update 9 Dec, TDA v1 result
- TDA v1 finished in 8.6 h (31,063 s), see `tda/results_kaggle.md`. The authors' Python 3.9 stack installed fine with `uv`, and the unmodified runner worked with `--wandb-log` and `WANDB_MODE=offline`, so no wandb patch is needed. 6 of 10 cross-domain datasets and ImageNet-A and -R reproduced within about 1 point (largest gap: DTD with ViT-B/16, -2.4).
- Food101 and EuroSAT downloads failed on Kaggle; Stanford Cars, SUN397, ImageNet, ImageNetV2 and ImageNet-Sketch were not obtainable.
- The OOD part dominates the cost (4.0 and 4.3 h) because of 64 views per image; it was worth knowing before planning any ImageNet-scale run.
- ClearCLIP v3 (COCO fix) was pushed when TDA freed a GPU slot.
- Command-line status lagged the web page for MVFA-AD earlier; TDA's status did switch to COMPLETE on the 10:41 check.

## Update 9 Dec, ClearCLIP v4 and MVFA-AD cancellation
- **ClearCLIP v4:** COCO-Stuff reproduced (4.38 / 23.89). A real incompatibility in the authors' code: `datasets/cvt_coco_object.py` uses three `mmcv` functions that moved to `mmengine` in mmcv 2.x, so it fails with their own pinned mmcv 2.0.1. Worked around with a wrapper outside the repo (v5), not by editing the script. Found.
- **Shell pipes under `set -o pipefail`** turned a harmless `ls | head` into a failed stage in v3. Check commands must be `check=False`. Found.
- **MVFA-AD v2 was cancelled by Kaggle** after about 12 h (status CANCEL_ACKNOWLEDGED). All six few-shot checkpoints (`ckpt/few-shot/*.pth`) had been written (about 10 h for the six train_few runs), no `ckpt/zero-shot` yet. The full pipeline cannot fit one session, so it has to be split into several notebooks. Found.
- **MVFA-AD stored the datasets and checkpoints inside `/kaggle/working`** (inside the cloned repo), so the saved output is several GB and `kaggle kernels output` takes hours (12,000+ files after 2 h). Future MVFA notebooks must keep data in `/tmp`. Found.
- **The CLI status can only be trusted after the fact**: MVFA-AD showed RUNNING for about 3 h after its last push time passed the 12 h cap, then CANCEL_ACKNOWLEDGED. Found.

## Update 9 Dec, ClearCLIP v5
- COCO-Object reproduced (2.15 / 33.04 mIoU) after aliasing three mmcv functions in a wrapper outside the repo; the authors' converter itself is unchanged. ClearCLIP now has VOC20, VOC21, ADE20K, COCO-Stuff and COCO-Object (PASCAL Context and Cityscapes still unavailable). Total Kaggle compute for ClearCLIP across all versions was about 2.3 h.
- Kaggle's `kernels output` for a cancelled MVFA-AD run (datasets inside the output) hit HTTP 429 after 20,000+ files and later a connection reset; `--file-pattern` lets us fetch only logs, but the API was still rate limited for hours. Found.

## Update 10 Dec, MVFA-AD Brain from scratch
- Version 4 finished: Brain few-shot trained from scratch 92.04 / 96.97 image / pixel AUC, 3.3 h training, 4,716 MB peak. The per-epoch test-set evaluation dominates training time.
- Correction: six checkpoint files in the cancelled version 2 did not mean six finished trainings (a checkpoint is saved at every improving epoch); probably five finished and ChestXray was cut off.
- ChestXray alone is estimated at about 10 h, close to the 12 h session cap; it needs its own notebook with little margin.
