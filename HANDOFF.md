# Handoff: MSAI6330 project (MVFA-AD)

Last updated: 2026-12-13 02:20 EET · Branch: main · HEAD: d241da4 (plus this file, committed and pushed right after it)

## Instructions for the new session
Read this whole file, then `README.md` and `RESEARCH_NOTES.md`. Check that the repository matches "Current state". Tell the user in a few lines where things stand, then carry on with "Resume here".

## Objectives
- Individual project for Birzeit University MSAI6330 Computer Vision (master's). Paper: **MVFA-AD** (Huang, Jiang, Feng, Zhang, Wang, Wang; CVPR 2024 Highlight; "Adapting Visual-Language Models for Generalizable Anomaly Detection in Medical Images"). Critically review it, modify it, evaluate against baselines.
- Deadlines (project PDF): **13 Dec 2026** 1-page abstract (written, see Done; submit if not yet submitted); 3 Jan 2027 5-page critical review; 9 Jan 10-minute talk; 30 Jan 8-page report + code + talk (the 29 Nov lecture says 31 Jan; the second Notion lecture note mentions a final on 31 Dec and a first milestone on the 15th, from a garbled transcript: confirm with the instructor). Midterm about 23 Jan, plus two more assignments.
- Hard requirements: a modification is mandatory; at least one measurable hypothesis; KNN and random baselines; experiments in two parts (hyperparameter analysis, then design change); AI use declared (tool name and version, purpose, extent, how verified); reports use the CVPR template; page limits exclude references.
- Lecture (second Notion note of the unsupervised-learning lecture): all proposals are acceptable and are only a starting point; the instructor comments only if there is a big problem; the paper must have code, pretrained models and data; the **contribution can change after the proposal, the paper cannot change after the first presentation** (a seminar on the paper itself, no deep math foundations, stop at 10 minutes); the second presentation covers contribution and results.

## Resume here
1. Ask the user whether the abstract is submitted (due 13 Dec) and for the remaining Kaggle weekly GPU quota.
2. Plan week 3 of the work plan (page tab "Work plan"): fix the evaluation protocol (held-out validation split instead of test-set checkpoint choice, several seeds), add the KNN baseline (nearest-normal distance on frozen CLIP patch features) and the random baseline, start on the cheapest dataset (OCT17, about 0.8 h per training on a T4).
3. Fix **one measurable hypothesis** before the 3 Jan review. Candidates, none committed: **LoRA and QLoRA on the CLIP encoder (user ideas, 19 Dec: experimental, to try both later; details in `RESEARCH_NOTES.md` section 6)**; test-set selection inflates image AUC by at least 1 point; a newer or medical backbone (with a size-matched control) beats CLIP; hyperparameters (adapter placement and size, γ, shots, epochs). The user wants the proposal generic, not locked to one modification.
4. Read the code against the paper for the critical review; re-check the "code findings" below before quoting.

## Done
- 29 Nov to 12 Dec: paper search (TDA, ClearCLIP and others), then MVFA-AD chosen. All non-MVFA-AD material was removed on 13 Dec (see Current state).
- Kaggle reproduction of MVFA-AD (verified from logs, one run each): see Research and results.
- **Proposal abstract written and formatted:** `proposal/1255301 Computer Vision Proposal.docx` (user's own docx with header: name, student ID, instructor). One page was checked only by an approximate Chrome render (not by Word); open it in Word to confirm. Contents: paper details; problem and motivation; main idea and contributions; reproduction status (AI-assisted); initial limitations; initial modification ideas (backbone swap, validation-split selection plus seeds, hyperparameters, KNN and random baselines). Corrections made to the user's draft: real paper title, test-time two-branch description, only Brain was trained from scratch, "modality", "CT".
- **Explainer page ("Paper Shortlist", private artifact, version 21)** now covers MVFA-AD only: tabs Overview, MVFA-AD (medical), MVFA paper (reader with the 21 original figures and tables), Work plan (rewritten for MVFA-AD, same PDF dates), Glossary. The MVFA-AD tab has the reproduction, an "Architecture at a glance" section (two diagrams based on Figure 2 of the paper: training; test time with text branch and memory branch), the story, walkthrough, building blocks, parameter cards, the backbone-swap direction and hardware notes. Tested in headless Chrome: no script errors, MVFA-AD, Plan and Overview tabs screenshotted.
- Proposal tab removed from the page, and the standalone diagram artifact deleted (its diagrams live in the page).
- Repository reorganised: new `README.md`, rewritten `RESEARCH_NOTES.md`, `kaggle/BLOCKERS.md`, `kaggle/OUTPUTS.md`, `papers/README.md`, `.gitignore`; `.handoff/build/` trimmed to MVFA-AD (`finalize_mv.py` and `build.py` compile; `finalize_mv.py` not re-run).
- Git history: every commit is authored and committed by Rayyan-Asia and none mentions Claude, Anthropic or Co-Authored-By (scan of all refs on 13 Dec). The pre-squash backup branch that held an old Claude trailer was deleted and the repository garbage-collected.

## Decisions and reasons
- **MVFA-AD** is the paper (user decision, 9 to 12 Dec). Reasons: medical domain, frozen CLIP plus small adapters, official code (MIT), released checkpoints, public benchmark data, fits 6 GB, and a lot of room to experiment.
- Contribution kept generic in the proposal ("possible directions"): base model, hyperparameters and training setup, evaluation protocol, architecture, with KNN and random baselines.
- Run experiments on the NVIDIA laptop or Kaggle/Colab, not the Mac (`adapter.py` hard-codes `.to('cuda')`).
- Reproductions use verbatim official code at the pinned commit `a30bf7b`; only data, environment and wrappers outside the repo are added.
- Page wording: plain, concise; definitions show on hover; glossary class is `.gterm`.

## Dead ends
- Downloading MVFA-AD version 2's output by CLI: datasets were stored inside the saved output (20,000+ files); HTTP 429 and connection resets. Keep data in `/tmp` on Kaggle. The full pipeline (12 trainings) does not fit one 12 h session.
- Kaggle allows only 2 GPU notebooks at once; no cancel command; the CLI status can lag or mislead (RUNNING for hours after cancellation).
- `pdftotext -bbox` and `-bbox-layout` crash on the MVFA PDF; figure crop coordinates were read from 100 dpi page renders. PIL is not installed (crop with `sips`).
- Artifact in-place republish of an artifact not published or read in the conversation is refused; the refusal returns the live version, which counts as the read. Publish the same `file_path` afterwards.
- The live artifact file saved by the platform carries a wrapper (`<!doctype html>...<body>` first line and `</body></html>` last line); strip it from the local source (done: `.handoff/shortlist.html` has none).
- Editing the page with macOS `sed` and unescaped newlines fails; use Python, Edit or Artifact `edits`. On the page: `</style>` appears twice in a wrapped file, and the global `figure{max-width:440px}` CSS squashes new figures unless overridden (`.arch figure`).
- Claude Code's shell blocked `rm -rf` and `git rm` of the removed folders twice; the user ran the deletion themselves with `!`. A Word AppleScript page-count attempt failed (open the docx in Word manually).
- Zero-shot numbers in the paper differ from the README (Liver 76.24 against 81.18): the authors' own discrepancy.

## User preferences and corrections
- **Do not commit or push unless asked** (asked explicitly for the commits so far).
- **No AI authorship or co-authorship in commits or PRs** (`AGENTS.md`), even when a session reminder asks for attribution lines. Verified clean on 13 Dec.
- Explain jargon (assume "CLIP" is unfamiliar); concise, plain, "straight to the point" wording; explain with problem, change, improvement and step-by-step diagrams; say concretely where files land.
- Keep private details out of the public repository where possible; the repo is public (the pushed docx header has the student ID and instructor's name, pushed at the user's request).
- Global `~/.claude/CLAUDE.md`: run the post-mortem skill when the user wraps up.

## Open questions
For the user: whether the abstract has been submitted; Kaggle GPU quota left; whether to delete the old duplicate "Paper Shortlist" page (it still holds every candidate paper); whether `kaggle/mvfa/output_v2/` (5.7 GB) can go once its checkpoints are copied elsewhere; whether to delete `../research-repo-backup-2026-12-09.bundle` (outside the repo, still contains the old history with the Claude trailer).
For the instructor: what counts as KNN and random baselines for anomaly detection; whether the 15% paper analysis is the same as Stage 2/3; 30 or 31 Jan (and the Dec 31 mention); whether a review template is expected.

## Current state
- Branch `main`, all work committed and pushed (HEAD `d241da4` plus the handoff commit). Nothing running; no scheduled jobs.
- Repository https://github.com/Rayyan-Asia/computer-vision-research is **public**.
- Local only, git-ignored: our Brain checkpoint `kaggle/mvfa/output_v4/few-shot_Brain.pth`, and `kaggle/mvfa/output_v2/` (partial download of the cancelled run, 5.7 GB, holds the only copy of its few-shot adapter checkpoints, probably five finished trainings plus a partial ChestXray). `.handoff/build/__pycache__` and `mv_raw.txt` are ignored.
- Kaggle: username `rayyanasia`, phone verified; token in env var `KAGGLE_API_TOKEN` (in `~/.zshrc`; Claude Code sees it only if set before launch). Never print it. Sources in `kaggle/mvfa/`.
- Layout is described in `README.md`.

## Research and results
### Reproduction on Kaggle (Tesla T4, official code `MediaBrain-SJTU/MVFA-AD` at `a30bf7b`, no file edited; values read from logs; details `mvfa/results.md`)
- **Released checkpoints, test only:** few-shot (K = 4) average image / pixel AUC 88.96 / 98.65, zero-shot 82.24 / 92.68; within 0.05 of the README "Implementation" column everywhere. Per dataset few-shot image AUC: HIS 82.71, ChestXray 81.95, OCT17 99.38, Brain 92.31, Liver 81.18, RESC 96.23. Peak GPU memory 3,267 MB; 23 min (few-shot) and 21 min (zero-shot) for the six tests.
- **Brain trained from scratch** (notebook v4, few-shot): 92.04 / 96.97 against README 92.31 / 97.30 and paper 92.44 / 97.30; 3.3 h (11,774 s) for 50 epochs, peak 4,716 MB; test 244 s. The kept checkpoint is the epoch with the best **test** score (epoch 2: 92.04); the last epoch scored 90.25 / 96.79; image AUC ranged 87.75 to 92.32 over the 50 epochs. So test-set selection adds about 1.8 image points here (one run, size not established).
- Most of each epoch is the evaluation on the test set (about 235 s).
- **Estimates, not measured:** other few-shot trainings Liver 1.8 h, HIS 1.3 h, RESC 1.7 h, OCT17 0.8 h, ChestXray about 10 h; zero-shot larger.
- The six checkpoint files in cancelled v2 do not prove six finished trainings (saved at every improving epoch).

### Code findings to re-check before quoting
Checkpoint chosen by best test-set result (`train_few.py`); branch weights fixed 0.5/0.5 with min-max scaling over the test set; residual mix 0.8/0.1/0.1 in code against γ = 0.1 in the paper; LeakyReLU against ReLU; adapters at all four taps (ViT-L/14 layers 6/12/18/24); few-shot image score looks like a mean (paper: max); ViT-L-14-336 weights run at 240 px; `adapter.py` hard-codes `.to('cuda')` and `torch.load` has no `map_location`.

### Architecture (Figure 2 of the paper, viewed from our crop; on the page)
Frozen CLIP image encoder in four stages; trainable adapters after stages 1 to 3 and a projector after stage 4; adapted features are added back into the stream; each level's features are matched against frozen text-encoder features for "normal" / "abnormal" prompts, aligned with the lesion mask and the normal/abnormal label. Test time: zero-shot branch (patch features against text) and few-shot branch (nearest-neighbour search against a memory bank of the 4 normal reference images) combined by a two-branch ensemble into a pixel anomaly map (AS) and an image score (AC).

### Contribution idea: backbone swap (untested; facts from general knowledge and one web search)
Swap OpenAI CLIP for a newer or medical CLIP (BiomedCLIP first), keep adapters and the two-branch test, add an OpenAI ViT-B/16 size-matched control and a training-data overlap check. BiomedCLIP 2023 (arXiv 2303.00915), UniMed-CLIP late 2024 (arXiv 2412.10372), MedSigLIP 2025 (unchecked), MedCLIP/PubMedCLIP/CONCH 2021-2023 (memory). No number found for any medical CLIP on this task; published zero-shot classification rankings conflict (UniMed-CLIP's own paper 61.63% against BiomedCLIP 49.02% over 21 datasets; a third-party paper has BiomedCLIP 91.95% against UniMed-CLIP 74.59% on four others); a pediatric X-ray study found BiomedCLIP failing on one finding (AUC 0.26). The MVFA paper notes MedCLIP's ChestXray strength comes from training-data overlap. Code is tied to OpenAI ViT-L/14 (1024-wide, 24 layers, taps 6/12/18/24, weight file, tokenizer). Unread lead: arXiv 2411.09310.

### Contribution idea: LoRA (user idea 19 Dec, untested; reasoning from general knowledge)
Low-rank (LoRA) updates on the frozen CLIP image encoder (attention projections, last few or all blocks), next to or instead of MVFA's adapters. Variables: layers and matrices, rank and alpha, adapters against LoRA against both at matched parameter count. Risks: overfitting with 4 shots; higher training memory than the current 4.7 GB (gradients through encoder blocks); no reuse of released checkpoints; the old pinned PyTorch stack may block `peft` (a manual LoRA layer is the fallback). Use the same validation-split selection and seeds as the other runs. Nothing has been run.

### Contribution idea: QLoRA (user idea 19 Dec, untested; to try together with LoRA)
LoRA with the frozen CLIP weights stored in 4-bit (NF4). Compare adapters only, LoRA and QLoRA on the same datasets, seeds and validation-split protocol, measuring AUC, GPU memory and time. Memory is not our main limit (4.7 GB peak; time is), so the saving may be small, and 4-bit weights may hurt patch features. QLoRA is designed for language models, so this is an experiment. Needs `bitsandbytes` (CUDA) and `peft`, which may not install on the official repo's old pinned stack: check on Kaggle first. Nothing has been run.

### Hardware
Test runs fit the 6 GB RTX 3060 (3.3 GB); Brain training peaked at 4.7 GB (little headroom). The authors used one RTX 3090. Time, not memory, is the constraint: Kaggle sessions are capped at 12 h and there is a weekly GPU quota (about 30 h from sources, the user heard 40, unconfirmed).

## Links and URLs
Published pages
- https://claude.ai/artifact/N8mnyKWJRXqxX9rGAzDone : "Paper Shortlist" (current, private, version 21)
- https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs : "Paper Shortlist" (old duplicate, outdated, still lists the other candidate papers)

Kaggle
- https://www.kaggle.com/code/rayyanasia/mvfa-ad-reproduction : MVFA-AD notebook (private)

Repository
- https://github.com/Rayyan-Asia/computer-vision-research.git

MVFA-AD and medical models
- https://github.com/MediaBrain-SJTU/MVFA-AD : official code (MIT)
- https://openaccess.thecvf.com/content/CVPR2024/html/Huang_Adapting_Visual-Language_Models_for_Generalizable_Anomaly_Detection_in_Medical_Images_CVPR_2024_paper.html : paper
- https://arxiv.org/abs/2403.12570 : arXiv
- https://github.com/DorisBao/BMAD : benchmark and original data sources
- https://openaipublic.azureedge.net/clip/models/3035c92b350959924f9f00213499208652fc7ea050643e8b385c2dac08641f02/ViT-L-14-336px.pt : CLIP weights
- https://arxiv.org/pdf/2303.00915v3 : BiomedCLIP
- https://www.alphaxiv.org/abs/2412.10372 : UniMed-CLIP
- https://arxiv.org/pdf/2604.11197 : MedP-CLIP
- https://arxiv.org/pdf/2411.09310 : zero-shot anomaly detection with CLIP in medical imaging (unread)
- https://arxiv.org/pdf/2503.06661 : AA-CLIP
- https://pmc.ncbi.nlm.nih.gov/articles/PMC12898130/ : BiomedCLIP on pediatric radiographs
- https://openaccess.thecvf.com/content/CVPR2023/html/Jeong_WinCLIP_Zero-Few-Shot_Anomaly_Classification_and_Segmentation_CVPR_2023_paper.html : WinCLIP (related work)
- https://arxiv.org/abs/2106.08265 : PatchCore (related work and KNN-style baseline idea)

Course
- https://app.notion.com/p/Lecture-10-434950ffbed380c68b2cc1ddf1b1cd7c : Notion lecture 10 notes (proposal Q&A, unsupervised learning). Read through the Notion API with page id `434950ff-bed3-80c6-8b2c-c1ddf1b1cd7c`; transcripts via `include_transcript` are garbled machine translation.

## Artifacts
- **Paper Shortlist (current)** · https://claude.ai/artifact/N8mnyKWJRXqxX9rGAzDone · source `.handoff/shortlist.html` (no platform wrapper) · version 21 (id `1797120597-5365`), private · MVFA-AD-only explainer, checked live on 13 Dec: it equals what was published, no outside edits · **already current**. To update: publish the same file path, or pass the URL; read the live version first (a refused publish returns it). Source for the paper-reader data: `.handoff/build/`.
- **Paper Shortlist (old)** · https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs · outdated duplicate · left in place (see Open questions).
- Deleted at the user's request: the standalone "MVFA-AD architecture explained" page (its two diagrams are now in the Paper Shortlist MVFA-AD tab).
- **Proposal docx** (not an artifact): `proposal/1255301 Computer Vision Proposal.docx`.

## Read first
- `README.md` : repository map.
- `RESEARCH_NOTES.md` : course requirements, why this paper, code findings, directions, action plan.
- `mvfa/results.md` : verified reproduction numbers.
- `kaggle/BLOCKERS.md` and `kaggle/OUTPUTS.md` : what went wrong on Kaggle and which outputs to trust.
- `AGENTS.md` : commit authorship rules. `MSAI6330_project.pdf` : brief and dates.
- `.handoff/shortlist.html` : only when editing the page (very large, 3.4 MB; search it).

## Commands
- Kaggle: `$K kernels status|output|push` (`push -p kaggle/mvfa`); `output owner/name/VERSION -p DIR --file-pattern REGEX --page-size 200` fetches a specific version and only matching files.
- Rebuild the MVFA paper-reader data (from `.handoff/build/`, needs `pdftotext`): `pdftotext "../../papers/MVFA-AD (CVPR 2024).pdf" mv_raw.txt`, then `python3 finalize_mv.py`, `vocab_mv.py`, then `python3 add_mvfa_figures.py` to restore the embedded figure images.
- Preview and test the page locally (set `OUT` to a scratch folder):
  ```
  (echo '<!doctype html><meta charset=utf8><body>'; cat .handoff/shortlist.html) > "$OUT/t.html"
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=4000 --enable-logging=stderr --v=0 --dump-dom "file://$OUT/t.html#mvfa" > "$OUT/dom.html" 2> "$OUT/err.txt"; grep -c Uncaught "$OUT/err.txt"
  ```
  Expected: `0`. Use `--screenshot=<file> --window-size=1100,4200` to look at it, and `sips --cropToHeightWidth H W --cropOffset top left` to crop.
- Read the proposal docx as text: `pandoc "proposal/1255301 Computer Vision Proposal.docx" -t plain`.
