# PASCAL VOC20: model_type=vanilla, ignore_residual=False
_base_ = '../../external/ClearCLIP/configs/cfg_voc20.py'
model = dict(model_type='vanilla', ignore_residual=False)
test_dataloader = dict(dataset=dict(data_root='../data/VOCdevkit/VOC2012'))
