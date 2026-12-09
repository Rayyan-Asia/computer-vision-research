# Kaggle script: MVFA-AD (CVPR 2024), unmodified official code at a pinned commit, trained from scratch (no released checkpoints).
# Version 3 design (after version 2 was cancelled at Kaggle's 12 h cap with the datasets stored inside the saved output):
#  - the repo, data and checkpoints live in /tmp; only logs, timing and the small adapter checkpoints are copied to /kaggle/working, so the saved output is tiny
#  - the work is split by dataset and stage with the constants below, so each notebook run fits well inside one session
#  - every command's real exit code is checked (set -o pipefail), and the status field only says ok if the command succeeded
import os, subprocess, time, json, shutil, glob
OBJS = ['Brain']            # datasets to train and test in this run (few-shot setting, K = 4)
RUN_FEW = True              # train_few.py then test_few.py
RUN_ZERO = False            # train_zero.py (leave-one-out, needs ALL six datasets downloaded) then test_zero.py
W = '/kaggle/working'; T = '/tmp/mvfa'; os.makedirs(T, exist_ok=True)
T0 = time.time(); times = {}; status = {}
def sh(c, check=True, cwd=None):
    print('$', c, flush=True); r = subprocess.run('set -o pipefail; ' + c, shell=True, cwd=cwd, executable='/bin/bash')
    if check and r.returncode: raise SystemExit(f'FAILED (exit {r.returncode}): {c[:150]}')
    return r.returncode
def save(): json.dump({'times_s': times, 'status': status, 'total_s': round(time.time() - T0), 'objs': OBJS}, open(f'{W}/timing.json', 'w'), indent=1)
def stage(name, fn):
    t = time.time()
    try: fn(); status[name] = 'ok'
    except BaseException as e: status[name] = f'failed: {e}'; print('STAGE FAILED', name, e, flush=True)
    times[name] = round(time.time() - t); save(); print(f'[{name}] {status[name][:80]} {times[name]/60:.1f} min', flush=True)
sh('nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv; df -h /tmp /kaggle/working | cat; python --version; pip list 2>/dev/null | grep -i "^torch \\|^torchvision "')
sh('pip -q install gdown ftfy regex kornia 2>&1 | tail -1', check=False)
R = f'{T}/MVFA-AD'
def code():
    # verbatim official repo, pinned commit; no file in it is edited (only weights, data and empty output folders are added where its README says)
    sh(f'cd {T} && rm -rf MVFA-AD && git clone -q https://github.com/MediaBrain-SJTU/MVFA-AD && git -C MVFA-AD checkout -q a30bf7bb2c51772a36e7be58d3c072be480620fe && git -C MVFA-AD status --short | head -3')
    sh(f'mkdir -p {R}/CLIP/ckpt {R}/ckpt/few-shot {R}/ckpt/zero-shot {R}/data')
    sh(f'curl -fsL -o {R}/CLIP/ckpt/ViT-L-14-336px.pt https://openaipublic.azureedge.net/clip/models/3035c92b350959924f9f00213499208652fc7ea050643e8b385c2dac08641f02/ViT-L-14-336px.pt && ls -la {R}/CLIP/ckpt')
stage('code_and_clip_weights', code)
if status['code_and_clip_weights'] != 'ok': raise SystemExit('setup failed')
G = 'https://drive.google.com/uc?id='
D = {'Liver': '1xriF0uiwrgoPh01N6GlzE5zPi_OIJG1I', 'Brain': '1YxcjcQqsPdkDO0rqIVHR5IJbqS9EIyoK', 'Histopathology': '1hueVJZCFIZFHBLHFlv1OhqF8SFjUVHk6',
     'Retina_RESC': '1BqDbK-7OP5fUha5zvS2XIQl-_t8jhTpX', 'Retina_OCT2017': '1GqT0V3_3ivXPAuTn4WbMM6B9i0JQcSnM', 'Chest': '15DhnBAk-h6TGLTUbNLxP8jCCDtwOHAjb'}
NEED = list(D) if RUN_ZERO else OBJS
ok = []
for obj in NEED:
    stage(f'data_{obj}', lambda obj=obj: sh(f'cd {R}/data && gdown -q {G}{D[obj]} -O {obj}.tgz && tar -xf {obj}.tgz && rm {obj}.tgz && ls | head'))
    if status[f'data_{obj}'] == 'ok': ok.append(obj)
sh(f'ls {R}/data; du -sh {R}/data', check=False)
open(f'{W}/wrap.py', 'w').write('''import runpy,sys,time,torch
t=time.time(); sys.argv=sys.argv[1:]; sys.path.insert(0,"%s")
try: runpy.run_path(sys.argv[0],run_name="__main__")
finally: print("WALL_S %%.1f PEAK_MB %%.0f"%%(time.time()-t,torch.cuda.max_memory_allocated()/2**20),flush=True)''' % R)
def run(script, obj, extra=''):
    name = f'{script}_{obj}'; log = f'{W}/log_{name}.txt'
    def go():
        rc = sh(f'cd {R} && python {W}/wrap.py {script}.py --obj {obj} {extra} > {log} 2>&1', check=False)
        sh(f'tail -n 8 {log}', check=False)
        if rc: raise RuntimeError(f'{script} exited with code {rc}')
    stage(name, go)
    for p in glob.glob(f'{R}/ckpt/*/{obj}.pth'): shutil.copy(p, f'{W}/{os.path.basename(os.path.dirname(p))}_{obj}.pth')
if RUN_FEW:
    for obj in OBJS:
        if obj in ok: run('train_few', obj, '--shot 4'); run('test_few', obj, '--shot 4')
if RUN_ZERO:
    for obj in OBJS:
        if obj in ok: run('train_zero', obj); run('test_zero', obj)
print('TOTAL_MIN %.1f' % ((time.time() - T0) / 60)); save()
