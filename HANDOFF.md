# Handoff: MSAI6330 project, TDA reproduction

Last updated: 2026-12-05 (morning) · Branch: main · Previous commit: c5b7409 (this handoff is committed on top) · next session runs on the NVIDIA laptop (RTX 3060 6 GB)

## Instructions for the new session
Read this whole file, then the files under "Read first". Check that the repository matches "Current state" (it may have changed since). Tell the user in a few lines where things stand, then carry on with "Resume here".

## Objectives
- Individual project for Birzeit University MSAI6330 Computer Vision (master's). Pick a CVPR/ICCV/ECCV paper (2022–2026) that is simple, interesting, has official code and a public dataset, and runs on modest hardware (originally an Apple M1 Pro 16 GB or free Colab; an NVIDIA RTX 3060 6 GB laptop is now also available). Then critically review it, modify it, and evaluate against baselines.
- Deadlines (project PDF): **13 Dec 2026** 1-page abstract (CVPR template); 3 Jan 2027 5-page critical review; 9 Jan 10-minute talk; 30 Jan 8-page report + code + talk. The 29 Nov lecture says 31 Jan for the last one; plan for 30. Midterm about 23 Jan, plus two more assignments.
- Hard requirements: a modification is mandatory (evaluation alone is not enough); at least one measurable hypothesis; KNN and random baselines; experiments in two parts (hyperparameter analysis, then design change); AI use declared (tool name and version, purpose, extent, how verified).

## Resume here
Paper chosen: **TDA**. Goal now: run the vanilla official code, then improve it.

1. On the NVIDIA laptop: `git pull` (or clone), then follow `tda/SETUP.md`. The steps are untested there and its operating system is not recorded; ask only if a command depends on it. Data, CLIP weights and the `external/` clone must be set up fresh there.
2. Run Oxford Pets and DTD with RN50, TDA and zero-shot. Expected from the official README: Pets 82.97 zero-shot / 86.18 TDA; DTD 40.37 / 43.74. Record accuracy, wall-clock time, progress-bar images per second, peak GPU memory and library versions, and save them in the repo (for example `tda/results.md`).
3. Use the measured speed to decide which further datasets to run (Caltech101 next; ImageNet variants use 64 views per image).
4. Pick one gap and one measurable hypothesis. Candidate on file: a calibrated cache-eviction rule raises accuracy by at least 1 point on a class-imbalanced stream at equal cache size (untested).
5. Draft the 1-page abstract (drafted 9 Dec, submitted 12 Dec, due 13 Dec).

## In progress
TDA has not been run on any machine yet. No accuracy, time or memory has been measured.

## Done
- TDA chosen by the user (4 Dec). On 5 Dec the user confirmed running it on the RTX 3060 laptop; no Mac port was made.
- `tda/` added: `SETUP.md`, `patches/wandb-optional.patch`, `configs_zeroshot/` (Pets, DTD, Caltech101 with both caches disabled). Patch verified to apply to commit e697fb0 and the patched file compiles. The zero-shot configs and setup commands have not been run.
- `RESEARCH_NOTES.md`: ranked topics, effort, lecture requirements; now records the TDA decision. Its action-plan checklist still mentions M1/Colab.
- `AGENTS.md` and the project PDF committed earlier.
- "Paper Shortlist" page version 6 (TDA marked as chosen, feasibility step now points to the NVIDIA laptop). Checked in headless Chrome: overview, TDA and plan tabs render with no uncaught errors. Not checked: hover tooltips and slideshow controls in a live browser; narrow phone layout. The TDA tab's weaknesses and resources boxes still discuss M1/MPS porting.
- Commits up to c5b7409 pushed. 5 Dec: answered questions on hardware load and the CLIP model; updated this handoff and the action plan in `RESEARCH_NOTES.md`.

## Decisions and reasons
- **TDA** (rank 1): inference only, cheapest, easy to explain, many gaps. Backups: ClearCLIP/SCLIP, then PatchCore. Full ranking in `RESEARCH_NOTES.md`.
- Run experiments on the NVIDIA laptop (confirmed by the user 5 Dec): the official code is CUDA-only, sweeps are repeated often, and the RTX 3060 can use the authors' PyTorch 1.12.1 / CUDA 11.3 stack. A Mac port was offered and not taken up. Speed advantage is an estimate, not measured.
- Keep the upstream clone out of git (`external/`) and store our changes as patches under `tda/`, so the vanilla code stays identifiable.
- The only change to vanilla code so far is guarding `wandb.log`.
- Page UI: definitions show on hover/tap, not in a side column (user asked). Glossary CSS class is `.gterm` because `.gl` is the chart grid-line class.

## Dead ends
- Margin side notes for vocabulary: overlapped and the user preferred hover; removed.
- BoostAdapter (NeurIPS 2024), HILTTA (TMLR), ATTA (ICLR 2024): wrong venue. ITTA needs a V100. CaFo: code/venue unverifiable. MCM / GL-MCM: likely ineligible.
- Editing the page with macOS `sed` and unescaped newlines fails; use Edit, Python or Artifact `edits`.
- PIL is not installed (crop screenshots with `sips`).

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
- Operating system of the NVIDIA laptop (not recorded).
For the instructor (not yet answered, as far as recorded):
- What counts as KNN and random baselines outside classification?
- Is the 15% "paper analysis" the same as the Stage 2/3 deliverables?
- Final deadline 30 Jan (PDF) or 31 Jan (29 Nov lecture)?
- Is a specific review template expected?

## Current state
- Repository https://github.com/Rayyan-Asia/computer-vision-research is **public** (checked 4 Dec; the user was told). Notion page IDs were removed from this file for that reason.
- `main` holds the notes, this handoff, `.handoff/shortlist.html` and `tda/`. Nothing else uncommitted after the handoff commit.
- Not in git (`external/` is ignored), Mac only: TDA clone at `external/TDA` (at e697fb0, wandb patch applied, checked 5 Dec), Python env `external/.venv` (3.11, torch 2.15.0, torchvision 0.29.2, MPS available), and Oxford Pets, DTD and the Caltech101 split file in `external/data/` (`dtd_tmp/` holds a leftover 608 MB archive). DTD and Pets download/extract reported OK; contents not otherwise validated. No `~/.cache/clip` on the Mac.
- Running on the Mac would also need the `.cuda()` calls in `utils.py` and `tda_runner.py` replaced with a device switch, the device passed to `clip.load`, and cache values cast to the CLIP weight dtype (not done).
- No running processes or wakeups. The session auto-subscribed to the shortlist page on publish; nothing depends on it.

## Research and results
- **Which papers qualify and fit?** Web search plus reading papers/repos. Full tables, effort estimates (TDA ~85–100 h, ClearCLIP/SCLIP ~85–107 h, PatchCore ~90–120 h, SmallCap/ConZIC ~95–130 h, Tip-Adapter ~80–92 h, Depth Anything ~85–118 h) are in `RESEARCH_NOTES.md`. Hours are estimates, not measured; they exclude midterm and extra assignments.
- **Course requirements** (project PDF; course outline; Notion lectures 1, 5, 7 and the 29 Nov Transformers/ViT lecture): see sections 1, 1b, 1c of the notes. Outline weights: analyses 15%, project 35%, assignments 20%, final 30%.
- **Reported paper numbers** (not reproduced by us):
  - TDA: ImageNet RN50 61.35 vs 59.81 zero-shot CLIP; 16 min vs TPT 12 h 50 min; 10-dataset average ViT-B/16 67.53 vs 64.59; OOD average 63.89 vs 59.42. Ablation tables 5 and 6 were read from an extracted summary.
  - ClearCLIP: removing residual and FFN 27.3 → 37.5 mIoU (paper Table 1, verbatim); 5-dataset average 12.6 → 37.5 is from an extracted summary.
  - Per-parameter values and measurements for all papers are on the page cards, each with a source badge (paper / code / unverified).
- **Code findings to re-check before quoting:** TDA `caltech101.yaml` sets positive α = 5.0 vs 2.0 for ImageNet; TDA paper Eq. 4/6 double minus vs code that subtracts; negative-cache mask sign convention not confirmed; TDA normalised entropy maxes near 0.69 in code. ClearCLIP base config ships `model_type=vanilla`. SCLIP `logit_scale` 40 is code-only.
- **PatchCore repo:** `amazon-research/...` returns HTTP 301 to `amazon-science/patchcore-inspection` (checked with curl, 4 Dec).
- **Page explanations** (stories, slides, building blocks, parameter deep-dives) come from the assistant's general knowledge, not re-verified against the PDFs. Examples and many diagram numbers are illustrative. Check against the papers before reusing text in the abstract or review.
- **wandb crash (verified 4 Dec):** with wandb 0.31.3, `wandb.log` without `wandb.init` raises `wandb.errors.errors.Error: You must call wandb.init() before wandb.log()`, so vanilla TDA fails without `--wandb-log` although its README says the flag can be omitted. Not tested with the pinned 0.15.12.
- **Zero-shot numbers:** the runner has no separate zero-shot output; disable both caches (`tda/configs_zeroshot/`).
- **Speed comparison M1 vs RTX 3060:** estimate only (NVIDIA likely 2-4x on 64-view ImageNet variants, smaller gap on batch-size-1 datasets).
- **How heavy is CLIP?** (asked 5 Dec; answered from general knowledge, not checked): RN50 about 250 MB download, about 100M parameters, about 0.4 GB of full-precision weights; ViT-B/16 about 335 MB, about 150M, about 0.6 GB, 2-3x more work per image. Expected to fit 6 GB at batch size 1; not measured. TDA adds no trained network, only a feature cache on CLIP outputs.
- **Caltech101 download:** the data.caltech.edu archive returned HTTP 403 to curl; Pets (792 MB) and DTD (625 MB) links worked.
- **Not measured:** accuracy, runtime or memory of TDA on any machine.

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
- https://github.com/mc-lan/ClearCLIP · https://github.com/mc-lan/ClearCLIP/tree/main/configs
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
- **Paper Shortlist** · https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs · source `.handoff/shortlist.html` · paper analysis and work plan · **already current** (version 6, id `1796404313-2259`, live version id unchanged on 5 Dec; not republished). To update: read the live version first, edit the source file, publish with that `url`. No doctype wrapper on purpose.
- **RESEARCH_NOTES.md** (repo document) · **updated now** (action plan points to the NVIDIA laptop), committed with this handoff.

## Read first
- `tda/SETUP.md` : how to run vanilla TDA on the NVIDIA laptop and the numbers to compare.
- `RESEARCH_NOTES.md` : requirements, TDA gaps and hypothesis ideas.
- `AGENTS.md` : commit authorship rules.
- `MSAI6330_project.pdf` : the official brief and dates.
- `.handoff/shortlist.html` : only when editing the page (about 220 KB; search it, don't read it whole).

## Commands
- Preview and test the page locally (set `OUT` to the session scratchpad):
  ```
  (echo '<!doctype html><meta charset=utf8><body>'; cat .handoff/shortlist.html) > "$OUT/t.html"
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=4000 --enable-logging=stderr --v=0 --dump-dom "file://$OUT/t.html#tda" > "$OUT/dom.html" 2> "$OUT/err.txt"; grep -c Uncaught "$OUT/err.txt"
  ```
  Expected: `0`. Use `--screenshot=<file> --window-size=1100,3400` to look at it.
