# Kaggle script: full MVFA-AD (CVPR 2024) pipeline from scratch (train then test), unmodified official code, pinned commit.
import os, subprocess, sys, time, json, glob
def sh(c, check=True):
    print('$', c, flush=True); r = subprocess.run(c, shell=True)
    if check and r.returncode: raise SystemExit(f'failed: {c}')
    return r.returncode
sh('pip -q install gdown ftfy regex kornia 2>&1 | tail -1', False)
sh('nvidia-smi --query-gpu=name,memory.total --format=csv')
W = '/kaggle/working'; os.chdir(W)
# verbatim official repo, pinned commit; no file in it is edited (only checkpoints/data are added where its README says)
sh('rm -rf MVFA-AD && git clone -q https://github.com/MediaBrain-SJTU/MVFA-AD && git -C MVFA-AD checkout -q a30bf7bb2c51772a36e7be58d3c072be480620fe && git -C MVFA-AD status --short | head -3')
os.chdir(W + '/MVFA-AD')
G = 'https://drive.google.com/uc?id='
sh('mkdir -p CLIP/ckpt ckpt data')
sh('curl -sL -o CLIP/ckpt/ViT-L-14-336px.pt https://openaipublic.azureedge.net/clip/models/3035c92b350959924f9f00213499208652fc7ea050643e8b385c2dac08641f02/ViT-L-14-336px.pt && ls -la CLIP/ckpt')
sh('mkdir -p ckpt/few-shot ckpt/zero-shot')  # empty output folders, as in the README file structure; NO released checkpoints are used
D = {'Liver': '1xriF0uiwrgoPh01N6GlzE5zPi_OIJG1I', 'Brain': '1YxcjcQqsPdkDO0rqIVHR5IJbqS9EIyoK', 'Histopathology': '1hueVJZCFIZFHBLHFlv1OhqF8SFjUVHk6',
     'Retina_RESC': '1BqDbK-7OP5fUha5zvS2XIQl-_t8jhTpX', 'Retina_OCT2017': '1GqT0V3_3ivXPAuTn4WbMM6B9i0JQcSnM', 'Chest': '15DhnBAk-h6TGLTUbNLxP8jCCDtwOHAjb'}
ok = []
for obj, fid in D.items():
    rc = sh(f'cd data && gdown -q {G}{fid} -O {obj}.tgz && tar -xf {obj}.tgz && rm {obj}.tgz', False)
    if rc == 0: ok.append(obj)
sh('ls data; du -sh data ckpt CLIP/ckpt')
T0 = time.time(); times = {}
wrap = '''import runpy,sys,time,torch
t=time.time(); sys.argv=sys.argv[1:]; sys.path.insert(0,"/kaggle/working/MVFA-AD")
try: runpy.run_path(sys.argv[0],run_name="__main__")
finally: print("WALL_S %.1f PEAK_MB %.0f"%(time.time()-t,torch.cuda.max_memory_allocated()/2**20),flush=True)'''
open(W + '/wrap.py', 'w').write(wrap)
def stage(script, obj, extra=''):
    t = time.time(); log = f'{W}/log_{script}_{obj}.txt'
    rc = sh(f'python {W}/wrap.py {script}.py --obj {obj} {extra} > {log} 2>&1', False)
    el = time.time() - t; times[f'{script}_{obj}'] = round(el)
    tail = open(log).read().strip().splitlines()[-4:]
    print(f'[{script} {obj}] rc={rc} {el/60:.1f} min'); print('\n'.join(tail), flush=True)
    json.dump({'times_s': times, 'total_s': round(time.time() - T0)}, open(f'{W}/timing.json', 'w'), indent=1)
    return rc
# full pipeline as the authors describe it: train (README "Training"), then test (README "Quick Start")
for obj in ok: stage('train_few', obj, '--shot 4')
for obj in ok: stage('train_zero', obj)
for obj in ok: stage('test_few', obj, '--shot 4')
for obj in ok: stage('test_zero', obj)
print('TOTAL_MIN %.1f' % ((time.time() - T0) / 60))
