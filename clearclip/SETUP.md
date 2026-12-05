# Running ClearCLIP on the NVIDIA laptop (RTX 3060 6 GB)

Official code: https://github.com/mc-lan/ClearCLIP, pinned here to commit `ad68a40`.
**These steps have not been run on any machine.** Checked on the Mac (5 Dec 2026): the package list resolves for Python 3.10 on Windows and Linux (`uv pip compile`, without mmcv), and the three configs below load with `mmengine` 0.8.4. Run all commands from the root of this repository.

## 1. Get the code

```
git clone -c core.autocrlf=false https://github.com/mc-lan/ClearCLIP external/ClearCLIP
git -C external/ClearCLIP checkout ad68a40
```

No changes to the official code so far.

## 2. Environment

PyTorch 1.13.1 is the authors' version. The CUDA 11.7 build and the mmcv wheel index are our choice; the index lists mmcv 2.0.1 wheels for Python 3.10 on both Windows and Linux.

```
conda create -n clearclip python=3.10
conda activate clearclip
pip install torch==1.13.1+cu117 torchvision==0.14.1+cu117 --extra-index-url https://download.pytorch.org/whl/cu117
pip install mmcv==2.0.1 -f https://download.openmmlab.com/mmcv/dist/cu117/torch1.13/index.html
pip install -r clearclip/requirements-eval.txt
python -c "import torch, mmcv, mmseg; print(torch.cuda.is_available(), torch.cuda.get_device_name(0), mmcv.__version__, mmseg.__version__)"
```

Use `clearclip/requirements-eval.txt`, not the official `requirements.txt`: the official file pins `numpy==2.0.0` next to `torch==1.13.1` (expected to clash) and lists packages we leave out, including `horovod`, which compiles from source. If an import is missing, install that package at the official version and add it to our file.

## 3. Data: PASCAL VOC 2012 (about 2 GB download)

```
python -c "import os; os.makedirs('external/data', exist_ok=True)"
curl -L http://host.robots.ox.ac.uk/pascal/VOC/voc2012/VOCtrainval_11-May-2012.tar -o external/data/voc2012.tar
tar -xf external/data/voc2012.tar -C external/data
```

This should create `external/data/VOCdevkit/VOC2012`. VOC20 (the 20 object classes, background ignored) uses the shipped segmentation masks, so no conversion step should be needed. Other benchmarks need the MMSegmentation preparation steps linked in the official README.

## 4. Run

```
cd external/ClearCLIP
python eval.py --config ../../clearclip/configs/voc20_clip.py --work-dir ./work_logs/clip
python eval.py --config ../../clearclip/configs/voc20_clearclip.py --work-dir ./work_logs/clearclip
python eval.py --config ../../clearclip/configs/voc20_attention_only.py --work-dir ./work_logs/attention_only
```

| Config | `model_type` | `ignore_residual` | What it is |
|---|---|---|---|
| `voc20_clip.py` | `vanilla` | `False` | plain CLIP (baseline) |
| `voc20_clearclip.py` | `ClearCLIP` | `True` | the paper's method |
| `voc20_attention_only.py` | `vanilla` | `True` | the shipped default: residual and FFN removed, ordinary attention |

The shipped `configs/base_config.py` has `model_type='vanilla'` with `ignore_residual=True`, so running the official config unchanged measures neither plain CLIP nor ClearCLIP (read from `open_clip/transformer.py`).

CLIP ViT-B/16 weights should download on the first run. Results are appended to `external/ClearCLIP/results.xlsx` and `<work-dir>/results.txt`.

## 5. Numbers to compare against

From `assets/results.png` in the official repository (Table 2, ViT-B/16, mIoU on datasets without a background class):

| Dataset | CLIP | ClearCLIP |
|---|---|---|
| VOC20 | 41.8 | 80.9 |
| Context59 | 9.2 | 35.9 |
| COCO-Stuff | 4.4 | 23.9 |
| Cityscapes | 5.5 | 30.0 |
| ADE20K | 2.1 | 16.7 |
| Average | 12.6 | 37.5 |

Record for each run: mIoU, wall-clock time, peak GPU memory (`nvidia-smi`), and library versions.
