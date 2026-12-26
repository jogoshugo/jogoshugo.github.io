import numpy as np,onnxruntime as ort,sys,time
from PIL import Image
so=ort.SessionOptions();so.intra_op_num_threads=4
which=sys.argv[1];s=ort.InferenceSession(f'dl/{which}.onnx',so);print([(i.name,i.shape) for i in s.get_inputs()]);inp=s.get_inputs()[0]
R=int(sys.argv[2])
for n in sys.argv[3:]:
  for v in __import__('os').environ.get('V','FSB'):
    im=Image.open(f'v_{n}_{v}.png');m=np.load(f'v_{n}_{v}_m.npy')
    a=np.asarray(im).astype(np.float32);a[~m]=[205,205,207]
    x=np.asarray(Image.fromarray(a.astype(np.uint8)).resize((R,R),Image.LANCZOS)).astype(np.float32)/255
    x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    t=time.time();d=np.squeeze(s.run(None,{inp.name:x})[0]);print(n,v,d.shape,d.min(),d.max(),round(time.time()-t,1),flush=True)
    np.save(f'd_{which}{R}_{n}_{v}.npy',d.astype(np.float32))
