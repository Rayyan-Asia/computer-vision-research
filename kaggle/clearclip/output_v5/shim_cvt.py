import mmcv, mmengine, runpy, sys
for n in ('mkdir_or_exist','track_parallel_progress','track_progress'): setattr(mmcv, n, getattr(mmengine, n))
sys.argv = sys.argv[1:]
runpy.run_path(sys.argv[0], run_name='__main__')
