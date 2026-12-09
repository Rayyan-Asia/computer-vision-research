# CPU-only probe: which dataset URLs the TDA and ClearCLIP official docs use are reachable from Kaggle, and how big they are.
import subprocess, json
U = {
 'tda/caltech101': 'http://www.vision.caltech.edu/Image_Datasets/Caltech101/101_ObjectCategories.tar.gz',
 'tda/pets_images': 'https://www.robots.ox.ac.uk/~vgg/data/pets/data/images.tar.gz',
 'tda/cars_test': 'http://ai.stanford.edu/~jkrause/car196/cars_test.tgz',
 'tda/cars_annos': 'http://ai.stanford.edu/~jkrause/car196/cars_test_annos_withlabels.mat',
 'tda/flowers': 'https://www.robots.ox.ac.uk/~vgg/data/flowers/102/102flowers.tgz',
 'tda/food101': 'https://data.vision.ee.ethz.ch/cvl/datasets_extra/food-101/food-101.tar.gz',
 'tda/aircraft': 'https://www.robots.ox.ac.uk/~vgg/data/fgvc-aircraft/archives/fgvc-aircraft-2013b.tar.gz',
 'tda/sun397': 'http://vision.princeton.edu/projects/2010/SUN/SUN397.tar.gz',
 'tda/dtd': 'https://www.robots.ox.ac.uk/~vgg/data/dtd/download/dtd-r1.0.1.tar.gz',
 'tda/eurosat': 'http://madm.dfki.de/files/sentinel/EuroSAT.zip',
 'tda/imagenetv2': 'https://s3-us-west-2.amazonaws.com/imagenetv2public/imagenetv2-matched-frequency.tar.gz',
 'tda/imagenet-a': 'https://people.eecs.berkeley.edu/~hendrycks/imagenet-a.tar',
 'tda/imagenet-r': 'https://people.eecs.berkeley.edu/~hendrycks/imagenet-r.tar',
 'cc/voc2012': 'http://host.robots.ox.ac.uk/pascal/VOC/voc2012/VOCtrainval_11-May-2012.tar',
 'cc/voc2010': 'http://host.robots.ox.ac.uk/pascal/VOC/voc2010/VOCtrainval_03-May-2010.tar',
 'cc/context_json': 'https://codalabuser.blob.core.windows.net/public/trainval_merged.json',
 'cc/coco_val2017': 'http://images.cocodataset.org/zips/val2017.zip',
 'cc/coco_stuffthingmaps': 'http://calvin.inf.ed.ac.uk/wp-content/uploads/data/cocostuffdataset/stuffthingmaps_trainval2017.zip',
 'cc/ade20k': 'http://data.csail.mit.edu/places/ADEchallenge/ADEChallengeData2016.zip',
}
out = {}
for k, u in U.items():
    r = subprocess.run(f'curl -sIL --max-time 40 "{u}"', shell=True, capture_output=True, text=True)
    st = [l for l in r.stdout.splitlines() if l.startswith('HTTP/')]
    ln = [l for l in r.stdout.splitlines() if l.lower().startswith('content-length')]
    out[k] = {'status': st[-1] if st else 'no response', 'size_mb': round(int(ln[-1].split(':')[1]) / 1e6) if ln else None}
    print(k, out[k], flush=True)
subprocess.run('df -h /kaggle/working /kaggle/temp /tmp 2>&1; nvidia-smi 2>&1 | head -3; python --version; pip list 2>/dev/null | grep -i "^torch \\|torchvision"', shell=True)
json.dump(out, open('/kaggle/working/probe.json', 'w'), indent=1)
