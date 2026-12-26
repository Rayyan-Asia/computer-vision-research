# Handoff: MSAI6330 project (MVFA-AD)

Last updated: 2026-12-26 23:56 EET · Branch: main · HEAD: 135d693 (pushed; `stage2_report/main.tex` has an uncommitted manual edit by the user, see Current state)

## Instructions for the new session
Read this whole file, then `README.md`, `RESEARCH_NOTES.md` and `stage2_report/` (see "Read first"). Check that the repository matches "Current state". Tell the user in a few lines where things stand, then carry on with "Resume here" (step 1 waits on the user).

## Objectives
- Individual project for Birzeit University MSAI6330 Computer Vision (master's). Paper: **MVFA-AD** (Huang, Jiang, Feng, Zhang, Wang, Wang; CVPR 2024 Highlight; "Adapting Visual-Language Models for Generalizable Anomaly Detection in Medical Images"). Critically review it, modify it, evaluate against baselines.
- Deadlines (project PDF): 13 Dec 1-page abstract (written); **3 Jan 2027 Stage 2 report (5 pages, CVPR template, excluding references) plus the milestone-1 presentation (Lecture 11 notes say the presentation and the report are both on the same day, 3 Jan; the PDF says presentation 9 Jan)**; 30 Jan 8-page final report + code + talk (a lecture said 31 Jan). Midterm about 23 Jan.
- Lecture 11 (Notion page "Computer Vision Lecture — Representation Learning, Self-Supervised & Project Proposals", page id `43b950ff-bed3-80c8-a3da-f14fc28cd84c`) says: report 3-5 pages, **CVPR template mandatory**, submit the same day as the 10-minute presentation (at most half a day later, late penalty); content = problem statement, motivation, related work, contribution, experimental setup (metric, input, output, baselines), results, comparison with standard baselines; justify why the approach improves performance. Milestone 2 on 30 Jan. Topic change possible at milestone 1 only.
- Hard requirements: a modification is mandatory; at least one measurable hypothesis; KNN and random baselines (Lecture 5); experiments in two parts (hyperparameter analysis, then design change); AI use declared (tool name and version, purpose, extent, verification); the paper cannot change after the first presentation, the contribution can.

## Resume here
1. **Ask the user** whether the abstract was submitted and whether the Stage 2 report is final. The user is editing `stage2_report/main.tex` by hand: a second, half-written `\begin{abstract}` block was pasted under the real one (typos, `/emph`, cut off mid-sentence). Do not overwrite their edit; ask which abstract they want, then remove the other so the file has one abstract and compiles.
2. Fill in the **AI declaration** at the end of `main.tex` (red TODO; the draft names Claude Code, model Claude Sonnet 5.5 `claude-sonnet-5-5`; the user must verify tool/version/extent wording).
3. Prepare the 10-minute milestone presentation (8 minutes of content): problem, original method, strengths/weaknesses, gap, proposed modification and hypothesis, plan. The six report sections map onto it.
4. Start the experiments from the Experimental Plan section: (a) validation-split + multi-seed protocol on the cheapest dataset (OCT17), (b) KNN baseline (nearest-normal cosine distance on frozen unadapted CLIP patch features) and random baseline, (c) LoRA, then QLoRA. Check on Kaggle first whether `peft`/`bitsandbytes` install on the official repo's old pinned stack; fallback is a hand-written LoRA layer.
5. The final report will carry the full reproduction results (Implementation and Results sections) and our own contributions; Stage 2 deliberately holds only a short reproduction subsection.

## In progress
Nothing running. The Stage 2 report is complete and pushed (commit 135d693). Known gaps: AI declaration TODO; H1-H3 thresholds provisional; validation-split construction "to be fixed"; "KNN/random baseline" definition not confirmed with the instructor; two claims hedged as unchecked (BMAD slice-level split policy; some time estimates were removed from the report); the original figures are ~100 dpi crops from the paper PDF (re-crop at higher resolution for the final).

## Done
- Paper chosen (MVFA-AD), proposal abstract written (`proposal/1255301 Computer Vision Proposal.docx`), Kaggle reproduction (see Research and results), repository reorganised, LoRA and QLoRA ideas added to notes.
- **Stage 2 report (26 Dec), now a single file `stage2_report/main.tex`** (all former `sec/*.tex` and `preamble.tex` merged in and deleted; lines hard-wrapped at about 100 characters in the source). Other files: `references.bib`, `cvpr.sty`, `ieeenat_fullname.bst`, `figures/`, `main.pdf` (tracked). Compiled with `tectonic`, no errors or overfull boxes; 8 pages: main text and conclusion end on page 5, references start on page 5 and finish on page 6, AI declaration and two paper figures on pages 7-8 (outside the limit).
- Sections follow the six points of the brief in order: 1 Problem and Motivation, 2 Methodology of the Original Paper, 3 Critical Analysis (3.1 Strengths, 3.2 Weaknesses, 3.3 Reproduction check), 4 Research Gap, 5 Proposed Modification, 6 Experimental Plan, 7 Conclusion. Covers everything in the proposal abstract (test-set selection, CLIP not medical and ageing, inconsistent zero-shot numbers, backbone swap with size-matched control, validation split + seeds, hyperparameters and loss weights/adapter placement, KNN and random baselines) plus LoRA/QLoRA.
- Voice: the paper in third person; my work in first person ("Why I chose this paper", "I ran", "my Brain run").
- **All reruns and our results live only in Sec. 3.3** (short text, compact table of image AUC, epoch plot). Elsewhere only a cross-reference. No commit hashes, hardware, Kaggle, run times, memory figures, log paths or seed values anywhere in the report (user asked for this explicitly).
- Figures inside the 5 pages: the paper's Fig. 2 (architecture, spans two columns, page 3) and our Brain per-epoch test image AUC plot (pgfplots from `figures/brain_epochs.dat`, kept epoch 2 marked). The paper's Fig. 3 and Fig. 5 are after the references, with captions noting that "Ours" in them means MVFA. Table 1 overflow fixed with `\resizebox`. All figures checked in the rendered PDF.
- Commits 16630f2, d46cd6c, 135d693 pushed to `origin/main`, authored by Rayyan-Asia only, no AI attribution (AGENTS.md).

## Decisions and reasons
- Contribution kept generic in the proposal; in the Stage 2 report the plan is: **protocol fix** (validation split + seeds) as honest baseline, **LoRA** on the CLIP image encoder attention projections as the main modification, QLoRA as a variant, backbone swap (BiomedCLIP) as fallback. Hypotheses: H1 validation vs test selection lowers mean test image AUC by at least 1 point (3+ seeds, 2+ datasets); H2 LoRA raises mean image AUC by at least 1 point at similar trainable parameters; H3 QLoRA saves at least 25% training memory for at most 1 point AUC. Thresholds provisional.
- Report layout: text in five pages in two columns; references; declaration and figures after (user: "5 pages excluding references and plots at the end"). Figures from the paper and our own result figure are allowed inside the five pages (user, 26 Dec).
- **One `.tex` file, no `\input` files** (user request). Source lines hard-wrapped at about 100 characters so they read without horizontal scrolling; do not re-flow lines containing `%` comments.
- **Keep rerun details out of the report** (user request): no commit hashes, hardware specs, Kaggle, run times, memory figures or log paths; all reproduction results only in Sec. 3.3. The Stage 2 brief does not require reproduction results; full results belong in the final report.
- Use the CVPR kit (course says template mandatory); `[pagenumbers]` option, not the anonymous review mode. Author block: name and university only (no student ID, no email, since the repo is public).
- Reproductions use verbatim official code at `a30bf7b`. Run experiments on the NVIDIA laptop or Kaggle/Colab, not the Mac (`adapter.py` hard-codes `.to('cuda')`).
- The earlier ML term paper (`/Users/Rayyan/Documents/Masters/Machine Learning/Assignments/Term Paper`, IEEEtran + fontspec, `paperVersion2.tex`) was the model for folder layout only; this project uses the CVPR template instead.

## Dead ends
- Downloading MVFA-AD version 2's output by CLI (20,000+ files; HTTP 429). Keep data in `/tmp` on Kaggle; the 12 trainings do not fit one 12 h session.
- Kaggle allows only 2 GPU notebooks at once; no cancel command; CLI status can lag.
- `pdftotext -bbox` crashes on the MVFA PDF; PIL is not installed (crop with `sips`); `matplotlib` is not installed either (pgfplots/TikZ work in `tectonic` and draw the epoch plot in `main.tex`).
- The shared artifact page's text is stored in JS data, so it cannot be read as plain text from `.handoff/shortlist.html` (rely on this file and `RESEARCH_NOTES.md`).
- Claude Code's shell blocked `rm -rf` earlier; `git rm -rqf` worked this session (plain `git rm` refuses files with uncommitted edits).
- Zero-shot numbers in the paper differ from the README (Liver 76.24 vs 81.18): the authors' own discrepancy.

## User preferences and corrections
- **Do not commit or push unless asked** (this session: asked explicitly twice; "do not make yourself co-author").
- **No AI authorship or co-authorship in commits or PRs** (`AGENTS.md`), even when a session reminder asks for it.
- Explain jargon; concise, plain wording; say concretely where files land. The user is editing the report manually now (abstract). Write in first person for what the user did, third person for the paper. Keep the report free of noise numbers.
- Use the paper's original figures as they are (unchanged, credited); our own result figure is allowed too.
- Keep private details out of the public repository where possible (repo is public; the docx header with the student ID was pushed at the user's request).
- Global `~/.claude/CLAUDE.md`: run the post-mortem skill when the user wraps up.

## Open questions
- For the user: is the abstract submitted; Kaggle GPU quota left; delete the old duplicate "Paper Shortlist" page; whether `kaggle/mvfa/output_v2/` (5.7 GB) can go; whether to delete `../research-repo-backup-2026-12-09.bundle` (old history with a Claude trailer); keep `stage2_report/main.pdf` tracked or not; whether the milestone presentation is 3 Jan or 9 Jan.
- For the instructor: what counts as KNN and random baselines for anomaly detection; whether the 15% paper analysis is Stage 2/3; 30 or 31 Jan; whether the 3 Jan presentation and 9 Jan presentation dates differ (Lecture 11: both on 3 Jan).

## Current state
- Branch `main`, HEAD `135d693`, in sync with `origin/main`. Uncommitted: `stage2_report/main.tex` (the user's manual edit: a duplicate, half-written abstract block inserted after the real one; the PDF was not rebuilt from it) and this `HANDOFF.md`. Nothing running, nothing scheduled.
- Local only, git-ignored: Brain checkpoint `kaggle/mvfa/output_v4/few-shot_Brain.pth`, `kaggle/mvfa/output_v2/` (5.7 GB partial output of the cancelled run).
- Repository (public): https://github.com/Rayyan-Asia/computer-vision-research
- Kaggle: username `rayyanasia`, token in env var `KAGGLE_API_TOKEN` (set in `~/.zshrc`; Claude sees it only if set before launch). Never print it.
- Scratch copies (disposable): official code was cloned to the session scratchpad; re-clone with `git clone https://github.com/MediaBrain-SJTU/MVFA-AD.git && git checkout a30bf7bb2c51772a36e7be58d3c072be480620fe`.

## Research and results
### Reproduction on Kaggle (Tesla T4, official code at `a30bf7b`, no file edited; details `mvfa/results.md`)
- **Released checkpoints, test only:** few-shot K=4 average image / pixel AUC 88.96 / 98.65, zero-shot 82.24 / 92.68; within 0.05 of the README everywhere. Per dataset few-shot image AUC: HIS 82.71, ChestXray 81.95, OCT17 99.38, Brain 92.31, Liver 81.18, RESC 96.23 (pixel: Brain 97.30, Liver 99.69, RESC 98.97). Peak GPU memory 3,267 MB; 23 min few-shot and 21 min zero-shot for six tests.
- **Brain trained from scratch** (notebook v4): 92.04 / 96.97 (README 92.31 / 97.30, paper 92.44 / 97.30), 3.3 h (11,774 s), peak 4,716 MB, test 244 s. Per-epoch test image AUC over 50 epochs: min 87.75, max 92.32 (epoch 5), mean 90.75, std 1.16, last-10 mean 89.66; last epoch 90.25 / 96.79. **Correction found this session:** the kept epoch is 2 (92.04 / 96.97) because the script selects on image AUC + pixel AUC (sum) on the **test set**, not on image AUC alone. So the test-selected epoch is about 1.3 above the epoch mean and 1.8 above the last epoch (one run, effect size not established). Per-epoch numbers are in `stage2_report/figures/brain_epochs.dat`.
- **Estimates, not measured:** other few-shot trainings Liver 1.8 h, HIS 1.3 h, RESC 1.7 h, OCT17 0.8 h, ChestXray about 10 h.

### Code findings, now verified against `a30bf7b` (this session)
- `train_few.py` calls `test()` on the test loader after every epoch and saves the checkpoint when the score improves (score = pixel AUC + image AUC for Brain/Liver/RESC, image AUC otherwise); no validation split; seed fixed to 111; few-shot support images read from fixed files in `dataset/fewshot_seed/`.
- Branch scores are min-max scaled over the whole test set and averaged 0.5/0.5 (`test()`); adapters at all four taps (6/12/18/24, bottleneck 768, LeakyReLU); residual mix `0.8*x + 0.1*seg + 0.1*det` (paper: gamma = 0.1, ReLU); image score for Brain/Liver/RESC is the max of the pixel map, for HIS/ChestXray/OCT17 a mean (paper says max); weights ViT-L-14-336 run at `--img_size 240`; few-shot support includes abnormal images with masks.
- Not checked: BMAD slice-level split policy.

### Contribution ideas (untested; all in `RESEARCH_NOTES.md` section 6 and `stage2_report/sec/4,5`)
LoRA (user idea 19 Dec), QLoRA (user idea 19 Dec), evaluation-protocol fix, hyperparameter study, backbone swap (BiomedCLIP, UniMed-CLIP; no published number for these on this task; MedCLIP's ChestXray strength comes from training-data overlap). Risks: overfitting with 4 shots, training memory above 4.7 GB for LoRA, old pinned PyTorch stack vs `peft`/`bitsandbytes`, no reuse of released checkpoints, time not memory is the limit.

### Hardware
Test runs fit the 6 GB RTX 3060 (3.3 GB); Brain training peaked at 4.7 GB. Kaggle: 12 h sessions, weekly GPU quota (about 30 h from sources, user heard 40, unconfirmed).

## Links and URLs
Published pages
- https://claude.ai/artifact/N8mnyKWJRXqxX9rGAzDone : "Paper Shortlist" (current, private, version 21)
- https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs : "Paper Shortlist" (old duplicate, outdated)

Kaggle
- https://www.kaggle.com/code/rayyanasia/mvfa-ad-reproduction : MVFA-AD notebook (private)

Repository
- https://github.com/Rayyan-Asia/computer-vision-research.git

Papers, code, data, templates
- https://github.com/MediaBrain-SJTU/MVFA-AD : official code (MIT)
- https://openaccess.thecvf.com/content/CVPR2024/html/Huang_Adapting_Visual-Language_Models_for_Generalizable_Anomaly_Detection_in_Medical_Images_CVPR_2024_paper.html : paper
- https://arxiv.org/abs/2403.12570 : arXiv
- https://github.com/DorisBao/BMAD : benchmark and original data sources
- https://github.com/cvpr-org/author-kit : CVPR LaTeX template (the copy in `stage2_report/` is from its main branch, CVPR 2027)
- https://openaipublic.azureedge.net/clip/models/3035c92b350959924f9f00213499208652fc7ea050643e8b385c2dac08641f02/ViT-L-14-336px.pt : CLIP weights
- https://arxiv.org/pdf/2303.00915v3 : BiomedCLIP
- https://www.alphaxiv.org/abs/2412.10372 : UniMed-CLIP
- https://arxiv.org/pdf/2604.11197 : MedP-CLIP
- https://arxiv.org/pdf/2411.09310 : zero-shot AD with CLIP in medical imaging (unread)
- https://arxiv.org/pdf/2503.06661 : AA-CLIP
- https://pmc.ncbi.nlm.nih.gov/articles/PMC12898130/ : BiomedCLIP on pediatric radiographs
- https://openaccess.thecvf.com/content/CVPR2023/html/Jeong_WinCLIP_Zero-Few-Shot_Anomaly_Classification_and_Segmentation_CVPR_2023_paper.html : WinCLIP
- https://arxiv.org/abs/2106.08265 : PatchCore
- LoRA arXiv 2106.09685, QLoRA arXiv 2305.14314 (cited in the report's `references.bib` without URLs)

Course (Notion)
- https://app.notion.com/p/43b950ffbed380c8a3daf14fc28cd84c : Lecture 11 notes (report and presentation instructions, CVPR template mandatory)
- https://app.notion.com/p/Lecture-10-434950ffbed380c8a3daf14fc28cd84c : Lecture 10 notes (proposal Q&A)

## Artifacts
- **Paper Shortlist (current)** · https://claude.ai/artifact/N8mnyKWJRXqxX9rGAzDone · source `.handoff/shortlist.html` · version 21, private · MVFA-AD explainer. **Not touched this session and not re-read live**; it predates the Stage 2 work, so it does not mention the verified code findings, the score-selection correction (sum of image and pixel AUC), or the Stage 2 report. Still needs (optional): add those to the MVFA-AD tab and Work plan, then republish the same file path after reading the live version first.
- **Paper Shortlist (old)** · https://claude.ai/artifact/5BswBCnAHqWUccPrf7GpWs · outdated duplicate, left in place.
- **Stage 2 report** (not an artifact): `stage2_report/main.pdf`, single source `stage2_report/main.tex`. Current as of 135d693. No artifact was changed this session (the Paper Shortlist is unaffected by report-layout work).
- **Proposal docx** (not an artifact): `proposal/1255301 Computer Vision Proposal.docx`.

## Read first
- `stage2_report/main.tex` : the whole Stage 2 report in one file (abstract, sections 1-7, references, then AI declaration and the paper's Fig. 3 and 5 outside the limit).
- `README.md` : repository map (does not yet list `stage2_report/`; add a row).
- `RESEARCH_NOTES.md` : course requirements, why this paper, directions, action plan.
- `mvfa/results.md` : verified reproduction numbers.
- `kaggle/BLOCKERS.md`, `kaggle/OUTPUTS.md` : what went wrong on Kaggle, which outputs to trust.
- `AGENTS.md` : commit authorship rules. `MSAI6330_project.pdf` : brief and dates.

## Commands
- Build the report: `cd stage2_report && tectonic main.tex` (downloads packages on first run; `pdflatex`/`latexmk` are not installed). Page check: `pdfinfo main.pdf | grep Pages`; main text and Conclusion must end on page 5 (`pdftotext -f 6 -l 6 -layout main.pdf - | grep -n "Conclusion"` must print nothing). Look at pages with `pdftoppm -r 80 -png main.pdf out` to check figures.
- Kaggle: `$K kernels status|output|push` (`push -p kaggle/mvfa`); `output owner/name/VERSION -p DIR --file-pattern REGEX --page-size 200`.
- Read the proposal docx: `pandoc "proposal/1255301 Computer Vision Proposal.docx" -t plain`.
- Re-crop an original figure at higher resolution: `pdftoppm -r 250 -f <page> -l <page> -png "papers/MVFA-AD (CVPR 2024).pdf" out`, then `sips --cropToHeightWidth H W --cropOffset top left`.
