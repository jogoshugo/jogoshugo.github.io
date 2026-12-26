# Blender: bakes the fine carving (normals) and soft contact shadows of a puppet into pictures, and saves it as a .blend
import bpy,sys,os,time,numpy as np
n=sys.argv[1];OUT=os.path.abspath(sys.argv[2]);T0=time.time();S=1024
H=dict(np.load(f'hi_{n}.npz'));L=dict(np.load(f'o_{n}.npz'));px,py=L['piv'];names=[str(k) for k in L['names']]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=1;sc.render.bake.margin=6;sc.render.threads_mode='FIXED';sc.render.threads=4
def hang(v,k):
    if not k.startswith('arm'):return v
    s=1 if k=='armL' else -1;v=v-np.array([s*px,py,0]);v=np.stack([v[:,1]*s,-v[:,0]*s,v[:,2]],1);return np.stack([-v[:,2]*s,v[:,1],v[:,0]*s],1)
def obj(name,v,t,uv=None,nor=None):
    m=bpy.data.meshes.new(name);m.from_pydata(v.tolist(),[],t.tolist());m.shade_smooth()
    if uv is not None:
        l=m.uv_layers.new(name='UVMap');i=np.zeros(len(m.loops),np.int32);m.loops.foreach_get('vertex_index',i);u=uv[i].copy();u[:,1]=1-u[:,1];l.data.foreach_set('uv',u.astype(np.float32).ravel())
        m.normals_split_custom_set_from_vertices(nor.tolist())
    o=bpy.data.objects.new(name,m);sc.collection.objects.link(o);return o
img=bpy.data.images.new('nor',S,S,float_buffer=True,is_data=True);ao=bpy.data.images.new('ao',S,S,float_buffer=True,is_data=True)
tex=bpy.data.images.load(os.path.abspath(f'o_{n}.png'))
mat=bpy.data.materials.new(n+' paint');mat.use_nodes=True;nt=mat.node_tree;tn=nt.nodes.new('ShaderNodeTexImage');tn.image=img;pt=nt.nodes.new('ShaderNodeTexImage');pt.image=tex;bs=next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED')
nt.links.new(pt.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.45;nt.nodes.active=tn
lo={};hi={}
for k in names:
    lo[k]=obj(k,hang(L[k+'_v'],k),L[k+'_t'],L[k+'_uv'],hang(L[k+'_n']+np.array([(1 if k=='armL' else -1)*px,py,0]),k) if k.startswith('arm') else L[k+'_n']);lo[k].data.materials.append(mat)
    hi[k]=obj(k+'_fine',hang(H[k+'_v'],k),H[k+'_t'])
b=sc.render.bake;b.use_selected_to_active=True;b.cage_extrusion=.012;b.max_ray_distance=.03
for i,k in enumerate(names):
    for o in bpy.data.objects:o.select_set(False)
    hi[k].select_set(True);lo[k].select_set(True);bpy.context.view_layer.objects.active=lo[k];bpy.ops.object.bake(type='NORMAL',normal_space='OBJECT',normal_r='POS_X',normal_g='POS_Y',normal_b='POS_Z',use_clear=i==0)
print('normals',round(time.time()-T0,1),flush=True)
for o in hi.values():o.hide_render=True;o.select_set(False)
b.use_selected_to_active=False;tn.image=ao;sc.cycles.samples=24;w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.16
for i,k in enumerate(names):
    for o in lo.values():o.select_set(False);o.hide_render=(o!=lo[k]) if k.startswith('arm') else o.name.startswith('arm')
    lo[k].select_set(True);bpy.context.view_layer.objects.active=lo[k];bpy.ops.object.bake(type='AO',use_clear=i==0)
px_=lambda im:np.array(im.pixels[:],np.float32).reshape(S,S,4)[::-1,:,:3]
np.savez_compressed(f'bk_{n}.npz',n=(px_(img)*255).clip(0,255).astype(np.uint8),a=(px_(ao)[...,0]*255).clip(0,255).astype(np.uint8))
# leave a tidy file to open: the puppet assembled, z up, fine shapes kept hidden
nt.nodes.remove(tn);tex.pack();bpy.data.images.remove(img);bpy.data.images.remove(ao)
root=bpy.data.objects.new(n,None);sc.collection.objects.link(root);root.rotation_euler[0]=np.pi/2
for d in(lo,hi):
    for k,o in d.items():
        o.parent=root
        if k.startswith('arm'):o.location=((1 if k=='armL' else -1)*float(px),float(py),0);o.rotation_euler[2]=(1 if k=='armL' else -1)*.6
for o in lo.values():o.hide_render=False;o.select_set(False)
for o in hi.values():o.hide_set(True)
os.makedirs(OUT,exist_ok=True);bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/{n}.blend',compress=True)
print('done',round(time.time()-T0,1))
