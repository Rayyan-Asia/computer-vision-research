# Kaggle script: ClearCLIP (ECCV 2024) official code, pinned commit, NO edits to the repo. GPU + Internet on.
# Python 3.10 + torch 1.13.1+cu117 + mmcv 2.0.1 (the authors' stack) are installed into a separate venv because Kaggle's default is Python 3.13 / torch 2.x.
# Big data and the venv live in /tmp so that only logs and results end up in /kaggle/working (the notebook output).
import os, subprocess, time, json, shutil, glob
# v5 reruns only what v4 could not do (COCO-Object); VOC20, VOC21, ADE20K and COCO-Stuff were verified in v4 (set to None to run everything)
ONLY = ['coco_object']
W = '/kaggle/working'; T = '/tmp/cc'; os.makedirs(T, exist_ok=True)
T0 = time.time(); times = {}; status = {}
def sh(c, check=True, cwd=None):
    print('$', c, flush=True); r = subprocess.run('set -o pipefail; ' + c, shell=True, cwd=cwd, executable='/bin/bash')
    if check and r.returncode: raise SystemExit(f'FAILED: {c}')
    return r.returncode
def save():
    json.dump({'times_s': times, 'status': status, 'total_s': round(time.time() - T0)}, open(f'{W}/timing.json', 'w'), indent=1)
def stage(name, fn):
    t = time.time()
    try: fn(); status[name] = 'ok'
    except BaseException as e: status[name] = f'failed: {e}'; print('STAGE FAILED', name, e, flush=True)
    times[name] = round(time.time() - t); save(); print(f'[{name}] {status[name]} {times[name]/60:.1f} min', flush=True)
sh('nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv; df -h /tmp /kaggle/working | cat; python --version')

# ---- environment (the authors' versions)
def env():
    sh('pip -q install uv 2>&1 | tail -1')
    sh(f'uv venv --python 3.10 {T}/venv 2>&1 | tail -2')
    req = '''--extra-index-url https://download.pytorch.org/whl/cu117
--find-links https://download.openmmlab.com/mmcv/dist/cu117/torch1.13/index.html
torch==1.13.1+cu117
torchvision==0.14.1+cu117
mmcv==2.0.1
numpy==1.26.4
einops==0.3.0
fairscale==0.4.13
fsspec==2023.9.0
ftfy==6.2.0
huggingface_hub==0.23.0
matplotlib==3.7.2
mmengine==0.8.4
mmsegmentation==1.1.1
opencv-python==4.8.0.76
openpyxl==3.1.2
Pillow==10.4.0
pycocotools==2.0.7
regex==2023.8.8
safetensors==0.4.3
scipy==1.13.1
timm==0.4.12
tqdm==4.65.2
transformers==4.37.2
yapf==0.40.1
setuptools<70
'''
    open(f'{T}/req.txt', 'w').write(req)
    sh(f'uv pip install --python {T}/venv/bin/python --index-strategy unsafe-best-match -r {T}/req.txt 2>&1 | tail -5')
    sh(f'{T}/venv/bin/python -c "import torch,mmcv,mmseg,mmengine;print(torch.__version__,torch.cuda.is_available(),mmcv.__version__,mmseg.__version__)"')
stage('env', env)
if status['env'] != 'ok': raise SystemExit('environment failed, stopping before any data download')
PY = f'{T}/venv/bin/python'

# ---- official code, pinned, untouched
def code():
    sh(f'cd {T} && rm -rf ClearCLIP && git clone -q https://github.com/mc-lan/ClearCLIP && git -C ClearCLIP checkout -q ad68a40 && git -C ClearCLIP rev-parse HEAD && git -C ClearCLIP status --short | head -3')
stage('code', code)
R = f'{T}/ClearCLIP'; D = f'{T}/data'; os.makedirs(D, exist_ok=True)
open(f'{W}/run_official.py', 'w').write('''import os,runpy,sys,torch
sys.argv=sys.argv[1:]; sys.path.insert(0,os.getcwd())
runpy.run_path(sys.argv[0],run_name="__main__")
print("PEAK_GPU_ALLOCATED_MB %.0f"%(torch.cuda.max_memory_allocated()/2**20),flush=True)''')

# ---- datasets reachable from Kaggle (probe): VOC2012, COCO val + COCO-Stuff maps, ADE20K. Not available: PASCAL Context (label file blocked), Cityscapes (registration).
DS = {}
def voc():
    sh(f'cd {D} && curl -sL -o voc.tar http://host.robots.ox.ac.uk/pascal/VOC/voc2012/VOCtrainval_11-May-2012.tar && tar -xf voc.tar && rm voc.tar && ls VOCdevkit/VOC2012 | head')
    DS['voc20'] = DS['voc21'] = f'{D}/VOCdevkit/VOC2012'
if not ONLY or 'voc20' in ONLY or 'voc21' in ONLY: stage('data_voc', voc)
def ade():
    sh(f'cd {D} && curl -sL -o ade.zip http://data.csail.mit.edu/places/ADEchallenge/ADEChallengeData2016.zip && unzip -q ade.zip && rm ade.zip && ls ADEChallengeData2016')
    DS['ade20k'] = f'{D}/ADEChallengeData2016'
if not ONLY or 'ade20k' in ONLY: stage('data_ade20k', ade)
def coco():
    c = f'{D}/coco_stuff164k'; sh(f'mkdir -p {c}/images {c}/annotations')
    sh(f'cd {c} && curl -sL -o val.zip http://images.cocodataset.org/zips/val2017.zip && unzip -q val.zip -d images && rm val.zip && ls images')
    sh(f'cd {c} && curl -sL -o maps.zip http://calvin.inf.ed.ac.uk/wp-content/uploads/data/cocostuffdataset/stuffthingmaps_trainval2017.zip && unzip -q maps.zip -d annotations && rm maps.zip && ls annotations && ls annotations/train2017 | wc -l && ls annotations/val2017 | wc -l')  # the mmseg converter reads annotations/{train2017,val2017} and asserts all 123,287 maps are present
    # mmsegmentation v1.1.1 own converter (their documented step); we only need the val split, so train maps are dropped first to save time
    sh(f'cd {T} && rm -rf mmseg && git clone -q --branch v1.1.1 --depth 1 https://github.com/open-mmlab/mmsegmentation mmseg')
    sh(f'cd {T}/mmseg && {PY} tools/dataset_converters/coco_stuff164k.py {c} --nproc 4 2>&1 | tail -5')
    DS['coco_stuff164k'] = c
    sh(f'ls {c}; ls {c}/annotations; ls {c}/annotations/val2017 | head -2', check=False)  # informational only (a failing 'head' pipe made v3 report a false failure after the converter printed Done!)
stage('data_coco', coco)
def cocoobj():
    c = DS['coco_stuff164k']; o = f'{D}/coco_object'
    # the authors' converter calls mmcv.mkdir_or_exist / track_progress / track_parallel_progress, which moved to mmengine in mmcv 2.x (AttributeError with their own pinned mmcv 2.0.1).
    # We do NOT edit the script: a wrapper outside the repo aliases the three names before running it unchanged.
    open(f'{W}/shim_cvt.py', 'w').write("import mmcv, mmengine, runpy, sys\nfor n in ('mkdir_or_exist','track_parallel_progress','track_progress'): setattr(mmcv, n, getattr(mmengine, n))\nsys.argv = sys.argv[1:]\nrunpy.run_path(sys.argv[0], run_name='__main__')\n")
    sh(f'cd {R} && {PY} {W}/shim_cvt.py datasets/cvt_coco_object.py {c} -o {o} 2>&1 | tail -3')
    DS['coco_object'] = o
stage('data_coco_object', cocoobj)

# ---- wrapper configs: inherit the official config, only fill the empty data_root and the model variant (the shipped base config is neither plain CLIP nor ClearCLIP)
os.makedirs(f'{W}/cfgs', exist_ok=True)
VARIANTS = {'clip': "model_type='vanilla', ignore_residual=False", 'clearclip': "model_type='ClearCLIP', ignore_residual=True", 'attention_only': "model_type='vanilla', ignore_residual=True"}
CFG = {'voc20': 'cfg_voc20', 'voc21': 'cfg_voc21', 'coco_object': 'cfg_coco_object', 'coco_stuff164k': 'cfg_coco_stuff164k', 'ade20k': 'cfg_ade20k'}
def run(ds, var):
    if ONLY and ds not in ONLY: return
    if ds not in DS: status[f'eval_{ds}_{var}'] = 'skipped: data not available'; return
    cfgp = f'{W}/cfgs/{ds}_{var}.py'
    open(cfgp, 'w').write(f"_base_ = '{R}/configs/{CFG[ds]}.py'\nmodel = dict({VARIANTS[var]})\ntest_dataloader = dict(dataset=dict(data_root='{DS[ds]}'))\n")
    log = f'{W}/log_{ds}_{var}.txt'
    def go():
        rc = sh(f'cd {R} && {PY} {W}/run_official.py eval.py --config {cfgp} --work-dir {T}/work/{ds}_{var} > {log} 2>&1', check=False)
        sh(f'tail -n 25 {log}', check=False)
        if rc: raise RuntimeError(f'eval exited with code {rc}')
    stage(f'eval_{ds}_{var}', go)
for ds in ['voc20', 'voc21', 'coco_object', 'coco_stuff164k', 'ade20k']:
    for var in (['clip', 'attention_only', 'clearclip'] if ds == 'voc20' else ['clip', 'clearclip']): run(ds, var)
for p in glob.glob(f'{T}/work/*/*/*.json') + glob.glob(f'{R}/*.csv') + glob.glob(f'{R}/*.xlsx'): shutil.copy(p, W)
print('TOTAL_MIN %.1f' % ((time.time() - T0) / 60)); save()
