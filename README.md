# MSAI6330 Computer Vision project: MVFA-AD

Individual project for MSAI6330 Computer Vision (Birzeit University). Paper: **MVFA-AD**, "Adapting Visual-Language Models for Generalizable Anomaly Detection in Medical Images" (CVPR 2024 Highlight). We reproduce the official code, review the paper, and then modify and evaluate it. Compute is limited to an RTX 3060 (6 GB) laptop, an Apple M1 Pro, or free Colab / Kaggle.

## Layout

| Path | What it holds |
|---|---|
| `proposal/` | The Stage 1 one-page abstract (docx). |
| `mvfa/results.md` | Verified reproduction numbers: released checkpoints (few-shot, zero-shot) and Brain trained from scratch. |
| `kaggle/mvfa/` | The Kaggle notebook (`mvfa_run.py`, `kernel-metadata.json`) and the valid run outputs (`output_v1`, `output_v4`). |
| `kaggle/BLOCKERS.md`, `kaggle/OUTPUTS.md` | What went wrong on Kaggle, and which output folders to trust. |
| `papers/` | The paper PDF (see `papers/README.md`). |
| `RESEARCH_NOTES.md` | Course requirements, why this paper, code findings, possible directions, action plan. |
| `HANDOFF.md` | State of the project for a fresh session. |
| `.handoff/` | Source of the private explainer page (`shortlist.html`) and the scripts that build its paper-reader tab (`build/`). |
| `MSAI6330_project.pdf` | The project brief (deadlines and requirements). |
| `AGENTS.md` | Rules for AI agents working here (no AI attribution in commits). |

Git-ignored and local only: model checkpoints (`*.pth`), `kaggle/mvfa/output_v2/` (partial download, 5.7 GB, holds the only copy of the cancelled run's adapter checkpoints), virtual environments and logs.
