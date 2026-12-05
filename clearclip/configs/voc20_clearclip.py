# PASCAL VOC20: model_type=ClearCLIP, ignore_residual=True
_base_ = '../../external/ClearCLIP/configs/cfg_voc20.py'
model = dict(model_type='ClearCLIP', ignore_residual=True)
test_dataloader = dict(dataset=dict(data_root='../data/VOCdevkit/VOC2012'))
