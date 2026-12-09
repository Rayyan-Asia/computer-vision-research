_base_ = '/tmp/cc/ClearCLIP/configs/cfg_coco_stuff164k.py'
model = dict(model_type='vanilla', ignore_residual=False)
test_dataloader = dict(dataset=dict(data_root='/tmp/cc/data/coco_stuff164k'))
