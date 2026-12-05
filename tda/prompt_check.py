"""Zero-shot CLIP RN50 with each dataset's own prompts vs a generic "a photo of a {}." prompt.
Uses the official TDA code unchanged. Run from external/TDA:
    ../../tda/.venv/Scripts/python.exe ../../tda/prompt_check.py
"""
import os, sys, torch, random
sys.path.insert(0, os.getcwd())
import clip
from utils import *

if __name__ == "__main__":
    model, preprocess = clip.load("RN50"); model.eval()
    for name in ["oxford_pets", "dtd", "caltech101"]:
        random.seed(1); torch.manual_seed(1)
        loader, classes, own = build_test_data_loader(name, "../data", preprocess)
        feats, labels = [], []
        with torch.no_grad():
            for x, y in loader:
                f = model.encode_image(x.cuda()); feats.append(f / f.norm(dim=-1, keepdim=True)); labels.append(y)
        feats, labels = torch.cat(feats), torch.cat(labels).cuda()
        for label, tmpl in [("dataset prompts", own), ("a photo of a {}.", ["a photo of a {}."])]:
            w = clip_classifier(classes, tmpl, model)
            print(f"{name:12s} {label:18s} {100*(( feats @ w).argmax(1) == labels).float().mean().item():.2f}", flush=True)
