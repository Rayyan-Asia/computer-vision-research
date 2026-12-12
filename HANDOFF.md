# Handoff: MSAI6330 project (MVFA-AD leading; TDA and ClearCLIP reproduced)

Last updated: 2026-12-12 08:30 EET · Branch: main · HEAD: 8d6f076 (plus uncommitted page changes, see Current state)

## Instructions for the new session
Read this whole file, then the files under "Read first". Check that the repository matches "Current state" (it may have changed since). Tell the user in a few lines where things stand, then carry on with "Resume here" without waiting to be asked.

## Objectives
- Individual project for Birzeit University MSAI6330 Computer Vision (master's). Pick a CVPR/ICCV/ECCV paper (2022–2026) that is simple, interesting, has official code and a public dataset, and runs on modest hardware (Apple M1 Pro 16 GB, RTX 3060 6 GB laptop, free Colab / Kaggle). Then critically review it, modify it, and evaluate against baselines.
- Deadlines (project PDF): **13 Dec 2026** 1-page abstract (CVPR template; submit 12 Dec); 3 Jan 2027 5-page critical review; 9 Jan 10-minute talk; 30 Jan 8-page report + code + talk (29 Nov lecture says 31 Jan; plan for 30). Midterm about 23 Jan, plus two more assignments.
- Hard requirements: a modification is mandatory (evaluation alone is not enough); at least one measurable hypothesis; KNN and random baselines; experiments in two parts (hyperparameter analysis, then design change); AI use declared (tool name and version, purpose, extent, how verified).

## Resume here
All three Kaggle reproductions are finished and written up; nothing is running.
1. Ask the user for the remaining Kaggle weekly GPU quota and whether to train more MVFA-AD datasets (edit `OBJS`, `RUN_FEW`, `RUN_ZERO` in `kaggle/mvfa/mvfa_run.py`). Estimates: Liver 1.8 h, HIS 1.3 h, RESC 1.7 h, OCT17 0.8 h, ChestXray about 10 h; zero-shot larger, not estimated.
2. Confirm the paper choice: on 9 Dec the user liked **MVFA-AD** and gave TDA to a classmate, but has not stated it as final. Record it here, in `RESEARCH_NOTES.md` and on the page; pick a gap and hypothesis; write the 1-page abstract (due 13 Dec, submit 12 Dec). Measured support for one hypothesis: choosing the checkpoint on the test set gave Brain 92.04 image AUC (epoch 2) against 90.25 at the last epoch (`mvfa/results.md`). Keep other people out of anything written in this public repo.

## Done
- 29 Nov to 5 Dec: shortlist and research notes; TDA and ClearCLIP reproduced on the RTX 3060 (numbers below).
- 8 Dec: animated traced walkthroughs and "paper" reader tabs (hoverable jargon, plain and technical) for TDA and ClearCLIP. Vocabulary text is the assistant's, not checked against the papers.
- 8 to 9 Dec: MVFA-AD added as the medical pick with its own tabs, walkthrough, parameter cards and reader; weaknesses boxes explained with reasons for TDA, ClearCLIP, MVFA-AD, SCLIP, PatchCore (some points are the assistant's own reasoning, labelled so on the page).
- 9 Dec: Kaggle reproductions of all three (results below), per-paper "Our reproduction (Kaggle)" sections on the page (version 9; TDA section checked by screenshot, ClearCLIP and MVFA sections only checked for load errors).
- 9 Dec: git history squashed to 6 commits and force-pushed (see Current state).

## Measured on 5 Dec (details in `tda/results.md` and `clearclip/results.md`)
- **ClearCLIP, VOC20 mIoU**, CLIP ViT-B/16: CLIP 41.78 (paper 41.8), attention only 75.74, ClearCLIP 80.92 (paper 80.9). About 105 s per variant, 412 MB peak allocated. Per-class IoU in `clearclip/results.md`, plots in `clearclip/per_class_iou.png` and `clearclip/examples.png`.
- **TDA, RN50**, zero-shot → TDA (README zero-shot → TDA in brackets): Pets 85.83 → 85.88 (82.97 → 86.18), DTD 42.91 → 43.50 (40.37 → 43.74), Caltech101 87.79 → 89.53 (87.26 → 89.70). **ViT-B/16** (no README numbers): 89.10 → 89.53, 44.21 → 44.92, 93.87 → 94.00. About 50-80 s per run, at most 350 MB peak allocated. Plot in `tda/accuracy.png`.
- **Why our zero-shot is higher than the README's:** each dataset has its own prompts in the code; the generic "a photo of a {}." prompt reproduces the README on DTD and nearly on Pets but not Caltech101 (`tda/prompt_check.py`, table in `tda/SETUP.md`). Against a same-prompt baseline TDA gains +0.05 (Pets), +0.59 (DTD), +1.74 (Caltech101) with RN50, and +0.43, +0.71, +0.13 with ViT-B/16. Each number is one run with seed 1; no variance estimate, so small gains may be noise.
- Each folder has its own `.venv` (Python 3.9.13), `requirements.txt` and executed notebook (`tda/tda.ipynb`, `clearclip/clearclip.ipynb`); `run_official.py` runs an official script unchanged and prints peak GPU memory. Official clones and data are in `external/` (ignored); full logs are in `<folder>/logs/` (ignored).
- Paper copies (PDF) are in `papers/` (see `papers/README.md`); the chosen two are at the top, other candidates in `papers/candidates/`.

## Gap and hypothesis candidates
Candidates, none tested:
- **ClearCLIP**
  - Keep a small share of the residual (`X = a * X_res + X_attn`, small `a`); hypothesis: at least +1 mIoU over ClearCLIP on VOC20. It may fail, since the paper favours full removal, which is still a reportable result. The code has no switch for it, so implementing it is the modification.
  - Apply the change to the last 2-3 blocks (`last_n_layers`).
  - Fix visible failures: `person` (IoU 71.8), `chair` (41.8), `diningtable` (48.6) and `bicycle` (68.8) are the weakest classes; in `clearclip/examples.png` ClearCLIP labels part of a sofa as chair and cyclists partly as person/bicycle. ClearCLIP is also below attention only on 6 classes (aeroplane, boat, bottle, bus, train, tvmonitor), so a per-class or per-image choice between the two is a possible modification.
  - Weak point: KNN and random baselines for segmentation (ask the instructor).
- **TDA**
  - A calibrated cache-eviction rule gives at least +1 point on a class-imbalanced stream at equal cache size.
  - Its gain over a baseline with the same prompts was small here (table below), so a modification has to be measured against that baseline.

## Decisions and reasons
- **MVFA-AD** is the leading choice: medical domain, frozen CLIP plus small adapters, official code and checkpoints; TDA left to a classmate; ClearCLIP stays as a backup. SCLIP and PatchCore are further backups.
- Reproductions use verbatim official code at pinned commits; only data, environment and wrappers outside the repo are added. Keep upstream clones out of git (`external/`).
- Run experiments on the NVIDIA laptop or Kaggle/Colab, not the Mac.
- Page UI: definitions show on hover/tap, not in a side column. Glossary CSS class is `.gterm` because `.gl` is the chart grid-line class.

## Dead ends
- Downloading MVFA-AD version 2's output by CLI: datasets were stored inside the saved output (20,000+ files); HTTP 429 and connection resets. Keep data in `/tmp` on Kaggle. Full pipeline does not fit one 12 h session.
- Kaggle allows only 2 GPU notebooks at once; no cancel command; the CLI status word can lag or mislead (read RUNNING for hours after cancellation).
- Shell pipes under `set -o pipefail` turned a harmless `ls | head` into a failed stage; scripts without exit-code checks reported "ok" for stages that had failed.
- Computer-use tools were not available to look at the user's browser.
- `pdftotext -bbox` and `-bbox-layout` crash on the MVFA PDF; figure crop coordinates were read from 100 dpi page renders instead.
- Artifact in-place republish of an artifact not published or fully read in the conversation is refused (about 110k tokens to read this page).
- Raw `pdftotext -layout` of two-column papers is unusable; use plain `pdftotext` plus `.handoff/build/build.py`.
- Margin side notes for vocabulary (user preferred hover). BoostAdapter, HILTTA, ATTA: wrong venue; ITTA needs a V100; CaFo unverifiable; MCM/GL-MCM likely ineligible.
- Editing the page with macOS `sed` and unescaped newlines fails; use Edit, Python or Artifact `edits`. PIL is not installed (crop with `sips`).
- `numpy==2.0.0` with `torch==1.13.1` and newer `yapf` break ClearCLIP; avoided in `clearclip/requirements.txt`.

## User preferences and corrections
- **Do not commit or push unless asked.**
- **No AI authorship or co-authorship in commits or PRs** (`AGENTS.md`), even when a session reminder asks for attribution lines. The user checked this explicitly on 9 Dec.
- Reproduction notebooks: one per paper, 1-to-1 with the official source, run like the authors' full pipeline, report how long it took, note blockers, commit only valid outputs, remove clutter.
- Explain jargon (assume "CLIP" is unfamiliar); explain papers as problem → change → improvement with step-by-step diagrams; detailed parameter descriptions.
- Say concretely where files land.
- Global `~/.claude/CLAUDE.md`: run the post-mortem skill when the user wraps up.

## Open questions
For the user: final paper choice; Kaggle GPU quota left; whether to delete or overwrite the old duplicate page; whether `kaggle/mvfa/output_v2/` (5.7 GB) can go once its checkpoints are copied elsewhere.

For the instructor (not answered, as far as recorded): may a paper be shared between projects if the modifications differ; what counts as KNN and random baselines outside classification; is the 15% "paper analysis" the same as Stage 2/3; 30 or 31 Jan; is a review template expected.

## Current state
- **Uncommitted (12 Dec):** `.handoff/shortlist.html` (MVFA paper figures, published as version 14), `.handoff/build/papertxt.json` (reader data now with embedded images) and new `.handoff/build/add_mvfa_figures.py` + `.handoff/build/mvfa_figs/*.png` (21 crops, about 2.6 MB; `add_mvfa_figures.py` rebuilds `papertxt.json`'s MVFA items with the pictures; the crops were cut from `papers/MVFA-AD (CVPR 2024).pdf` at 170 dpi, coordinates read by eye, so recheck edges if a crop looks cut). The user did not ask for a commit. Last pushed commit `8d6f076`.
- Everything tracked is committed and pushed (9 Dec, the page's reproduction sections and this handoff included).
- **History was squashed on 9 Dec** at the user's request: 29 commits became 6, identical file tree, authored and committed only by Rayyan-Asia, no AI attribution lines (the old root commit's Co-Authored-By trailer is gone); force-pushed. Backups: local branch `backup/pre-squash-2026-12-09` and `../research-repo-backup-2026-12-09.bundle` (outside the repo, 78 MB). Older commit hashes quoted anywhere refer to the old history.
- Repository https://github.com/Rayyan-Asia/computer-vision-research is **public**.
- Nothing is running. The follow-up cron job was deleted on 10 Dec.
- Local only, git-ignored: our Brain checkpoint `kaggle/mvfa/output_v4/few-shot_Brain.pth` (from a completed training), and `kaggle/mvfa/output_v2/` (partial download of the cancelled run, 5.7 GB) holding the only copy of the cancelled run's few-shot adapter checkpoints (`MVFA-AD/ckpt/few-shot/*.pth`; probably five from finished trainings, ChestXray partial). `kaggle/clearclip/output/` and `output_v3/` are invalid or superseded outputs (see `kaggle/OUTPUTS.md`).
- Kaggle: username `rayyanasia`, phone verified; token in env var `KAGGLE_API_TOKEN` (in `~/.zshrc`; Claude Code sees it only if set before launch). Never print it (length 37). Sources in `kaggle/<name>/`.
- This Mac (checked 8 Dec): `external/TDA` (e697fb0, wandb patch applied), `external/ClearCLIP` (ad68a40), `external/.venv` (3.11, torch 2.15.0, MPS), data in `external/data/`. The laptop's per-folder `.venv`s and logs are not on the Mac.

## Research and results
- **Which papers qualify and fit?** Web search plus reading papers/repos. Full tables, effort estimates (TDA ~85–100 h, ClearCLIP/SCLIP ~85–107 h, PatchCore ~90–120 h, SmallCap/ConZIC ~95–130 h, Tip-Adapter ~80–92 h, Depth Anything ~85–118 h) are in `RESEARCH_NOTES.md`. Hours are estimates, not measured; they exclude midterm and extra assignments.
- **Course requirements** (project PDF; course outline; Notion lectures 1, 5, 7 and the 29 Nov Transformers/ViT lecture): see sections 1, 1b, 1c of the notes. Outline weights: analyses 15%, project 35%, assignments 20%, final 30%.
- **Reported paper numbers** (as reported; for what we have since reproduced see "Kaggle reproductions" below):
  - TDA: ImageNet RN50 61.35 vs 59.81 zero-shot CLIP; 16 min vs TPT 12 h 50 min; 10-dataset average ViT-B/16 67.53 vs 64.59; OOD average 63.89 vs 59.42. Ablation tables 5 and 6 were read from an extracted summary.
  - ClearCLIP: removing residual and FFN 27.3 → 37.5 mIoU (paper Table 1, verbatim); 5-dataset average 12.6 → 37.5 now confirmed from the repo results image.
  - Per-parameter values and measurements for all papers are on the page cards, each with a source badge (paper / code / unverified).
- **Code findings to re-check before quoting:** TDA `caltech101.yaml` sets positive α = 5.0 vs 2.0 for ImageNet; TDA paper Eq. 4/6 double minus vs code that subtracts; negative-cache mask sign convention not confirmed; TDA normalised entropy maxes near 0.69 in code. SCLIP `logit_scale` 40 is code-only.
- **ClearCLIP code (read 5 Dec, ad68a40):** `configs/base_config.py` ships `model_type='vanilla'` with `ignore_residual=True`; in `open_clip/transformer.py` that gives ordinary q-k attention with residual and FFN removed, so it is neither plain CLIP (`vanilla`, `False`) nor ClearCLIP (`ClearCLIP`, `True`). This corrects the earlier claim (also told to the user) that the default run is plain CLIP. `last_n_layers=1` is a function default. `eval.py` has no command-line config overrides, hence our config files. Dataset configs have empty `data_root`.
- **ClearCLIP reference numbers** (`assets/results.png` in the official repo, Table 2, ViT-B/16, CLIP → ClearCLIP mIoU): VOC20 41.8 → 80.9, Context59 9.2 → 35.9, Stuff 4.4 → 23.9, Cityscapes 5.5 → 30.0, ADE20K 2.1 → 16.7, average 12.6 → 37.5. Reproduced on Kaggle 9 Dec: VOC20, ADE20K, Stuff (see below); VOC21 and COCO-Object too.
- **PatchCore repo:** `amazon-research/...` returns HTTP 301 to `amazon-science/patchcore-inspection` (checked with curl, 4 Dec).
- **Page explanations** (stories, slides, building blocks, parameter deep-dives) come from the assistant's general knowledge, not re-verified against the PDFs. Examples and many diagram numbers are illustrative. Check against the papers before reusing text in the abstract or review.
- **wandb crash (verified 4 Dec on the Mac with wandb 0.31.3; the laptop uses the pinned 0.15.12 and the patch, not tested without it):** with wandb 0.31.3, `wandb.log` without `wandb.init` raises `wandb.errors.errors.Error: You must call wandb.init() before wandb.log()`, so vanilla TDA fails without `--wandb-log` although its README says the flag can be omitted. Not tested with the pinned 0.15.12.
- **Zero-shot numbers:** the runner has no separate zero-shot output; disable both caches (`tda/configs_zeroshot/`). Measured results: see "Measured on 5 Dec".
- **Speed comparison M1 vs RTX 3060:** estimate only (NVIDIA likely 2-4x on 64-view ImageNet variants, smaller gap on batch-size-1 datasets).
- **How heavy is CLIP?** (asked 5 Dec; sizes are general knowledge, not checked): RN50 about 250 MB download, about 100M parameters; ViT-B/16 about 335 MB, about 150M, 2-3x more work per image. **Measured later: fits easily**, at most 350 MB peak allocated on the 6 GB laptop (see "Measured on 5 Dec"). TDA adds no trained network, only a feature cache on CLIP outputs.
- **Caltech101 download:** the data.caltech.edu archive returned HTTP 403 to curl; Pets (792 MB) and DTD (625 MB) links worked.
- **Not measured:** TDA on plain ImageNet, V2 and Sketch; ClearCLIP on Context and Cityscapes; MVFA-AD from-scratch training beyond Brain few-shot; seeds or variance; Mac speed.

### Kaggle reproductions (8 to 9 Dec, Tesla T4; official code pinned, no repository file edited; values read from logs, one run each)
- **TDA** `e697fb0` (`tda/results_kaggle.md`): 8 datasets, both backbones, within about 1 point of the paper (largest gap DTD ViT-B/16 44.98 vs 47.40). 8.6 h total; ImageNet-A and -R 4.0 h (RN50) and 4.3 h (ViT-B/16); peak 297 to 695 MB. Unmodified runner with `--wandb-log` and `WANDB_MODE=offline`.
- **ClearCLIP** `ad68a40` (`clearclip/results_kaggle.md`), mIoU CLIP -> ClearCLIP: VOC20 41.78 -> 80.92, VOC21 10.12 -> 51.80, ADE20K 2.14 -> 16.65, COCO-Stuff 4.38 -> 23.89, COCO-Object 2.15 -> 33.04. Main run 51 min, COCO-Object run 39 min, peak 378 to 446 MB. The authors' `cvt_coco_object.py` fails on their pinned mmcv 2.0.1; run unchanged through a wrapper outside the repo.
- **MVFA-AD** `a30bf7b` (`mvfa/results.md`), **released checkpoints, test only**: few-shot 88.96 / 98.65 and zero-shot 82.24 / 92.68 average image / pixel AUC, within 0.05 of the README "Implementation" column; peak 3,267 MB; 23 min and 21 min for the six tests each. The paper's own zero-shot numbers are lower than the README's (authors' discrepancy).
- **MVFA-AD Brain trained from scratch** (v4): 92.04 / 96.97 image / pixel AUC (README 92.31 / 97.30, paper 92.44 / 97.30), 3.3 h, 4,716 MB peak training memory.
- Blockers and challenges: `kaggle/BLOCKERS.md`. Which output folders are valid: `kaggle/OUTPUTS.md`.

### Contribution idea for MVFA-AD (9 Dec, untested)
Swap OpenAI CLIP for a medical CLIP (BiomedCLIP first), keep the adapters and two-branch test, add an OpenAI ViT-B/16 size-matched control and a training-data overlap check. Facts from general knowledge plus one web search: BiomedCLIP 2023 (arXiv 2303.00915), UniMed-CLIP late 2024 (arXiv 2412.10372), MedSigLIP 2025 (unchecked), MedCLIP/PubMedCLIP/CONCH 2021-2023 (memory). No number found for any medical CLIP on this task; published zero-shot classification rankings conflict. Code is tied to OpenAI ViT-L/14 (1024-wide, 24 layers, taps 6/12/18/24, weight file, tokenizer). MVFA paper notes MedCLIP's ChestXray strength comes from training-data overlap. Unread lead: arXiv 2411.09310.

### MVFA-AD code findings to re-check before quoting
Checkpoint chosen by best test-set result (`train_few.py`); branch weights fixed 0.5/0.5 with min-max scaling over the test set; residual mix 0.8/0.1/0.1 in code vs γ=0.1 in paper; LeakyReLU vs ReLU; adapters at all four taps; few-shot image score looks like a mean (paper: max); ViT-L-14-336 weights run at 240 px. `adapter.py` hard-codes `.to('cuda')` and `torch.load` has no `map_location`, so it does not run unchanged on the Mac.

## Links and URLs
Published pages
- https://claude.ai/artifact/N8mnyKWJRXqxX9rGAzDone : "Paper Shortlist" (current, private)
- https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs : "Paper Shortlist" (old, outdated)

Kaggle notebooks (private, account rayyanasia)
- https://www.kaggle.com/code/rayyanasia/mvfa-ad-reproduction
- https://www.kaggle.com/code/rayyanasia/clearclip-reproduction
- https://www.kaggle.com/code/rayyanasia/tda-reproduction
- https://www.kaggle.com/code/rayyanasia/dataset-url-probe

MVFA-AD (CVPR 2024 Highlight) and medical models
- https://github.com/MediaBrain-SJTU/MVFA-AD : official code (MIT)
- https://openaccess.thecvf.com/content/CVPR2024/html/Huang_Adapting_Visual-Language_Models_for_Generalizable_Anomaly_Detection_in_Medical_Images_CVPR_2024_paper.html : paper
- https://arxiv.org/abs/2403.12570
- https://github.com/DorisBao/BMAD : benchmark and original data sources
- https://openaipublic.azureedge.net/clip/models/3035c92b350959924f9f00213499208652fc7ea050643e8b385c2dac08641f02/ViT-L-14-336px.pt : CLIP weights
- https://arxiv.org/pdf/2303.00915v3 : BiomedCLIP
- https://www.alphaxiv.org/abs/2412.10372 : UniMed-CLIP
- https://arxiv.org/pdf/2604.11197 : MedP-CLIP
- https://arxiv.org/pdf/2411.09310 : zero-shot anomaly detection with CLIP in medical imaging (unread)
- https://arxiv.org/pdf/2503.06661 : AA-CLIP
- https://pmc.ncbi.nlm.nih.gov/articles/PMC12898130/ : BiomedCLIP on pediatric radiographs

This repository
- https://github.com/Rayyan-Asia/computer-vision-research.git

TDA (CVPR 2024)
- https://github.com/kdiAAA/TDA : official code (pinned to e697fb0)
- https://www.robots.ox.ac.uk/~vgg/data/pets/data/images.tar.gz : Oxford Pets images
- https://www.robots.ox.ac.uk/~vgg/data/pets/data/annotations.tar.gz : Pets annotations (not downloaded; the loader reads only the split file)
- https://www.robots.ox.ac.uk/~vgg/data/dtd/download/dtd-r1.0.1.tar.gz : DTD
- https://data.caltech.edu/records/mzrjq-6wc02/files/caltech-101.zip : Caltech101 (403 to curl)
- Google Drive split files: ids in `tda/SETUP.md`
- https://kdiaaa.github.io/tda : project page
- https://openaccess.thecvf.com/content/CVPR2024/html/Karmanov_Efficient_Test-Time_Adaptation_of_Vision-Language_Models_CVPR_2024_paper.html : paper
- https://arxiv.org/abs/2403.18293 · https://arxiv.org/html/2403.18293v1
- https://raw.githubusercontent.com/kdiAAA/TDA/main/tda_runner.py : cache logic
- https://raw.githubusercontent.com/kdiAAA/TDA/main/utils.py
- https://raw.githubusercontent.com/kdiAAA/TDA/main/configs/imagenet.yaml
- https://github.com/kdiAAA/TDA/tree/main/configs

ClearCLIP (ECCV 2024)
- https://github.com/mc-lan/ClearCLIP · https://github.com/mc-lan/ClearCLIP/tree/main/configs : official code (pinned to ad68a40)
- http://host.robots.ox.ac.uk/pascal/VOC/voc2012/VOCtrainval_11-May-2012.tar : PASCAL VOC 2012
- https://download.openmmlab.com/mmcv/dist/cu117/torch1.13/index.html : mmcv wheel index
- https://download.pytorch.org/whl/cu117 : PyTorch CUDA 11.7 wheels
- https://github.com/open-mmlab/mmsegmentation/blob/main/docs/en/user_guides/2_dataset_prepare.md : preparation of other benchmarks
- https://ecva.net/papers/eccv_2024/papers_ECCV/html/6346_ECCV_2024_paper.php
- https://arxiv.org/abs/2407.12442

SCLIP (ECCV 2024)
- https://github.com/wangf3014/SCLIP
- https://github.com/wangf3014/SCLIP/blob/main/clip/model.py
- https://github.com/wangf3014/SCLIP/blob/main/clip_segmentor.py
- https://github.com/wangf3014/SCLIP/blob/main/configs/base_config.py
- https://eccv2024.ecva.net/virtual/2024/poster/1518
- https://arxiv.org/abs/2312.01597 · https://arxiv.org/html/2312.01597v4

PatchCore (CVPR 2022)
- https://github.com/amazon-science/patchcore-inspection
- https://github.com/amazon-science/patchcore-inspection/blob/main/sample_training.sh
- https://openaccess.thecvf.com/content/CVPR2022/html/Roth_Towards_Total_Recall_in_Industrial_Anomaly_Detection_CVPR_2022_paper.html
- https://openaccess.thecvf.com/content/CVPR2022/supplemental/Roth_Towards_Total_Recall_CVPR_2022_supplemental.pdf
- https://arxiv.org/abs/2106.08265
- https://openaccess.thecvf.com/content/CVPR2023/html/Jeong_WinCLIP_Zero-Few-Shot_Anomaly_Classification_and_Segmentation_CVPR_2023_paper.html : WinCLIP (no official code)
- https://anomalib.readthedocs.io/en/v2.2.0/markdown/guides/reference/models/image/winclip.html : third-party WinCLIP

SmallCap / ConZIC (CVPR 2023)
- https://github.com/RitaRamo/smallcap · https://github.com/RitaRamo/smallcap/blob/main/infer.py · https://github.com/RitaRamo/smallcap/blob/main/train.py · https://github.com/RitaRamo/smallcap/blob/main/src/retrieve_caps.py · https://github.com/RitaRamo/smallcap/blob/main/src/template.txt
- https://huggingface.co/spaces/RitaParadaRamos/SmallCapDemo
- https://openaccess.thecvf.com/content/CVPR2023/papers/Ramos_SmallCap_Lightweight_Image_Captioning_Prompted_With_Retrieval_Augmentation_CVPR_2023_paper.pdf
- https://arxiv.org/abs/2209.15323
- https://github.com/joeyz0z/ConZIC
- https://openaccess.thecvf.com/content/CVPR2023/html/Zeng_ConZIC_Controllable_Zero-Shot_Image_Captioning_by_Sampling-Based_Polishing_CVPR_2023_paper.html
- https://arxiv.org/abs/2303.02437

Tip-Adapter (ECCV 2022)
- https://github.com/gaopengcuhk/Tip-Adapter · https://github.com/gaopengcuhk/Tip-Adapter/blob/main/main.py · https://github.com/gaopengcuhk/Tip-Adapter/blob/main/configs/imagenet.yaml
- https://www.ecva.net/papers/eccv_2022/papers_ECCV/html/154_ECCV_2022_paper.php
- https://arxiv.org/abs/2207.09519

Depth Anything (CVPR 2024)
- https://github.com/LiheYoung/Depth-Anything · https://github.com/DepthAnything/Depth-Anything-V2
- https://depth-anything.github.io
- https://openaccess.thecvf.com/content/CVPR2024/html/Yang_Depth_Anything_Unleashing_the_Power_of_Large-Scale_Unlabeled_Data_CVPR_2024_paper.html
- https://arxiv.org/abs/2401.10891

Rejected or side references
- https://proceedings.neurips.cc/paper_files/paper/2024/hash/7d60bfd8458b67acbbaf18b892338d00-Abstract.html : BoostAdapter
- https://github.com/AtsuMiyai/GL-MCM
- https://github.com/chenghan111/e2vpt
- https://github.com/ZrrSkywalker/CaFo

## Artifacts
- **Paper Shortlist (current)** · https://claude.ai/artifact/N8mnyKWJRXqxX9rGAzDone · source `.handoff/shortlist.html` · version 14 (id `1797056616-2003`), private · analysis, work plan, walkthroughs, paper readers, MVFA-AD tabs, Kaggle reproduction sections, and on the **MVFA paper tab the 21 original figures and tables cropped from the PDF** (Figures 1 to 6, Tables 1 to 5 in the text, plus appendix Tables 6 to 11 and Figures 7 to 10; click a picture to enlarge) · **already current**. The user can also edit the page from another laptop: on 12 Dec a newer version appeared there (tables rebuilt from numbers, redrawn figures), the assistant merged onto it, then the user asked to remove it, so version 14 is the assistant's version without those edits. Always read the live version (or let the publish be refused and merge) before republishing. To update: publish the same `file_path`.
- **Paper Shortlist (old)** · https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs · outdated duplicate, left in place.
- **RESEARCH_NOTES.md** (repo) · not updated for MVFA-AD or the Kaggle results: still needs the paper choice once confirmed.

## Read first
- `kaggle/BLOCKERS.md` and `kaggle/OUTPUTS.md` : what went wrong and which outputs to trust.
- `mvfa/results.md`, `tda/results_kaggle.md`, `clearclip/results_kaggle.md` : verified Kaggle numbers.
- `clearclip/results.md`, `tda/results.md` : laptop numbers.
- `AGENTS.md` : commit authorship rules. `MSAI6330_project.pdf` : brief and dates.
- `RESEARCH_NOTES.md` : requirements, gaps, hypothesis ideas.
- `.handoff/shortlist.html` : only when editing the page (large; search it). `.handoff/build/` regenerates the reader tabs and decks.

## Commands
- Kaggle: `$K kernels status|output|push` (`push -p kaggle/<name>`); `output owner/name/VERSION -p DIR --file-pattern REGEX --page-size 200` fetches a specific version and only matching files.
- Rebuild the paper-reader data (from `.handoff/build/`, needs `pdftotext`): `pdftotext "../../papers/TDA (CVPR 2024).pdf" tda_raw.txt`, same for ClearCLIP (`cc_raw.txt`) and MVFA-AD (`mv_raw.txt`), then `python3 finalize.py`, `finalize_mv.py`, `vocab.py`, `vocab_mv.py`. The JSON is embedded in the page as `const PAPERTXT=...;const PVOC=...;`.
- Preview and test the page locally (set `OUT` to a scratch folder):
  ```
  (echo '<!doctype html><meta charset=utf8><body>'; cat .handoff/shortlist.html) > "$OUT/t.html"
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=4000 --enable-logging=stderr --v=0 --dump-dom "file://$OUT/t.html#mvfa" > "$OUT/dom.html" 2> "$OUT/err.txt"; grep -c Uncaught "$OUT/err.txt"
  ```
  Expected: `0`. Use `--screenshot=<file> --window-size=1100,3400` to look at it.
