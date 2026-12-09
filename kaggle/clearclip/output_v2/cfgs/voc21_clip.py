_base_ = '/tmp/cc/ClearCLIP/configs/cfg_voc21.py'
model = dict(model_type='vanilla', ignore_residual=False)
test_dataloader = dict(dataset=dict(data_root='/tmp/cc/data/VOCdevkit/VOC2012'))
