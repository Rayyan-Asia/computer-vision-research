_base_ = '/tmp/cc/ClearCLIP/configs/cfg_coco_stuff164k.py'
model = dict(model_type='ClearCLIP', ignore_residual=True)
test_dataloader = dict(dataset=dict(data_root='/tmp/cc/data/coco_stuff164k'))
