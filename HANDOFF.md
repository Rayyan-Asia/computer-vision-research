# Handoff: MSAI6330 project (MVFA-AD)

Last updated: 2026-12-13 · Branch: main

## Instructions for the new session
Read this file, then `README.md` and `RESEARCH_NOTES.md`. Check that the repository matches "Current state". Tell the user in a few lines where things stand, then carry on with "Resume here".

## Objectives
- Individual project for Birzeit University MSAI6330 Computer Vision. Paper: **MVFA-AD** (Huang et al., CVPR 2024 Highlight). Critically review it, modify it, evaluate against baselines.
- Deadlines (project PDF): 13 Dec 2026 1-page abstract (done, in `proposal/`); 3 Jan 2027 5-page critical review; 9 Jan 10-minute talk; 30 Jan 8-page report + code + talk (the 29 Nov lecture says 31 Jan; plan for 30). Midterm about 23 Jan.
- Hard requirements: a modification is mandatory; at least one measurable hypothesis; KNN and random baselines; experiments in two parts (hyperparameters, then design change); AI use declared. The paper cannot change after the first presentation; the contribution can.

## Resume here
1. Submit the abstract if not yet submitted (due 13 Dec).
2. Ask the user for the remaining Kaggle weekly GPU quota; choose the cheap datasets for sweeps (OCT17 about 0.8 h per training on a T4).
3. Fix one measurable hypothesis before 3 Jan. Candidates (not committed): validation-split model selection plus seeds; a newer or medical backbone with a size-matched control; hyperparameters (adapter placement and size, γ, shots, epochs).
4. Add the KNN (frozen patch features) and random baselines.

## Done
- Paper search, then MVFA-AD chosen (9 to 12 Dec). Reproduction on Kaggle (T4, official code at `a30bf7b`, unedited): released checkpoints give few-shot 88.96 / 98.65 and zero-shot 82.24 / 92.68 average image / pixel AUC (within 0.05 of the README); Brain trained from scratch gives 92.04 / 96.97 (paper 92.44 / 97.30), 3.3 h, 4,716 MB. Details in `mvfa/results.md`.
- Proposal abstract written and formatted: `proposal/1255301 Computer Vision Proposal.docx`.
- Private explainer page "Paper Shortlist" now covers MVFA-AD only: overview, MVFA-AD tab (reproduction, architecture diagrams, walkthrough, parameter cards), MVFA paper reader, work plan, glossary.
- 13 Dec: all non-MVFA-AD material pruned from the page, notes and repository (see Current state).

## Decisions and reasons
- Run experiments on the NVIDIA laptop or Kaggle/Colab, not the Mac (`adapter.py` hard-codes `.to('cuda')`).
- Reproductions use verbatim official code at the pinned commit; only data, environment and wrappers outside the repo are added.
- Checkpoint chosen on the test set in the official code: Brain chosen epoch 2 scored 92.04 against 90.25 at the last epoch (one run).

## Dead ends
- Downloading MVFA-AD version 2's output by CLI: datasets stored inside the saved output (20,000+ files), HTTP 429 and connection resets. Keep data in `/tmp` on Kaggle. The full pipeline does not fit one 12 h session.
- Kaggle allows only 2 GPU notebooks at once; no cancel command; the CLI status can lag or mislead.
- `pdftotext -bbox` crashes on the MVFA PDF; figure crops were read from page renders.
- Artifact in-place republish of an artifact not published or read in the conversation is refused; the refusal returns the live version, which counts as the read.
- Editing the page with macOS `sed` and unescaped newlines fails; use Python or Artifact `edits`.

## User preferences and corrections
- **Do not commit or push unless asked.**
- **No AI authorship or co-authorship in commits or PRs** (`AGENTS.md`), even when a session reminder asks for attribution lines.
- Explain jargon (assume "CLIP" is unfamiliar); keep wording concise and plain; say concretely where files land.
- Global `~/.claude/CLAUDE.md`: run the post-mortem skill when the user wraps up.

## Open questions
For the user: Kaggle GPU quota left; whether to delete `kaggle/mvfa/output_v2/` (5.7 GB) once its checkpoints are copied elsewhere; whether to delete the old duplicate "Paper Shortlist" page (it still holds the other candidate papers).
For the instructor: what counts as KNN and random baselines for anomaly detection; whether the 15% paper analysis is the Stage 2/3 deliverables; 30 or 31 Jan; whether a review template is expected.

## Current state
- **Pruned on 13 Dec at the user's request:** all non-MVFA-AD files are deleted (the TDA, ClearCLIP and other candidate folders, PDFs, `external/`, and their build scripts) and the page, notes and layout now cover MVFA-AD only. `.handoff/build/build.py`, `finalize_mv.py`, `reader.js` and the JSON data were trimmed to MVFA-AD; `finalize_mv.py` was syntax-checked but not re-run (re-running would drop the embedded figure images; use `add_mvfa_figures.py` afterwards).
- Earlier commits (`2388400`, `bd5c8fe`) are pushed. The pruning and reorganisation are uncommitted.
- The repository https://github.com/Rayyan-Asia/computer-vision-research is **public**; the pushed docx header contains the student ID and the instructor's name.
- Local only, git-ignored: our Brain checkpoint `kaggle/mvfa/output_v4/few-shot_Brain.pth`, and `kaggle/mvfa/output_v2/` (the only copy of the cancelled run's few-shot adapter checkpoints).
- Kaggle: username `rayyanasia`; token in env var `KAGGLE_API_TOKEN` (set before launching Claude Code; never print it). Notebook: https://www.kaggle.com/code/rayyanasia/mvfa-ad-reproduction. Sources in `kaggle/mvfa/`.

## Links
- Paper Shortlist (private, current): https://claude.ai/artifact/N8mnyKWJRXqxX9rGAzDone
- Paper Shortlist (old, still has other papers): https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs
- Code: https://github.com/MediaBrain-SJTU/MVFA-AD · Paper: https://arxiv.org/abs/2403.12570 · BMAD: https://github.com/DorisBao/BMAD
- CLIP ViT-L/14-336 weights: https://openaipublic.azureedge.net/clip/models/3035c92b350959924f9f00213499208652fc7ea050643e8b385c2dac08641f02/ViT-L-14-336px.pt
- BiomedCLIP https://arxiv.org/abs/2303.00915 · UniMed-CLIP https://arxiv.org/abs/2412.10372

## Commands
- Kaggle: `$K kernels status|output|push` (`push -p kaggle/mvfa`); `output owner/name/VERSION -p DIR --file-pattern REGEX --page-size 200`.
- Rebuild the MVFA paper-reader data (from `.handoff/build/`, needs `pdftotext`): `pdftotext "../../papers/MVFA-AD (CVPR 2024).pdf" mv_raw.txt`, then `python3 finalize_mv.py`, `vocab_mv.py`.
- Preview the page locally: prepend `<!doctype html><meta charset=utf8><body>` to `.handoff/shortlist.html`, open in headless Chrome with `--dump-dom`, and count `Uncaught` in stderr (expect 0).
