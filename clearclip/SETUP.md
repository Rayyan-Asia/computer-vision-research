# Running ClearCLIP on the NVIDIA laptop (RTX 3060 6 GB)

Official code: https://github.com/mc-lan/ClearCLIP, pinned here to commit `ad68a40`.
Run on the NVIDIA laptop (Windows 11) on 5 Dec 2026; measured numbers are in `results.md`. Unless a section says otherwise, run commands from the root of this repository.

## 1. Get the code

```
git clone -c core.autocrlf=false https://github.com/mc-lan/ClearCLIP external/ClearCLIP
git -C external/ClearCLIP checkout ad68a40
```

No changes to the official code so far.

## 2. Environment (own venv in this folder)

Python 3.9. On Windows (PowerShell), from `clearclip/`:

```
py -3.9 -m venv .venv          # or the full path to a Python 3.9 python.exe
.venv\Scripts\python -m pip install --upgrade pip
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m jupyter lab clearclip.ipynb
```

On Linux use `.venv/bin/python`. In VS Code, open `clearclip.ipynb` and pick the `clearclip/.venv` kernel.

To run the whole notebook without opening it:

```
.venv\Scripts\python -m jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=3600 clearclip.ipynb
```

The notebook clones the official code, downloads missing data and writes `results.md`. The sections below are the same steps by hand.

`requirements.txt` holds PyTorch 1.13.1 (the authors' version) with CUDA 11.7, mmcv 2.0.1 from the OpenMMLab index, and the official packages with the differences listed in the file. Use it instead of the official `requirements.txt`, which pins `numpy==2.0.0` next to `torch==1.13.1` and lists `horovod`, which compiles from source. We also pin `yapf==0.40.1`: newer releases make mmengine 0.8.4 fail while printing the config.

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
