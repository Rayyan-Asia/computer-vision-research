# MSAI6330 Computer Vision: Project Notes (MVFA-AD)

Last updated: 2026-12-13

**Status:** the paper is **MVFA-AD** (Huang et al., CVPR 2024 Highlight, "Adapting Visual-Language Models for Generalizable Anomaly Detection in Medical Images"). The 1-page abstract is due 13 Dec 2026. The paper cannot change after the first presentation; the contribution can. Earlier paper-selection research (TDA, ClearCLIP and others) was removed from the repository on 13 Dec.

Visual companion (private page): [Paper Shortlist](https://claude.ai/artifact/N8mnyKWJRXqxX9rGAzDone): MVFA-AD explainer with architecture diagrams, our reproduction, hyperparameter cards, paper reader and work plan. Source copy: `.handoff/shortlist.html`.

---
## 1. Project brief (from `MSAI6330_project.pdf`, the official source)

Individual work, CVPR paper template.

| Item | Requirement |
|------|-------------|
| Paper | CVPR / ICCV / ECCV, published **2022-2026**, focused method that can be extended, feasible within the project period |
| Task | Critically review the paper, propose a modification/extension, implement it, evaluate against a baseline |
| Baseline | Official code or reproduced implementation. Official pretrained weights + adapted setup are OK if full reproduction is infeasible. Deviations must be documented |
| Hypothesis | At least one **measurable** research hypothesis |
| Results | Need not beat the original. Negative/inconclusive results are fine if rigorous |
| AI use | Must declare tool name + version, purpose, extent, and how outputs were verified |
| Submission | Code, configs, and results with the final report (reproducibility) |

**Deadlines**

| Date | Deliverable |
|------|-------------|
| **13 Dec 2026** | Stage 1: 1-page extended abstract (title/authors/venue/year, problem + motivation, main idea + contributions, initial limitations, initial modification idea) |
| 3 Jan 2027 | Stage 2: 5-page critical review (problem, method, critical analysis, research gap, proposed modification, experimental plan) |
| 9 Jan 2027 | Stage 3: 10-min milestone presentation |
| 30 Jan 2027 | Stage 4: 8-page report + code + 10-min presentation |

**Grading**: critical analysis 20%, gap/originality 20%, report 20%, presentations 20%, implementation + evaluation 15%, proposal 5%.

Course outline (`../MSAI6330_Outline_1261.pdf`) weights: Research Paper Analyses 15%, Project 35%, Assignments 20%, Final Exam 30%. Older Lecture-1 notes said project 20%; the outline's 35% is the official figure. How the project PDF's stages map onto the 15% / 35% split is not stated (see below), so confirm with the instructor. Follow the project PDF for deliverables and dates.  Professor's compute guidance: lightweight models, Colab-friendly, no training from scratch, pretrained inference/evaluation is fine.

## 1b. Requirements from the lectures (Notion, read 2026-11-23)

Sources: Lecture 1 (project and paper review), Lecture 5 (baselines and project guidance), Lecture 7 (project structure and schedule). Lectures 2, 3, 4 and 6 had no project instructions. Lecture 1 was only searched for project/paper-review content, not read in full.

**Research paper analysis (15%)**
- Pick one paper from CVPR / ICCV / ECCV (last 5 years preferred). Write a summary and a critical review: methodology, strengths, weaknesses, improvements. May include a class presentation. The same paper may be used for the project if done thoroughly (Lecture 1).
- From my own Notion to-do list: check whether the authors hid flaws, whether they really solved the claimed problem, and whether they showed only the good results. Read the reference papers and the code. Look for a review template (OpenReview / ICLR). The professor did not clearly name a template.

**Project**
- Paper with available code, light enough for Colab. One of: reproduce, re-evaluate with modifications, or apply a novel idea as an extension (Lecture 1). Training from scratch is **not** required; pretrained inference or fine-tuning is fine.
- **Baselines (Lecture 5)**: a **KNN baseline and a random baseline will be explicitly asked for**. The model must beat both; a model worse than random is unacceptable.
- **Good contribution (Lecture 5)**: a motivated hypothesis, then an experiment, then validation. Not random tweaks. Valid types: reproduce and extend, combine two ideas, improve evaluation of under-studied work, propose a new task.
- **Experiments have two parts (Lecture 7)**: (1) hyperparameter analysis on pretrained models, (2) model design modifications. Failed experiments are welcome in the presentations.
- **Schedule (Lecture 7)**: choose the paper and idea within about 3 weeks of 21 Nov (about 12 Dec), then about 3 weeks to implement and experiment. Presentation 1 is 5 pages (idea and paper analysis); Presentation 2 is 8 pages, structured like a paper (abstract, introduction, methodology, results). Resources: single GPU / free Colab, pretrained models. Read about 3 papers a week.
- **Open conflict** (partly resolved by the 29 Nov lecture, see 1c): "3 weeks to implement" is shorter than the project PDF's 3 Jan to 30 Jan window (about 4 weeks after the milestone). Follow the PDF dates, but confirm with the instructor.
- Lecture 7 also asks me to rephrase any AI-written comparison text in Assignment 2. This lines up with the PDF's AI-use declaration.

**How each topic fits these lecture requirements**: see the "Fit with lecture requirements" line in each ranked entry below.

## 1c. Latest lecture: Transformers / ViT + project overview (Notion, read 2026-11-29)

This lecture restated the project rules. It **confirms** most of the notes and changes four things.

**Confirmed (no change needed)**
- Individual project; paper from CVPR / ICCV / ECCV **2022-2026**; public code, preferably with a pretrained checkpoint; feasible without massive GPUs.
- Deliverables and dates: 13 Dec 1-page abstract (CVPR template), 3 Jan 5-page critical review, 9 Jan 10-min presentation during lecture time, final 8-page report + code + 10-min talk. This matches the project PDF, so the Lecture 7 "5-page / 8-page presentation" wording is just these reports.
- AI tool use is allowed but **must be cited** in the report.
- "Choosing the right paper early is the most critical step. Take time and don't rush."

**Changes**
1. **Novel contribution is mandatory.** Evaluation alone is **not sufficient**; the project must include a modification (examples given: architecture change, loss change, combining two papers, hyper-parameter study). Pure robustness or latency analysis of a method does not qualify unless paired with a change. See the updated extension ideas in section 4.
2. **Final deadline is 31 Jan**, "first day of exams", per this lecture, but **30 Jan** per the project PDF. Plan for **30 Jan** (the earlier date) and ask which is correct.
3. **Midterm exam around 23 Jan** (last teaching day), plus two more assignments before the end of the semester (learning and advanced recent topics). That time is not in the effort estimates below, which assume the project is the only workload, so the real budget for the project in January is tighter.
4. The milestone presentation on 9 Jan is called a "paper presentation (seminar)", which supports reading Stages 2 and 3 as the paper-analysis part. How it maps to the 15% / 35% weights is still unconfirmed.

**Relevance to the topic**: the lecture covered self-attention (Q, K, V), residual connections and Vision Transformers, which is the machinery inside CLIP's image encoder that MVFA-AD's adapters attach to.

---

## 2. Constraints

- NVIDIA RTX 3060 laptop (6 GB), Apple M1 Pro 16 GB (MVFA-AD code is CUDA-only as shipped: `adapter.py` hard-codes `.to('cuda')`), or free Colab / Kaggle (T4, 12 h session cap, weekly GPU quota).
- Individual project, about 10 weeks to final submission. Prefer light, inference-heavy approaches.

## 3. Why MVFA-AD

- Medical domain, frozen CLIP plus small adapters, official code (MIT), released checkpoints, public benchmark data.
- Measured: training peaks at 4.7 GB and tests at 3.3 GB, so it fits our hardware. Training Brain takes 3.3 h on a T4, so sweeps must use cheap datasets (OCT17 about 0.8 h) or fewer epochs.
- The few-shot branch is itself a KNN-style scorer, which gives the required KNN baseline a natural place; a random scorer gives AUC about 50.

## 4. Reproduction results (Kaggle T4, official code at a30bf7b, details in `mvfa/results.md`)

- Released checkpoints, test only: few-shot 88.96 / 98.65 and zero-shot 82.24 / 92.68 average image / pixel AUC, within 0.05 of the README.
- Brain few-shot trained from scratch: 92.04 / 96.97 (README 92.31 / 97.30, paper 92.44 / 97.30), 3.3 h, 4,716 MB.
- The script keeps the epoch that scored best on the test set: epoch 2 (92.04) against 90.25 at the last epoch, one run.

## 5. Code findings to re-check before quoting

Checkpoint chosen by best test-set result (`train_few.py`); branch weights fixed 0.5 / 0.5 with min-max scaling over the test set; residual mix 0.8 / 0.1 / 0.1 in code against γ = 0.1 in the paper; LeakyReLU against ReLU; adapters at all four taps; few-shot image score looks like a mean (paper: max); ViT-L-14-336 weights run at 240 px.

## 6. Possible directions (not committed; hypotheses to refine)

- **Base model:** a newer or medical-domain vision-language model (for example BiomedCLIP) instead of OpenAI CLIP, with a size-matched OpenAI ViT-B/16 control and a training-data overlap check. The code is tied to ViT-L/14 (1024 wide, 24 layers, taps at 6/12/18/24, weights, tokenizer).
- **LoRA (user idea, 19 Dec; experimental, to try later):** add low-rank (LoRA) updates to the frozen CLIP image encoder, for example to the attention projections (q, k, v, out) of the last few blocks or of all blocks, either next to MVFA's adapters or in place of them. The base weights stay frozen; only small rank-r matrices train. Things to settle when trying it: which layers and matrices, rank (for example 4, 8, 16) and scaling alpha, adapters only against LoRA only against both at a **matched trainable-parameter count**, and the same validation-split model selection and seeds as every other run so the comparison is fair. Expected risks (general reasoning, untested): with only 4 shots it may overfit; unlike the adapters, gradients must flow through the encoder blocks that carry LoRA, so training memory may exceed the current 4.7 GB (check fp16 and gradient checkpointing on the 6 GB card); the released checkpoints cannot be reused, so every configuration needs its own training (Brain 3.3 h on a T4, OCT17 about 0.8 h); the official repo pins an old PyTorch stack, so the `peft` library may not install and a small manual LoRA layer may be needed. Candidate hypothesis: LoRA raises average image or pixel AUC over the adapters-only baseline under the same protocol; a negative result is still reportable.
- **QLoRA (user idea, 19 Dec; experimental, to try together with LoRA):** the same LoRA updates, but with the frozen CLIP weights stored in 4-bit (NF4) form and the LoRA matrices kept in higher precision. Compare plain LoRA, QLoRA and the adapters-only baseline on the same datasets, seeds and validation-split protocol. What it tests: how much quantising the frozen backbone costs in AUC, and how much GPU memory and time it saves. Honest expectations (general reasoning, untested): memory is not our main limit (training peaks at 4.7 GB, the real limit is training time), so the gain may be small, and 4-bit weights could lower the quality of the patch features that anomaly scoring relies on; QLoRA was designed for large language models, so applying it to a ViT-L/14 image encoder is an experiment, not a known recipe; it needs `bitsandbytes` (CUDA) and `peft`, which may not install on the official repo's old pinned PyTorch stack, so check on Kaggle first. It could also make a larger backbone fit on the 6 GB card.
- **Evaluation protocol:** model selection on a held-out validation split and several seeds. Candidate hypothesis: test-set selection inflates image AUC by at least 1 point.
- **Hyperparameters and design:** adapter placement and size, γ, branch weights, shots, epochs, resolution; the adapter design if time allows.
- **Baselines (required by the lectures):** KNN on frozen patch features and a random scorer.

## 7. Action plan

- [x] Choose the paper (MVFA-AD) and write the 1-page abstract (`proposal/1255301 Computer Vision Proposal.docx`).
- [ ] Ask the instructor: (a) KNN and random baselines for this task, (b) whether the 15% paper analysis is the Stage 2/3 deliverables, (c) final deadline 30 Jan (PDF) or 31 Jan (lecture), (d) whether a review template is expected.
- [ ] Fix one measurable hypothesis before the 3 Jan critical review.
- [ ] Run the validation-split and multi-seed protocol on a cheap dataset; add the KNN and random baselines.
- [ ] Hyperparameter sweep, then the design change (see the work plan on the page).
- [ ] Keep track of AI-tool use for the required declaration in the reports.

## 8. Sources

- Project brief: `MSAI6330_project.pdf`; course outline: `../MSAI6330_Outline_1261.pdf`
- Lecture notes: course Notion page.
- MVFA-AD: https://github.com/MediaBrain-SJTU/MVFA-AD, https://arxiv.org/abs/2403.12570, https://openaccess.thecvf.com/content/CVPR2024/html/Huang_Adapting_Visual-Language_Models_for_Generalizable_Anomaly_Detection_in_Medical_Images_CVPR_2024_paper.html
- BMAD benchmark: https://github.com/DorisBao/BMAD
- BiomedCLIP: https://arxiv.org/abs/2303.00915; UniMed-CLIP: https://arxiv.org/abs/2412.10372
