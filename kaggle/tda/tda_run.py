# Kaggle script: TDA (CVPR 2024) official code at the pinned commit e697fb0, NO edits to the repo. GPU + Internet on.
# Authors' stack (Python 3.9, torch 1.12.1+cu113, wandb 0.15.12) goes into a separate venv. Data and venv live in /tmp; only logs and results go to /kaggle/working.
# Datasets the official DATASETS.md addresses make reachable from Kaggle (probe, 9 Dec): Pets, DTD, Flowers102, FGVC Aircraft, ImageNet-A, ImageNet-R. Caltech101/Food101/SUN397/Cars/EuroSAT/UCF101 and ImageNet/V2/Sketch are tried or skipped with the reason logged.
# wandb: the official scripts pass --wandb-log; we do too, with WANDB_MODE=offline, so no code patch is needed.
import os, subprocess, time, json, shutil, glob
W = '/kaggle/working'; T = '/tmp/tda'; os.makedirs(T, exist_ok=True)
T0 = time.time(); times = {}; status = {}
def sh(c, check=True, cwd=None):
    print('$', c, flush=True); r = subprocess.run('set -o pipefail; ' + c, shell=True, cwd=cwd, executable='/bin/bash')
    if check and r.returncode: raise SystemExit(f'FAILED: {c}')
    return r.returncode
def save(): json.dump({'times_s': times, 'status': status, 'total_s': round(time.time() - T0)}, open(f'{W}/timing.json', 'w'), indent=1)
def stage(name, fn):
    t = time.time()
    try: fn(); status[name] = 'ok'
    except BaseException as e: status[name] = f'failed: {e}'; print('STAGE FAILED', name, e, flush=True)
    times[name] = round(time.time() - t); save(); print(f'[{name}] {status[name]} {times[name]/60:.1f} min', flush=True)
sh('nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv; df -h /tmp /kaggle/working | cat; python --version')

def env():
    sh('pip -q install uv gdown 2>&1 | tail -1')
    sh(f'uv venv --python 3.9 {T}/venv 2>&1 | tail -2')
    open(f'{T}/req.txt', 'w').write('''--extra-index-url https://download.pytorch.org/whl/cu113
torch==1.12.1+cu113
torchvision==0.13.1+cu113
numpy==1.26.4
Pillow==10.4.0
PyYAML==6.0.2
ftfy==6.2.0
regex==2023.8.8
tqdm==4.66.5
scipy==1.13.1
gdown==5.2.0
wandb==0.15.12
setuptools<70
''')
    sh(f'uv pip install --python {T}/venv/bin/python --index-strategy unsafe-best-match -r {T}/req.txt 2>&1 | tail -5')
    sh(f'{T}/venv/bin/python -c "import torch,wandb;print(torch.__version__,torch.cuda.is_available(),wandb.__version__)"')
stage('env', env)
if status['env'] != 'ok': raise SystemExit('environment failed, stopping before any data download')
PY = f'{T}/venv/bin/python'; GD = f'{T}/venv/bin/gdown'

def code(): sh(f'cd {T} && rm -rf TDA && git clone -q https://github.com/kdiAAA/TDA && git -C TDA checkout -q e697fb0 && git -C TDA rev-parse HEAD && git -C TDA status --short | head -3')
stage('code', code)
R = f'{T}/TDA'; D = f'{T}/data'; os.makedirs(D, exist_ok=True)
open(f'{W}/run_official.py', 'w').write('''import os,runpy,sys,torch
sys.argv=sys.argv[1:]; sys.path.insert(0,os.getcwd())
try: runpy.run_path(sys.argv[0],run_name="__main__")
finally: print("PEAK_GPU_ALLOCATED_MB %.0f"%(torch.cuda.max_memory_allocated()/2**20),flush=True)''')
G = lambda fid, out: sh(f'{GD} {fid} -O {out}')
AV = []   # datasets (runner names) that are actually available
def d_pets():
    sh(f'mkdir -p {D}/oxford_pets && cd {D}/oxford_pets && curl -sL -o i.tgz https://www.robots.ox.ac.uk/~vgg/data/pets/data/images.tar.gz && tar -xzf i.tgz && rm i.tgz')
    G('1501r8Ber4nNKvmlFVQZ8SeUHTcdTTEqs', f'{D}/oxford_pets/split_zhou_OxfordPets.json'); AV.append('oxford_pets')
def d_dtd():
    sh(f'cd {D} && curl -sL -o d.tgz https://www.robots.ox.ac.uk/~vgg/data/dtd/download/dtd-r1.0.1.tar.gz && tar -xzf d.tgz && rm d.tgz')
    G('1u3_QfB467jqHgNXC00UIzbLZRQCg2S7x', f'{D}/dtd/split_zhou_DescribableTextures.json'); AV.append('dtd')
def d_flowers():
    sh(f'mkdir -p {D}/oxford_flowers && cd {D}/oxford_flowers && curl -sL -o f.tgz https://www.robots.ox.ac.uk/~vgg/data/flowers/102/102flowers.tgz && tar -xzf f.tgz && rm f.tgz && curl -sL -O https://www.robots.ox.ac.uk/~vgg/data/flowers/102/imagelabels.mat')
    G('1AkcxCXeK_RCGCEC_GvmWxjcjaNhu-at0', f'{D}/oxford_flowers/cat_to_name.json'); G('1Pp0sRXzZFZq15zVOzKjKBu4A9i01nozT', f'{D}/oxford_flowers/split_zhou_OxfordFlowers.json'); AV.append('oxford_flowers')
def d_aircraft():
    sh(f'cd {D} && curl -sL -o a.tgz https://www.robots.ox.ac.uk/~vgg/data/fgvc-aircraft/archives/fgvc-aircraft-2013b.tar.gz && tar -xzf a.tgz && rm a.tgz && mv fgvc-aircraft-2013b/data fgvc_aircraft && rm -rf fgvc-aircraft-2013b && ls fgvc_aircraft | head -3'); AV.append('fgvc')
def d_caltech():
    sh(f'mkdir -p {D}/caltech-101 && cd {D}/caltech-101 && curl -fsL -o c.tgz http://www.vision.caltech.edu/Image_Datasets/Caltech101/101_ObjectCategories.tar.gz || curl -fsL -o c.zip https://data.caltech.edu/records/mzrjq-6wc02/files/caltech-101.zip')
    sh(f'cd {D}/caltech-101 && (tar -xzf c.tgz 2>/dev/null || (unzip -q c.zip && tar -xzf caltech-101/101_ObjectCategories.tar.gz)) && ls | head -3')
    G('1hyarUivQE36mY6jSomru6Fjd-JzwcCzN', f'{D}/caltech-101/split_zhou_Caltech101.json'); AV.append('caltech101')
def d_food():
    sh(f'cd {D} && curl -fsL -o f.tgz https://data.vision.ee.ethz.ch/cvl/datasets_extra/food-101/food-101.tar.gz && tar -xzf f.tgz && rm f.tgz')
    G('1QK0tGi096I0Ba6kggatX1ee6dJFIcEJl', f'{D}/food-101/split_zhou_Food101.json'); AV.append('food101')
def d_eurosat():
    sh(f'mkdir -p {D}/eurosat && cd {D}/eurosat && curl -fsL -o e.zip http://madm.dfki.de/files/sentinel/EuroSAT.zip && unzip -q e.zip && rm e.zip')
    G('1Ip7yaCWFi0eaOFUGga0lUdVi_DDQth1o', f'{D}/eurosat/split_zhou_EuroSAT.json'); AV.append('eurosat')
def d_ucf():
    sh(f'mkdir -p {D}/ucf101 && cd {D}/ucf101')
    G('10Jqome3vtUA2keJkNanAiFpgbyC9Hc2O', f'{D}/ucf101/UCF-101-midframes.zip'); sh(f'cd {D}/ucf101 && unzip -q UCF-101-midframes.zip && rm UCF-101-midframes.zip')
    G('1I0S0q91hJfsV9Gf4xDIjgDq4AqBNJb1y', f'{D}/ucf101/split_zhou_UCF101.json'); AV.append('ucf101')
for n, f in [('pets', d_pets), ('dtd', d_dtd), ('flowers', d_flowers), ('aircraft', d_aircraft), ('caltech101', d_caltech), ('food101', d_food), ('eurosat', d_eurosat), ('ucf101', d_ucf)]:
    stage(f'data_{n}', f)
def d_oodcommon(): G('1-61f_ol79pViBFDG_IDlUQSwoLcn2XXF', f'{T}/classnames.txt')
stage('data_classnames', d_oodcommon)
def d_a():
    sh(f'cd {D} && curl -sL -o a.tar https://people.eecs.berkeley.edu/~hendrycks/imagenet-a.tar && mkdir -p imagenet-adversarial && tar -xf a.tar -C imagenet-adversarial && rm a.tar && cp {T}/classnames.txt imagenet-adversarial/ && ls imagenet-adversarial | head -3'); AV.append('A')
def d_r():
    sh(f'cd {D} && curl -sL -o r.tar https://people.eecs.berkeley.edu/~hendrycks/imagenet-r.tar && mkdir -p imagenet-rendition && tar -xf r.tar -C imagenet-rendition && rm r.tar && cp {T}/classnames.txt imagenet-rendition/ && ls imagenet-rendition | head -3'); AV.append('R')
stage('data_imagenet_a', d_a); stage('data_imagenet_r', d_r)
for n in ['stanford_cars', 'sun397', 'imagenet', 'imagenetv2', 'imagenet_sketch']: status[f'data_{n}'] = 'skipped: no reachable source (see kaggle/BLOCKERS.md)'
save()

# ---- official runner, exactly as the official scripts call it (they list all datasets; we pass the available ones), both backbones
os.environ['WANDB_MODE'] = 'offline'
CD = [d for d in ['caltech101', 'dtd', 'eurosat', 'fgvc', 'food101', 'oxford_flowers', 'oxford_pets', 'stanford_cars', 'sun397', 'ucf101'] if d in AV]
OOD = [d for d in ['A', 'R'] if d in AV]
for bb in ['RN50', 'ViT-B/16']:
    for name, lst in [('cross_domain', CD), ('ood', OOD)]:
        if not lst: continue
        log = f'{W}/log_{name}_{bb.replace("/", "")}.txt'
        def go(lst=lst, bb=bb, log=log):
            rc = sh(f'cd {R} && CUDA_VISIBLE_DEVICES=0 {PY} {W}/run_official.py tda_runner.py --config configs --wandb-log --datasets {"/".join(lst)} --backbone {bb} --data-root {D} > {log} 2>&1', check=False)
            sh(f'tail -n 30 {log}', check=False)
            if rc: raise RuntimeError(f'tda_runner exited with code {rc}')
        stage(f'run_{name}_{bb.replace("/", "")}', go)
print('TOTAL_MIN %.1f' % ((time.time() - T0) / 60)); save()
