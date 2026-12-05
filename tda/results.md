# TDA results

Written by `tda.ipynb`.

Environment: python 3.9.13, torch 1.12.1+cu113, torchvision 0.13.1+cu113, cuda 11.3, gpu NVIDIA GeForce RTX 3060 Laptop GPU, gpu_memory_gb 6.0, os Windows-10-10.0.26300-SP0

| backbone | dataset | method | accuracy | reference | difference | wall_s | peak_alloc_MB | peak_reserved_MB |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RN50 | oxford_pets | zero-shot | 85.83 | 82.97 | 2.86 | 71.7 | 252 | 262 |
| RN50 | oxford_pets | TDA | 85.88 | 86.18 | -0.3 | 77.4 | 270 | 282 |
| RN50 | dtd | zero-shot | 42.91 | 40.37 | 2.54 | 49.8 | 252 | 262 |
| RN50 | dtd | TDA | 43.5 | 43.74 | -0.24 | 51.8 | 269 | 280 |
| RN50 | caltech101 | zero-shot | 87.79 | 87.26 | 0.53 | 59.9 | 253 | 264 |
| RN50 | caltech101 | TDA | 89.53 | 89.7 | -0.17 | 64.5 | 295 | 306 |
| ViT-B/16 | oxford_pets | zero-shot | 89.1 |  |  | 71.3 | 347 | 354 |
| ViT-B/16 | oxford_pets | TDA | 89.53 |  |  | 75.8 | 348 | 354 |
| ViT-B/16 | dtd | zero-shot | 44.21 |  |  | 49.5 | 348 | 354 |
| ViT-B/16 | dtd | TDA | 44.92 |  |  | 50.6 | 348 | 354 |
| ViT-B/16 | caltech101 | zero-shot | 93.87 |  |  | 61.9 | 350 | 374 |
| ViT-B/16 | caltech101 | TDA | 94.0 |  |  | 64.2 | 350 | 374 |

`wall_s` includes process start, CLIP loading and text encoding. Peak memory is PyTorch's own counter, not the whole GPU.
