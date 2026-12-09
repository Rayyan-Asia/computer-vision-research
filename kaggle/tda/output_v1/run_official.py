import os,runpy,sys,torch
sys.argv=sys.argv[1:]; sys.path.insert(0,os.getcwd())
try: runpy.run_path(sys.argv[0],run_name="__main__")
finally: print("PEAK_GPU_ALLOCATED_MB %.0f"%(torch.cuda.max_memory_allocated()/2**20),flush=True)