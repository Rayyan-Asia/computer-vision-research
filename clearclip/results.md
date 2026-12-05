# ClearCLIP results (PASCAL VOC20, CLIP ViT-B/16)

Written by `clearclip.ipynb`.

Environment: python 3.9.13, torch 1.13.1+cu117, torchvision 0.14.1+cu117, cuda 11.7, gpu NVIDIA GeForce RTX 3060 Laptop GPU, gpu_memory_gb 6.0, os Windows-10-10.0.26300-SP0, mmcv 2.0.1, mmengine 0.8.4, mmseg 1.1.1

| variant | mIoU | reference | difference | aAcc | mAcc | wall_s | peak_alloc_MB | peak_reserved_MB |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CLIP | 41.78 | 41.8 | -0.02 | 56.99 | 57.21 | 105.8 | 412 | 560 |
| attention only | 75.74 |  |  | 83.79 | 88.32 | 103.8 | 412 | 560 |
| ClearCLIP | 80.92 | 80.9 | 0.02 | 88.84 | 90.35 | 104.2 | 412 | 560 |

`wall_s` includes process start and model loading. Peak memory is PyTorch's own counter, not the whole GPU.

## Per-class IoU

| class | CLIP | attention only | ClearCLIP |
| --- | --- | --- | --- |
| aeroplane | 53.54 | 96.38 | 95.94 |
| bicycle | 21.85 | 54.39 | 68.81 |
| bird | 45.27 | 93.63 | 94.31 |
| boat | 35.69 | 85.71 | 83.98 |
| bottle | 41.61 | 85.96 | 85.08 |
| bus | 58.31 | 94.22 | 93.98 |
| car | 37.17 | 83.22 | 88.74 |
| cat | 64.07 | 90.45 | 94.02 |
| chair | 7.1 | 28.74 | 41.83 |
| cow | 59.93 | 88.73 | 90.72 |
| diningtable | 15.35 | 40.58 | 48.55 |
| dog | 56.08 | 85.67 | 90.45 |
| horse | 59.02 | 85.31 | 90.22 |
| motorbike | 33.38 | 75.16 | 80.68 |
| person | 26.23 | 48.89 | 71.84 |
| pottedplant | 26.29 | 72.7 | 83.89 |
| sheep | 65.0 | 81.78 | 86.03 |
| sofa | 19.97 | 62.23 | 70.87 |
| train | 71.37 | 97.15 | 97.07 |
| tvmonitor | 38.31 | 63.97 | 61.47 |
