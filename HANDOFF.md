# Handoff: MSAI6330 project, TDA or ClearCLIP

Last updated: 2026-12-09 (evening, Kaggle results in) · Branch: main · History squashed on 9 Dec into 6 commits (see Current state) · results below were measured on the NVIDIA laptop (Windows 11, RTX 3060 6 GB) on 5 Dec and pulled to the Mac

## Instructions for the new session
Read this whole file, then the files under "Read first". Check that the repository matches "Current state" (it may have changed since). Tell the user in a few lines where things stand, then carry on with "Resume here".

## Objectives
- Individual project for Birzeit University MSAI6330 Computer Vision (master's). Pick a CVPR/ICCV/ECCV paper (2022–2026) that is simple, interesting, has official code and a public dataset, and runs on modest hardware (originally an Apple M1 Pro 16 GB or free Colab; an NVIDIA RTX 3060 6 GB laptop is now also available). Then critically review it, modify it, and evaluate against baselines.
- Deadlines (project PDF): **13 Dec 2026** 1-page abstract (CVPR template); 3 Jan 2027 5-page critical review; 9 Jan 10-minute talk; 30 Jan 8-page report + code + talk. The 29 Nov lecture says 31 Jan for the last one; plan for 30. Midterm about 23 Jan, plus two more assignments.
- Hard requirements: a modification is mandatory (evaluation alone is not enough); at least one measurable hypothesis; KNN and random baselines; experiments in two parts (hyperparameter analysis, then design change); AI use declared (tool name and version, purpose, extent, how verified).

## Resume here
**Decision signal (9 Dec): the user likes MVFA-AD and wants to move forward with it; the classmate has TDA.** Not yet recorded as final; confirm and record it in `HANDOFF.md`, `RESEARCH_NOTES.md` and the page.
Paper choice formerly **open** (decision due 9 Dec, abstract due 13 Dec, submit 12 Dec). A classmate seems to want TDA, so the user said they will give TDA to the classmate and asked for an alternative with a medical domain: **MVFA-AD** (added 9 Dec). Keep other people out of anything written in this public repo.

**Kaggle reproductions (state 9 Dec, evening).** The user asked for TDA, ClearCLIP and MVFA-AD to be rerun as 1-to-1 copies of the official code, with durations and blockers recorded. Verified results are committed: `tda/results_kaggle.md` (finished, 8.6 h), `clearclip/results_kaggle.md` (VOC20, VOC21, ADE20K, COCO-Stuff, COCO-Object reproduced), `mvfa/results.md` (tests with the authors' released checkpoints reproduce the README: few-shot 88.96 / 98.65, zero-shot 82.24 / 92.68 average image / pixel AUC). Which output folders are valid: `kaggle/OUTPUTS.md`. Challenges: `kaggle/BLOCKERS.md`.
1. **MVFA-AD from-scratch training is the only open run.** Version 2 (full pipeline) was cancelled at Kaggle's 12 h cap: the six few-shot trainings finished (about 10 h), zero-shot trainings did not; its saved output holds 20,000+ files, so `kaggle kernels output` kept hitting HTTP 429 / connection resets. Our own six trained few-shot checkpoints are in `kaggle/mvfa/output_v2/MVFA-AD/ckpt/few-shot/` (local, git-ignored, 5.7 GB folder). Version 4 of `kaggle/mvfa/mvfa_run.py` (repo and data in `/tmp`, tiny output, real exit codes) trains and tests **Brain only** to measure a per-dataset training time: check `$K kernels status rayyanasia/mvfa-ad-reproduction`, then `$K kernels output rayyanasia/mvfa-ad-reproduction -p kaggle/mvfa/output_v4`, read `timing.json` and the logs (never trust the status field), write the training time and AUC into `mvfa/results.md`. Then decide with the user (ask for the Kaggle weekly GPU quota from kaggle.com/code) how much of the rest to run by editing `OBJS`, `RUN_FEW`, `RUN_ZERO` at the top of the script.
2. The user may still download version 2's small log files by hand (Output tab, `log_train_few_*.txt`, `timing.json`) into `kaggle/mvfa/output_v2/`; they would show how far training got.
3. Not reproducible on Kaggle (details in BLOCKERS.md): TDA Food101, EuroSAT, Stanford Cars, SUN397, ImageNet, ImageNetV2, ImageNet-Sketch; ClearCLIP PASCAL Context and Cityscapes.
4. Ask the user which paper they pick (the leading candidate is MVFA-AD with a medical-backbone swap), record it in `HANDOFF.md`, `RESEARCH_NOTES.md` and the page, pick a gap and hypothesis, write the 1-page abstract (due 13 Dec, submit 12 Dec).

Candidates, none tested:
- **ClearCLIP**
  - Keep a small share of the residual (`X = a * X_res + X_attn`, small `a`); hypothesis: at least +1 mIoU over ClearCLIP on VOC20. It may fail, since the paper favours full removal, which is still a reportable result. The code has no switch for it, so implementing it is the modification.
  - Apply the change to the last 2-3 blocks (`last_n_layers`).
  - Fix visible failures: `person` (IoU 71.8), `chair` (41.8), `diningtable` (48.6) and `bicycle` (68.8) are the weakest classes; in `clearclip/examples.png` ClearCLIP labels part of a sofa as chair and cyclists partly as person/bicycle. ClearCLIP is also below attention only on 6 classes (aeroplane, boat, bottle, bus, train, tvmonitor), so a per-class or per-image choice between the two is a possible modification.
  - Weak point: KNN and random baselines for segmentation (ask the instructor).
- **TDA**
  - A calibrated cache-eviction rule gives at least +1 point on a class-imbalanced stream at equal cache size.
  - Its gain over a baseline with the same prompts was small here (table below), so a modification has to be measured against that baseline.

## Measured on 5 Dec (details in `tda/results.md` and `clearclip/results.md`)
- **ClearCLIP, VOC20 mIoU**, CLIP ViT-B/16: CLIP 41.78 (paper 41.8), attention only 75.74, ClearCLIP 80.92 (paper 80.9). About 105 s per variant, 412 MB peak allocated. Per-class IoU in `clearclip/results.md`, plots in `clearclip/per_class_iou.png` and `clearclip/examples.png`.
- **TDA, RN50**, zero-shot → TDA (README zero-shot → TDA in brackets): Pets 85.83 → 85.88 (82.97 → 86.18), DTD 42.91 → 43.50 (40.37 → 43.74), Caltech101 87.79 → 89.53 (87.26 → 89.70). **ViT-B/16** (no README numbers): 89.10 → 89.53, 44.21 → 44.92, 93.87 → 94.00. About 50-80 s per run, at most 350 MB peak allocated. Plot in `tda/accuracy.png`.
- **Why our zero-shot is higher than the README's:** each dataset has its own prompts in the code; the generic "a photo of a {}." prompt reproduces the README on DTD and nearly on Pets but not Caltech101 (`tda/prompt_check.py`, table in `tda/SETUP.md`). Against a same-prompt baseline TDA gains +0.05 (Pets), +0.59 (DTD), +1.74 (Caltech101) with RN50, and +0.43, +0.71, +0.13 with ViT-B/16. Each number is one run with seed 1; no variance estimate, so small gains may be noise.
- Each folder has its own `.venv` (Python 3.9.13), `requirements.txt` and executed notebook (`tda/tda.ipynb`, `clearclip/clearclip.ipynb`); `run_official.py` runs an official script unchanged and prints peak GPU memory. Official clones and data are in `external/` (ignored); full logs are in `<folder>/logs/` (ignored).
- Paper copies (PDF) are in `papers/` (see `papers/README.md`); the chosen two are at the top, other candidates in `papers/candidates/`.

## Done
- 9 Dec: discussed the contribution idea for MVFA-AD: **swap OpenAI CLIP for a medical CLIP (BiomedCLIP first)**, keep adapters and two-branch test, measure. Facts (general knowledge plus one web search, not run): BiomedCLIP 2023 (arXiv 2303.00915), UniMed-CLIP late 2024 (arXiv 2412.10372), MedSigLIP 2025 (unchecked), MedCLIP/PubMedCLIP/CONCH 2021-2023 (from memory), 2026 papers such as MedP-CLIP unread. No number found for any medical CLIP on BMAD-style anomaly detection; zero-shot classification scores conflict between papers (UniMed-CLIP 61.63 vs BiomedCLIP 49.02 in its own paper; the reverse ranking in MedP-CLIP's). Numbers to beat are MVFA's README results (zero-shot avg AUC 80.43 / 93.39, 4-shot 88.97 / 98.67). Risks: code tied to OpenAI ViT-L/14 (1024-wide, 24 layers, taps 6/12/18/24, weight file, tokenizer); training-data overlap with BMAD (MVFA paper notes MedCLIP overlaps on ChestXray); size confound (needs OpenAI ViT-B/16 control). Untested hypothesis: a medical backbone raises average image and pixel AUC under the same protocol. Lead not yet read: arXiv 2411.09310 "Exploring Zero-Shot Anomaly Detection with CLIP in Medical Imaging: Are We There Yet?". Also in the page and in AA-CLIP (arXiv 2503.06661, CVPR 2025) as related work.
- 9 Dec: hardware answer: Kaggle or Colab should suffice (frozen ViT-L/14 about 1.7 GB fp32 estimate, batch 1; Kaggle 15-16 GB, Colab T4 about 15 GB; authors used one RTX 3090); the real constraint is time (12 trainings of 50 epochs, 12 h session cap, weekly quota). Mac cannot run it unchanged (`adapter.py` hard-codes `.to('cuda')`; `torch.load` without `map_location`). Verified by the running Kaggle notebook's `timing.json` once it finishes (still RUNNING at this handoff).
- 9 Dec: Weaknesses and risks boxes rewritten with explanations for the top papers (TDA, ClearCLIP, MVFA-AD, SCLIP, PatchCore); published as page version 4; committed (squashed history). Some SCLIP/PatchCore points are the assistant's own reasoning and are labelled so on the page; verify before using them in the review. User asked whether MVFA also localises: yes, it gives an image score (AC) and a pixel map (AS), but only Brain, Liver and RESC have masks.
- TDA chosen 4 Dec; reopened 5 Dec (TDA or ClearCLIP).
- 5 Dec, NVIDIA laptop: ran both notebooks end to end and committed results, plots, requirements, paper copies (now part of the squashed commit "Add paper copies, TDA and ClearCLIP notebooks, requirements and measured results"). Reproduction: ClearCLIP matches the paper within 0.02 mIoU; TDA matches the README within 0.3 points for TDA itself (zero-shot differs because of prompts).
- 5 Dec: `clearclip/` (setup guide, three VOC20 configs: `voc20_clip.py`, `voc20_clearclip.py`, `voc20_attention_only.py`) and `tda/` (setup guide, `patches/wandb-optional.patch`, `configs_zeroshot/`) written; `RESEARCH_NOTES.md` status and action plan kept current (8 Dec: first two checkboxes ticked).
- 8 Dec evening: **animated, traceable walkthroughs** for the TDA (11 steps) and ClearCLIP (12 steps) tabs: each step has beats (play/pause/back/jump, moving data dots, pipeline strip, caption plus `data:` line), one running example (husky photo, numbers computed from the code's formulas). **Two new tabs, "TDA paper" and "ClearCLIP paper"**: the paper text (from `papers/*.pdf` via `pdftotext`), equations rewritten readably, about 200 hoverable/clickable terms each with a plain and a technical explanation (55 and 47 vocabulary entries, written from general knowledge and not checked against the papers; the tabs say so). Figures, tables, references and appendix are not reproduced. Checked in headless Chrome: no uncaught errors on any tab, screenshots of the steps and a popup looked right. Not checked: real hover in a live browser, phone layout, the SCLIP/other tabs' decks beyond load.
- 9 Dec (after the handoff commit): **MVFA-AD** added as a medical-domain extra pick (CVPR 2024 Highlight, Huang et al.; official code MIT, checkpoints and preprocessed BMAD datasets on Google Drive; ViT-L/14 frozen, small adapters, 6 datasets). Tabs "MVFA-AD (medical)" (story, 10-step traced walkthrough, 8 parameter cards with deep explanations, plan) and "MVFA paper" (reader with 48 vocabulary terms) added after ClearCLIP. PDF in `papers/MVFA-AD (CVPR 2024).pdf`. Not run by us. Code findings worth re-checking before quoting: checkpoint chosen by best test-set result (`train_few.py`), branch weights hard-coded 0.5/0.5 with min-max scaling over the test set, γ mix 0.8/0.1/0.1 vs paper 0.1, LeakyReLU vs ReLU, adapters at all four taps, few-shot image score looks like a mean (paper: max). The page is not yet republished with the final label fixes; see Artifacts.
- Earlier "Paper Shortlist" page version 8 (8 Dec): adds that both papers were run and the measured time/memory. Checked in headless Chrome (overview, TDA, ClearCLIP, plan tabs: no uncaught errors). Not checked: hover tooltips and slideshow controls in a live browser; narrow phone layout. Parts of several tabs still discuss M1/MPS; the ClearCLIP "residual removal" card and the Work plan "Risks" box were not revised; the plan selector still defaults to TDA.
- `AGENTS.md` and the project PDF committed earlier.

## Decisions and reasons
- **TDA** (rank 1): inference only, cheapest, easy to explain, many gaps. **ClearCLIP** (rank 2): more visual and close to the Transformer lecture, but heavier setup and awkward KNN/random baselines. SCLIP and PatchCore remain further backups.
- Run experiments on the NVIDIA laptop (confirmed by the user 5 Dec; it worked: both papers run in minutes on 6 GB). The Mac stays for writing; no Mac port of TDA or ClearCLIP was made.
- Keep upstream clones out of git (`external/`) and keep our changes (patches, configs) under `tda/` and `clearclip/`, so the vanilla code stays identifiable.
- The only change to vanilla code so far is guarding `wandb.log` in TDA (`tda/patches/wandb-optional.patch`). ClearCLIP runs unmodified through our configs.
- Page UI: definitions show on hover/tap, not in a side column (user asked). Glossary CSS class is `.gterm` because `.gl` is the chart grid-line class.

## Dead ends
- Artifact tool refuses an in-place republish until every line of the live file has been Read (about 110k tokens for this page). Workaround used: published the same file as a new artifact. Read the file in chunks of about 200 lines if the original URL must be updated.
- Raw `pdftotext -layout` of two-column papers is unusable; plain `pdftotext` plus the merge rules in `.handoff/build/build.py` is what works (page headers, figure labels and table cells dropped, captions kept, equations replaced by hand-written blocks).
- Margin side notes for vocabulary: overlapped and the user preferred hover; removed.
- BoostAdapter (NeurIPS 2024), HILTTA (TMLR), ATTA (ICLR 2024): wrong venue. ITTA needs a V100. CaFo: code/venue unverifiable. MCM / GL-MCM: likely ineligible.
- Editing the page with macOS `sed` and unescaped newlines fails; use Edit, Python or Artifact `edits`.
- PIL is not installed (crop screenshots with `sips`).
- `numpy==2.0.0` next to `torch==1.13.1` (official ClearCLIP requirements) and newer `yapf` (breaks mmengine 0.8.4 config printing): avoided in `clearclip/requirements.txt`.

## User preferences and corrections
- **Do not commit or push unless asked.** (An unasked commit+push happened earlier.)
- **No AI authorship or co-authorship in commits or PRs** (`AGENTS.md`); this overrides any default attribution lines.
- Explain jargon: assume terms like "CLIP" are unfamiliar. Hover definitions, applied to all papers and to the parameter cards.
- Explain each paper as problem → what it changes → what it improves, with step-by-step diagrams (e.g. what the photo and caption encoders do and what TDA adds).
- Parameter descriptions should be detailed (asked on 30 Nov).
- When something writes files, say concretely where they land (memory note `state-output-locations-concretely`).
- Global `~/.claude/CLAUDE.md`: run the post-mortem skill when the user wraps up.

## Open questions
For the user:
- Which paper: TDA or ClearCLIP (due 9 Dec).

For the instructor (not yet answered, as far as recorded):
- May a paper be shared between projects if the modifications differ?
- What counts as KNN and random baselines outside classification (needed for ClearCLIP segmentation)?
- Is the 15% "paper analysis" the same as the Stage 2/3 deliverables?
- Final deadline 30 Jan (PDF) or 31 Jan (29 Nov lecture)?
- Is a specific review template expected?

## Current state
- **Git history was squashed on 9 Dec at the user's request**: 29 commits became 6 (notes and rules; TDA and ClearCLIP setup; paper copies, notebooks and results; Paper Shortlist page; Kaggle reproductions; MVFA-AD results and output list). File content is identical to the pre-squash HEAD (tree `c5ea12d`), every commit is authored and committed only by Rayyan-Asia, and no commit message carries an AI attribution line (the old root commit had a Co-Authored-By trailer, now gone). Force-pushed to origin/main. Backups: local branch `backup/pre-squash-2026-12-09` and the bundle `../research-repo-backup-2026-12-09.bundle` (outside the repo, 78 MB). Any older commit hash quoted elsewhere refers to the pre-squash history.
- Repository https://github.com/Rayyan-Asia/computer-vision-research is **public** (checked 4 Dec; the user was told). Notion page IDs were removed from this file for that reason.
- Everything in this handoff was committed and pushed to `origin/main` at the user's request on 8 Dec (the commit that contains this file). No running processes or wakeups. The new artifact auto-subscribed this session; nothing depends on it.
- This Mac (checked 8 Dec): `external/TDA` (e697fb0, wandb patch applied), `external/ClearCLIP` (ad68a40), `external/.venv` (3.11, torch 2.15.0, MPS) and data in `external/data/` (Pets, DTD, Caltech101 split file; `dtd_tmp/` leftover 608 MB archive). The Mac does not have the laptop's per-folder `.venvs` or logs. Running TDA here would need the `.cuda()` calls replaced; not done.
- No running processes or wakeups. The session auto-subscribed to the shortlist page on publish; nothing depends on it.

## Research and results
- **Which papers qualify and fit?** Web search plus reading papers/repos. Full tables, effort estimates (TDA ~85–100 h, ClearCLIP/SCLIP ~85–107 h, PatchCore ~90–120 h, SmallCap/ConZIC ~95–130 h, Tip-Adapter ~80–92 h, Depth Anything ~85–118 h) are in `RESEARCH_NOTES.md`. Hours are estimates, not measured; they exclude midterm and extra assignments.
- **Course requirements** (project PDF; course outline; Notion lectures 1, 5, 7 and the 29 Nov Transformers/ViT lecture): see sections 1, 1b, 1c of the notes. Outline weights: analyses 15%, project 35%, assignments 20%, final 30%.
- **Reported paper numbers** (not reproduced by us):
  - TDA: ImageNet RN50 61.35 vs 59.81 zero-shot CLIP; 16 min vs TPT 12 h 50 min; 10-dataset average ViT-B/16 67.53 vs 64.59; OOD average 63.89 vs 59.42. Ablation tables 5 and 6 were read from an extracted summary.
  - ClearCLIP: removing residual and FFN 27.3 → 37.5 mIoU (paper Table 1, verbatim); 5-dataset average 12.6 → 37.5 now confirmed from the repo results image.
  - Per-parameter values and measurements for all papers are on the page cards, each with a source badge (paper / code / unverified).
- **Code findings to re-check before quoting:** TDA `caltech101.yaml` sets positive α = 5.0 vs 2.0 for ImageNet; TDA paper Eq. 4/6 double minus vs code that subtracts; negative-cache mask sign convention not confirmed; TDA normalised entropy maxes near 0.69 in code. SCLIP `logit_scale` 40 is code-only.
- **ClearCLIP code (read 5 Dec, ad68a40):** `configs/base_config.py` ships `model_type='vanilla'` with `ignore_residual=True`; in `open_clip/transformer.py` that gives ordinary q-k attention with residual and FFN removed, so it is neither plain CLIP (`vanilla`, `False`) nor ClearCLIP (`ClearCLIP`, `True`). This corrects the earlier claim (also told to the user) that the default run is plain CLIP. `last_n_layers=1` is a function default. `eval.py` has no command-line config overrides, hence our config files. Dataset configs have empty `data_root`.
- **ClearCLIP reference numbers** (`assets/results.png` in the official repo, Table 2, ViT-B/16, CLIP → ClearCLIP mIoU): VOC20 41.8 → 80.9, Context59 9.2 → 35.9, Stuff 4.4 → 23.9, Cityscapes 5.5 → 30.0, ADE20K 2.1 → 16.7, average 12.6 → 37.5. Not reproduced by us.
- **PatchCore repo:** `amazon-research/...` returns HTTP 301 to `amazon-science/patchcore-inspection` (checked with curl, 4 Dec).
- **Page explanations** (stories, slides, building blocks, parameter deep-dives) come from the assistant's general knowledge, not re-verified against the PDFs. Examples and many diagram numbers are illustrative. Check against the papers before reusing text in the abstract or review.
- **wandb crash (verified 4 Dec on the Mac with wandb 0.31.3; the laptop uses the pinned 0.15.12 and the patch, not tested without it):** with wandb 0.31.3, `wandb.log` without `wandb.init` raises `wandb.errors.errors.Error: You must call wandb.init() before wandb.log()`, so vanilla TDA fails without `--wandb-log` although its README says the flag can be omitted. Not tested with the pinned 0.15.12.
- **Zero-shot numbers:** the runner has no separate zero-shot output; disable both caches (`tda/configs_zeroshot/`). Measured results: see "Measured on 5 Dec".
- **Speed comparison M1 vs RTX 3060:** estimate only (NVIDIA likely 2-4x on 64-view ImageNet variants, smaller gap on batch-size-1 datasets).
- **How heavy is CLIP?** (asked 5 Dec; sizes are general knowledge, not checked): RN50 about 250 MB download, about 100M parameters; ViT-B/16 about 335 MB, about 150M, 2-3x more work per image. **Measured later: fits easily**, at most 350 MB peak allocated on the 6 GB laptop (see "Measured on 5 Dec"). TDA adds no trained network, only a feature cache on CLIP outputs.
- **Caltech101 download:** the data.caltech.edu archive returned HTTP 403 to curl; Pets (792 MB) and DTD (625 MB) links worked.
- **Not measured:** TDA on ImageNet and its variants (64 views per image), ClearCLIP on benchmarks other than VOC20, seeds or variance, Mac speed.

## Links and URLs
Published page
- https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs : "Paper Shortlist" (private)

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
- **Paper Shortlist (current)** · https://claude.ai/artifact/N8mnyKWJRXqxX9rGAzDone · source `.handoff/shortlist.html` · version 8 (id `1796843933-e461`; versions 6 to 8 added the Kaggle notebook links and final result labels; version 5 was), adds a "Contribution idea" and "Hardware" section to the MVFA-AD tab (and the plan's modification text); earlier versions: includes the MVFA-AD tabs and, on the TDA, ClearCLIP, MVFA-AD, SCLIP and PatchCore tabs, a rewritten "Weaknesses and risks" box where each item has a headline, why it is a weakness and a "Why it matters for us" line (format `headline||explanation` in the `weaknesses` arrays; the other tabs keep short bullets). Already current at this handoff, private · has the traced decks and the two paper tabs. To update: edit the source and publish the same `file_path` (keeps this URL).
- **Paper Shortlist (old)** · https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs · version 8, **outdated duplicate**, left in place; ask the user whether to delete it or to overwrite it (needs the full Read, see Dead ends).
- **RESEARCH_NOTES.md** (repo document) · **updated now** (action plan ticked), uncommitted.

## Read first
- `.handoff/build/` : scripts and data that generated the paper-reader tabs and the traced decks (sources of truth are inside `shortlist.html`; these are for regenerating).
- `clearclip/results.md` and `tda/results.md` : the measured numbers (plots: `clearclip/per_class_iou.png`, `clearclip/examples.png`, `tda/accuracy.png`).
- `clearclip/SETUP.md`, `tda/SETUP.md` : how each run was done; the TDA one has the prompt analysis.
- `RESEARCH_NOTES.md` : requirements, gaps and hypothesis ideas for both papers.
- `papers/` : PDFs of both papers (open the real paper before quoting numbers or equations).
- `AGENTS.md` : commit authorship rules.
- `MSAI6330_project.pdf` : the official brief and dates.
- `.handoff/shortlist.html` : only when editing the page (about 220 KB; search it, don't read it whole).

## Kaggle setup and state (9 Dec)
- Account username `rayyanasia`, phone verified. Token is the environment variable `KAGGLE_API_TOKEN` (set in `~/.zshrc`; Claude Code only sees it after a restart). Never print it; check by length only (37 chars).
- Notebooks (private script kernels; sources in `kaggle/<name>/`): https://www.kaggle.com/code/rayyanasia/mvfa-ad-reproduction (MVFA-AD, v1 released-checkpoint tests done, v2 cancelled at 12 h, v3 failed on a URL typo, v4 Brain-only training running), https://www.kaggle.com/code/rayyanasia/clearclip-reproduction (v5 final, v2/v4/v5 valid), https://www.kaggle.com/code/rayyanasia/tda-reproduction (v1 finished), https://www.kaggle.com/code/rayyanasia/dataset-url-probe (CPU probe of dataset links). Pinned official commits: MVFA-AD `a30bf7bb2c51772a36e7be58d3c072be480620fe`, ClearCLIP `ad68a40`, TDA `e697fb0`.
- Useful CLI facts: `kernels output` can fetch a given version (`owner/name/3`) and only matching files (`--file-pattern REGEX --page-size 200`); at most 2 GPU notebooks run at once; there is no cancel command; the status word can lag or mislead (MVFA-AD read RUNNING for hours after it had been cancelled).
- Why the BMAD originals are not used: sources are BraTS2021, BTCV and LiTS, RESC, Kermany OCT2017, RSNA pneumonia, Camelyon16; several need registration. The user chose to finish the run on the authors' processed copy first; originals only if the course requires them (MVFA appendix A holds the rebuild recipe, not read yet).
- Known limits: weekly GPU quota unknown (sources say about 30 h, user heard 40; ask the user for the figure on kaggle.com/code), 12 h per session, Drive downloads can hit quota errors (script skips a failed dataset).
- Session-only cron job `4eb2bc4a` (checks twice an hour, :07 and :37) and background pollers do not survive the session; the cron job should be deleted when MVFA-AD v4 is verified.

## Commands
- Rebuild the paper-reader data (run from `.handoff/build/`; needs `pdftotext`): `pdftotext "../../papers/TDA (CVPR 2024).pdf" tda_raw.txt`, same for ClearCLIP to `cc_raw.txt`, then `python3 finalize.py` (writes `papertxt.json`) and `python3 vocab.py` (writes `vocab.json`). The JSON is embedded in `shortlist.html` as `const PAPERTXT=...;const PVOC=...;` just before the `paper reader tabs` comment, with the code in `reader.js` and `reader.css`; the traced decks are in `trace_decks.js` (also inlined in the page). Raw `.txt` files are not committed.
- Preview and test the page locally (set `OUT` to the session scratchpad):
  ```
  (echo '<!doctype html><meta charset=utf8><body>'; cat .handoff/shortlist.html) > "$OUT/t.html"
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=4000 --enable-logging=stderr --v=0 --dump-dom "file://$OUT/t.html#clearclip" > "$OUT/dom.html" 2> "$OUT/err.txt"; grep -c Uncaught "$OUT/err.txt"
  ```
  Expected: `0`. Use `--screenshot=<file> --window-size=1100,3400` to look at it.
