import os; HERE=os.path.dirname(os.path.abspath(__file__))
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import scene as S, bpy, time, json, math
S.reset(); S.city(); S.camera(); s=bpy.context.scene; s.render.resolution_x=2480; s.render.resolution_y=660; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGB'; s.render.image_settings.color_depth='16'
def go(name,samples,vt='Standard',exp=0):
    s.cycles.samples=samples; s.view_settings.view_transform=vt; s.view_settings.exposure=exp; s.render.filepath=HERE+f'/out/{name}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print(name,round(time.time()-t),'s',flush=True)
S.world((0,0,0),0)
# depth and surface direction, painted by an override material
n=S.N('data'); e=n('Emission'); g=n('NewGeometry'); c=n('CameraData'); x=n('SeparateXYZ'); n.l(g.outputs['Normal'],x.inputs[0]); m=lambda op,a,b: (lambda q:([n.l(v,q.inputs[i]) if hasattr(v,'links') else setattr(q.inputs[i],'default_value',v) for i,v in enumerate((a,b))],q.outputs[0])[1])(n('Math',operation=op))
d=m('DIVIDE',m('LOGARITHM',m('DIVIDE',c.outputs['View Z Depth'],50.),math.e),math.log(12.)); k=n('CombineXYZ'); n.l(m('SUBTRACT',1.,m('MULTIPLY',d,.94)),k.inputs[0]); n.l(m('ADD',m('MULTIPLY',x.outputs[0],.5),.5),k.inputs[1]); n.l(m('ADD',m('MULTIPLY',x.outputs[2],.5),.5),k.inputs[2]); n.l(k.outputs[0],e.inputs[0]); n.l(e.outputs[0],n.o.inputs[0])
L=bpy.context.view_layer; L.material_override=n.m; s.cycles.use_denoising=False; s.cycles.max_bounces=0; go('data',12,'Raw'); L.material_override=None; s.cycles.use_denoising=True; s.cycles.max_bounces=6
Q=int(sys.argv[1]) if len(sys.argv)>1 else 72
S.only({'win'}); go('win',Q,exp=-.7)
S.only({'pink','green','cyan'},{'pink':(1,0,0),'green':(0,1,0),'cyan':(0,0,1)}); go('neon',Q,exp=-1)
S.only(set()); S.world((.26,.28,.52),1.); go('sky',Q,exp=0); S.world((0,0,0),0)
S.only({'tv'},{}); s1=S.sun((math.radians(52),0,math.radians(-48)),2.6,(1,0,0)); s2=S.sun((math.radians(52),0,math.radians(48)),2.6,(0,1,0))
t=S.M['tv']; nt=t.node_tree; em=[q for q in nt.nodes if q.type=='EMISSION'][0]; l=em.inputs[0].links[0]; src=l.from_socket; bw=nt.nodes.new('ShaderNodeRGBToBW'); cx=nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(src,bw.inputs[0]); nt.links.new(bw.outputs[0],cx.inputs[2]); nt.links.new(cx.outputs[0],em.inputs[0]); go('flash',Q)
print('ALL DONE',flush=True)
