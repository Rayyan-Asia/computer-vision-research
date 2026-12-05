"""Run an official script unchanged, then print peak GPU memory of this process.
Usage (from the official repo folder): python run_official.py <script.py> [args...]
"""
import os
import runpy
import sys

import torch

if __name__ == "__main__":
    sys.argv = sys.argv[1:]
    sys.path.insert(0, os.getcwd())
    runpy.run_path(sys.argv[0], run_name="__main__")
    print(f"PEAK_GPU_ALLOCATED_MB {torch.cuda.max_memory_allocated() / 2**20:.0f}")
    print(f"PEAK_GPU_RESERVED_MB {torch.cuda.max_memory_reserved() / 2**20:.0f}")
