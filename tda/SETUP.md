# Running vanilla TDA on the NVIDIA laptop (RTX 3060 6 GB)

Official code: https://github.com/kdiAAA/TDA, pinned here to commit `e697fb0`.
Run on the NVIDIA laptop (Windows 11) on 5 Dec 2026; measured numbers are in `results.md`. Unless a section says otherwise, run commands from the root of this repository.

## 1. Get the code

```
git clone -c core.autocrlf=false https://github.com/kdiAAA/TDA external/TDA
git -C external/TDA checkout e697fb0
git -C external/TDA apply ../../tda/patches/wandb-optional.patch
```

The patch is the only change: without it the runner crashes when `--wandb-log` is omitted, because it calls `wandb.log` without `wandb.init`.

## 2. Environment (own venv in this folder)

Python 3.9. On Windows (PowerShell), from `tda/`:

```
py -3.9 -m venv .venv          # or the full path to a Python 3.9 python.exe
.venv\Scripts\python -m pip install --upgrade pip
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m jupyter lab tda.ipynb
```

On Linux use `.venv/bin/python`. In VS Code, open `tda.ipynb` and pick the `tda/.venv` kernel.

To run the whole notebook without opening it:

```
.venv\Scripts\python -m jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=3600 tda.ipynb
```

The notebook clones the official code, downloads missing data and writes `results.md`. The sections below are the same steps by hand.

`requirements.txt` keeps the authors' PyTorch 1.12.1 / CUDA 11.3 on Python 3.9 (they list 3.7) and leaves out lint tools and dataset packages these runs do not import.

## 3. Data (Oxford Pets and DTD, about 1.4 GB of downloads)

These commands are meant to work in Linux shells and in Windows `cmd`.

```
python -c "import os; os.makedirs('external/data/oxford_pets', exist_ok=True)"
curl -L https://www.robots.ox.ac.uk/~vgg/data/pets/data/images.tar.gz -o external/data/oxford_pets/images.tar.gz
tar -xzf external/data/oxford_pets/images.tar.gz -C external/data/oxford_pets
gdown 1501r8Ber4nNKvmlFVQZ8SeUHTcdTTEqs -O external/data/oxford_pets/split_zhou_OxfordPets.json

curl -L https://www.robots.ox.ac.uk/~vgg/data/dtd/download/dtd-r1.0.1.tar.gz -o external/data/dtd.tar.gz
tar -xzf external/data/dtd.tar.gz -C external/data
gdown 1u3_QfB467jqHgNXC00UIzbLZRQCg2S7x -O external/data/dtd/split_zhou_DescribableTextures.json
```

Other datasets: see `external/TDA/docs/DATASETS.md`. For Caltech101, the split file is `gdown 1hyarUivQE36mY6jSomru6Fjd-JzwcCzN`; the archive at data.caltech.edu returned HTTP 403 to `curl`, so it may need a browser download.

## 4. Run

```
cd external/TDA
python tda_runner.py --config configs --datasets oxford_pets/dtd --data-root ../data --backbone RN50
python tda_runner.py --config ../../tda/configs_zeroshot --datasets oxford_pets/dtd --data-root ../data --backbone RN50
```

The first command is TDA. The second is zero-shot CLIP (both caches disabled).
CLIP weights download automatically to `~/.cache/clip`. Add `--wandb-log` only if logged in to Weights & Biases.

## 5. Numbers to compare against (README of the official repo, CLIP RN50)

| Dataset | Zero-shot CLIP | TDA |
|---|---|---|
| Oxford Pets | 82.97 | 86.18 |
| DTD | 40.37 | 43.74 |
| Caltech101 | 87.26 | 89.70 |

Record for each run: accuracy, wall-clock time, peak GPU memory (`nvidia-smi`), and library versions.

## 6. Results

Measured numbers are in `results.md`.

### Zero-shot baseline and text prompts

Our zero-shot scores are above the official README's. `prompt_check.py` compares CLIP RN50 zero-shot with two prompt sets (measured 5 Dec 2026):

| Dataset | Dataset's own prompts | "a photo of a {}." | README zero-shot | TDA (ours) |
|---|---|---|---|---|
| Oxford Pets | 85.80 | 83.67 | 82.97 | 85.88 |
| DTD | 42.85 | 40.37 | 40.37 | 43.50 |
| Caltech101 | 87.79 | 85.80 | 87.26 | 89.53 |

The generic prompt reproduces the README exactly on DTD and comes close on Pets, but not on Caltech101, so it explains only part of the gap. Against a baseline with the same prompts TDA uses, its gain here is 0.05 (Pets), 0.59 (DTD) and 1.74 (Caltech101) points with RN50, from the runs in `results.md`. The script's own-prompt scores differ from the official runner's zero-shot scores by at most 0.06.
