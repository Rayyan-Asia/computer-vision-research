# Running vanilla TDA on the NVIDIA laptop (RTX 3060 6 GB)

Official code: https://github.com/kdiAAA/TDA, pinned here to commit `e697fb0`.
**These steps have not been run on the NVIDIA laptop yet.** Run all commands from the root of this repository.

## 1. Get the code

```
git clone -c core.autocrlf=false https://github.com/kdiAAA/TDA external/TDA
git -C external/TDA checkout e697fb0
git -C external/TDA apply ../../tda/patches/wandb-optional.patch
```

The patch is the only change: without it the runner crashes when `--wandb-log` is omitted, because it calls `wandb.log` without `wandb.init`.

## 2. Environment (the authors' versions)

```
conda create -n tda python=3.7
conda activate tda
conda install pytorch==1.12.1 torchvision==0.13.1 torchaudio==0.12.1 cudatoolkit=11.3 -c pytorch
pip install -r external/TDA/requirements.txt
python -c "import torch; print(torch.cuda.is_available(), torch.cuda.get_device_name(0))"
```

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
