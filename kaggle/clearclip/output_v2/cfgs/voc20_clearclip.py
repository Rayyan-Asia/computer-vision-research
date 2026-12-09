_base_ = '/tmp/cc/ClearCLIP/configs/cfg_voc20.py'
model = dict(model_type='ClearCLIP', ignore_residual=True)
test_dataloader = dict(dataset=dict(data_root='/tmp/cc/data/VOCdevkit/VOC2012'))
