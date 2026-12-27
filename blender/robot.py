"""Nibble the robot: a hooded hacker bot with a screen for a face. Poses, gear, top view, cars and drone."""
import os; HERE=os.path.dirname(os.path.abspath(__file__))
import bpy, math, sys, json, time
from mathutils import Vector, Matrix
O=HERE+'/out/'; pi=math.pi
def reset(rx,ry,sam):
    global sc,M,ROOT; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; r=sc.render; r.engine='CYCLES'; r.resolution_x=rx; r.resolution_y=ry; r.film_transparent=True; sc.cycles.samples=sam; sc.cycles.use_denoising=True; sc.view_settings.view_transform='Standard'; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.62,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42; M={}
def mat(n,c,rough=.45,metal=0.,emit=0,coat=0,fabric=False):
    if n in M: return M[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if emit: p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=emit
    if coat: p.inputs['Coat Weight'].default_value=coat
    if fabric:
        t=m.node_tree; a=t.nodes.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=60; a.inputs['Detail'].default_value=4; b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.02; t.links.new(a.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],p.inputs['Normal']); p.inputs['Sheen Weight'].default_value=.35
    M[n]=m; return m
def fin(o,m,bev=0,sub=0,par=None):
    o.data.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    for f in o.data.polygons if hasattr(o.data,'polygons') else []: f.use_smooth=True
    if par: o.parent=par
    return o
def box(x,y,z,a,b,c,m,bev=.05,par=None,rot=(0,0,0)): bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot); o=bpy.context.object; o.scale=(a,b,c); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,m,bev,0,par)
def ball(x,y,z,a,b,c,m,par=None): bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,location=(x,y,z)); o=bpy.context.object; o.scale=(a,b,c); return fin(o,m,0,0,par)
def cyl(p,q,r,m,par=None,r2=None,n=32,bev=.015):
    p,q=Vector(p),Vector(q); d=q-p; bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(p+q)/2); o=bpy.context.object; o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return fin(o,m,bev,0,par)
def ring(x,y,z,R_,r,m,rot=(0,0,0),sc_=(1,1,1),par=None): bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=r,major_segments=64,minor_segments=16,location=(x,y,z),rotation=rot); o=bpy.context.object; o.scale=sc_; return fin(o,m,0,0,par)
def empty(x,y,z,rot=(0,0,0)): o=bpy.data.objects.new('e',None); o.location=(x,y,z); o.rotation_euler=rot; sc.collection.objects.link(o); return o
def poly(pts,y0,y1,m,bev=.03,par=None):
    me=bpy.data.meshes.new('p'); n=len(pts); v=[(x,y0,z) for x,z in pts]+[(x,y1,z) for x,z in pts]; me.from_pydata(v,[],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]); me.update(); o=bpy.data.objects.new('p',me); sc.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); return fin(o,m,bev,0,par)
def text(s,x,y,z,size,m,par=None,rot=(pi/2,0,0)): f=bpy.data.fonts.load(HERE+'/mono.ttf',check_existing=True); c=bpy.data.curves.new(s,'FONT'); c.body=s; c.font=f; c.size=size; c.extrude=.008; c.align_x='CENTER'; c.align_y='CENTER'; c.materials.append(m); o=bpy.data.objects.new(s,c); o.location=(x,y,z); o.rotation_euler=rot; sc.collection.objects.link(o); o.parent=par; return o
def light(x,y,z,e,c,size=2,to=(0,0,1.3)): l=bpy.data.lights.new('a','AREA'); l.energy=e; l.color=c; l.size=size; o=bpy.data.objects.new('a',l); o.location=(x,y,z); o.rotation_euler=(Vector(to)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
def cam(loc,to,ortho): c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=ortho; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o); sc.camera=o; return o
# faces -Y in its own space, then turns a little to its left (screen right)
GREEN=(.10,1,.45)
def mats():
    mat('hood',(.022,.030,.042),.85,fabric=True); mat('lining',(.02,.16,.09),.8,fabric=True); mat('steel',(.42,.46,.52),.28,.95); mat('dark',(.03,.035,.045),.4,.6); mat('shell',(.60,.64,.70),.3,.25,coat=.6); mat('glass',(.004,.006,.009),.06,0,coat=1); mat('green',(.03,1,.30),.4,0,1.15); mat('string',(.55,.95,.72),.7); mat('foot',(.10,.12,.15),.4,.5,coat=.4)
def robot(pose):
    mats(); R=empty(0,0,0,(0,0,math.radians(24))); m=M
    # legs and big boots
    for s in(-1,1):
        cyl((s*.30,0,.30),(s*.27,0,.78),.105,m['steel'],R); ring(s*.29,0,.55,.115,.03,m['dark'],par=R); box(s*.32,-.06,.17,.38,.60,.24,m['foot'],.09,R); box(s*.32,-.10,.045,.42,.66,.07,m['dark'],.03,R); box(s*.32,-.375,.17,.24,.02,.045,m['green'],.008,R)
    # hoodie body
    b=ball(0,0,1.13,.60,.46,.55,m['hood'],R); box(0,0,.74,.86,.68,.16,m['hood'],.075,R); box(0,-.405,.93,.56,.13,.26,m['hood'],.06,R,(math.radians(-8),0,0)); text('</>',.0,-.475,1.22,.25,m['green'],R,(pi/2-.10,0,0))
    for s in(-1,1): cyl((s*.13,-.44,1.50),(s*.15,-.49,1.30),.016,m['string'],R); cyl((s*.15,-.49,1.30),(s*.15,-.49,1.25),.022,m['steel'],R)
    # head: a glossy screen inside a hood
    H=empty(0,0,2.02); H.parent=R
    if pose=='sad': H.rotation_euler=(math.radians(9),0,0)
    box(0,.02,0,1.12,.78,.86,m['shell'],.22,H); box(0,-.385,-.01,.96,.06,.68,m['glass'],.12,H)
    h=ball(0,.13,.03,.86,.72,.74,m['hood'],H); bo=ball(0,-.62,-.02,.69,.76,.58,m['hood'],H); bo.hide_render=True; bo.hide_viewport=True; q=h.modifiers.new('cut','BOOLEAN'); q.object=bo; q.operation='DIFFERENCE'; q.solver='EXACT'; 
    # rim of the hood follows the opening
    c=bpy.data.curves.new('rim','CURVE'); c.dimensions='3D'; c.bevel_depth=.062; c.bevel_resolution=6; sp=c.splines.new('NURBS'); K=40; sp.points.add(K-1); sp.use_cyclic_u=True
    for i in range(K):
        a=2*pi*i/K; x=math.cos(a)*.665; z=math.sin(a)*.565-.0; y=.13-.72*math.sqrt(max(.02,1-(x/.86)**2-((z-.03)/.74)**2)); sp.points[i].co=(x,y+.03,z,1)
    o=bpy.data.objects.new('rim',c); c.materials.append(m['hood']); sc.collection.objects.link(o); o.parent=H
    # ears: antenna pods
    for s in(-1,1): cyl((s*.80,.12,.02),(s*.93,.12,.02),.17,m['steel'],H); cyl((s*.93,.12,.02),(s*.955,.12,.02),.10,m['green'],H)
    cyl((.90,.12,.14),(1.0,.14,.74),.022,m['steel'],H); ball(1.0,.14,.78,.055,.055,.055,m['green'],H)
    # arms
    A={'idle':((.16,-.06,-.42),(.10,-.24,-.30)),'happy':((.36,-.08,.30),(.12,-.08,.46)),'sad':((.06,-.02,-.46),(.02,-.12,-.40))}[pose]
    for s in(-1,1):
        p=Vector((s*.50,0,1.42)); u=Vector((s*A[0][0],A[0][1],A[0][2])); f=Vector((s*A[1][0],A[1][1],A[1][2])); e=p+u; w=e+f; ball(*p,.17,.17,.17,m['hood'],R); cyl(p,e,.135,m['hood'],R,.125); ball(*e,.13,.13,.13,m['hood'],R); cyl(e,e+f*.62,.125,m['hood'],R,.115); cyl(e+f*.60,e+f*.70,.128,m['lining'],R); cyl(e+f*.6,w,.06,m['steel'],R); ball(*(w+f.normalized()*.09),.125,.125,.125,m['shell'],R)
        d=f.normalized(); a=d.orthogonal().normalized(); t=d.cross(a)
        for k in range(3): v=a*math.cos(k*2.1)+t*math.sin(k*2.1); cyl(w+d*.14+v*.07,w+d*.30+v*.085,.04,m['dark'],R,.028)
    return R,H
def lights(): light(-3.2,-3.6,4.6,235,(1,.96,.90)); light(3.4,1.6,3.6,330,(.10,.80,1),1.6); light(-3.2,2.4,2.6,250,(1,.08,.42),1.6); light(1.5,-4,.6,45,(.25,1,.55),2)
def gear(k,R,H):
    m=M; red=mat('red',(.62,.03,.05),.8,fabric=True); teal=mat('teal',(.02,.30,.26),.85,fabric=True); yel=mat('yel',(1,.55,.04),.7,fabric=True); gold=mat('gold',(1,.62,.14),.18,1); org=mat('org',(.85,.24,.02),.6,fabric=True); pur=mat('pur',(.13,.05,.42),.8,fabric=True); blu=mat('blu',(.03,.12,.8),.3,coat=.6); G=[]; a=G.append
    if k=='scarf': a(ring(0,-.03,1.56,.50,.125,red,sc_=(1.05,.95,1),par=R)); a(box(-.27,-.52,1.22,.24,.09,.62,red,.04,R,(-.10,.12,0))); [a(cyl((-.36+i*.06,-.55,.92),(-.36+i*.06,-.56,.82),.018,red,R)) for i in range(4)]; a(box(-.265,-.545,1.02,.25,.075,.07,yel,.03,R,(-.10,.12,0)))
    if k=='beanie':
        a(ball(0,.16,.50,.80,.70,.42,teal,H)); a(ring(0,.16,.54,.74,.105,yel,sc_=(1.05,.93,1),par=H)); a(ball(0,.16,.98,.16,.16,.16,yel,H))
        for i in range(16): q=2*pi*i/16; a(cyl((math.cos(q)*.80,.14+math.sin(q)*.70,.56),(math.cos(q)*.2,.14+math.sin(q)*.2,.92),.022,teal,H))
    if k=='shades':
        g=mat('lens',(.02,.01,.03),.04,.3,coat=1)
        for s in(-1,1): a(box(s*.25,-.47,.05,.42,.06,.27,g,.07,H)); a(box(s*.25,-.505,.17,.42,.02,.03,mat('mag',(1,.02,.35),.3,0,1.3),.008,H)); a(cyl((s*.46,-.46,.09),(s*.72,-.30,.09),.03,m['dark'],H))
        a(box(0,-.48,.10,.14,.05,.06,m['dark'],.02,H))
    if k=='nerd':
        for s in(-1,1): a(ring(s*.25,-.49,.02,.205,.036,mat('rimw',(.85,.80,.62),.25,.6),(pi/2,0,0),par=H)); a(cyl((s*.45,-.48,.06),(s*.72,-.30,.08),.026,mat('rimw',(.85,.80,.62),.25,.6),H))
        a(cyl((-.06,-.50,.05),(.06,-.50,.05),.026,m['rimw'],H))
    if k=='lamp': a(ring(0,.13,.42,.72,.075,mat('band',(.75,.32,.02),.7,fabric=True),(.10,0,0),(1.04,.90,1),H)); a(cyl((0,-.60,.55),(0,-.74,.53),.17,m['steel'],H)); a(cyl((0,-.74,.53),(0,-.755,.53),.135,mat('bulb',(1,.88,.55),.3,0,1.6),H))
    if k=='phones':
        for s in(-1,1): a(cyl((s*.84,.10,0),(s*1.02,.10,0),.27,blu,H,bev=.05)); a(cyl((s*1.02,.10,0),(s*1.035,.10,0),.15,mat('cy',(.02,.65,1),.4,0,1.3),H))
        c=bpy.data.curves.new('hb','CURVE'); c.dimensions='3D'; c.bevel_depth=.055; sp=c.splines.new('NURBS'); sp.points.add(12); sp.use_endpoint_u=True
        for i in range(13): q=pi*i/12; sp.points[i].co=(math.cos(q)*.96,.10,math.sin(q)*.86+.05,1)
        o=bpy.data.objects.new('hb',c); c.materials.append(blu); sc.collection.objects.link(o); o.parent=H; a(o)
    if k=='wizard': a(cyl((0,.10,.52),(0,.10,.57),1.02,pur,H)); a(cyl((0,.10,.55),(.08,.16,1.12),.66,pur,H,.32)); a(cyl((.08,.16,1.10),(.40,.20,1.50),.325,pur,H,.03)); a(ring(0,.10,.63,.64,.05,gold,par=H)); [a(ball(x,y,z,.055,.03,.055,mat('star',(1,.65,.08),.3,0,1.3),H)) for x,y,z in((-.25,-.42,.86),(.20,-.36,.98),(.02,-.40,.76))]
    if k=='crown':
        a(cyl((0,.12,.60),(0,.12,.82),.60,gold,H,.66)); 
        for i in range(8): q=2*pi*i/8+.2; x,y=math.cos(q)*.63,.12+math.sin(q)*.63; a(cyl((x,y,.80),(x*1.07,.12+(y-.12)*1.07,1.12),.14,gold,H,.01,16)); a(ball(x*1.07,.12+(y-.12)*1.07,1.14,.05,.05,.05,mat('ruby',(.9,.02,.10),.1,0,2,1),H))
    if k=='cape':
        me=bpy.data.meshes.new('cape'); U,V=22,16; v=[]; 
        for j in range(V+1):
            for i in range(U+1): t=j/V; q=(i/U-.5); w=.52+.62*t; v.append((q*2*w-.16*t*t,.40+.55*t**1.5+.07*math.sin(i*1.35)*t-abs(q)*.42*(1-t*.4),1.58-1.40*t))
        me.from_pydata(v,[],[(j*(U+1)+i,j*(U+1)+i+1,(j+1)*(U+1)+i+1,(j+1)*(U+1)+i) for j in range(V) for i in range(U)]); o=bpy.data.objects.new('cape',me); sc.collection.objects.link(o); fin(o,red,0,2,R); s=o.modifiers.new('t','SOLIDIFY'); s.thickness=.035; a(o); a(ring(0,-.02,1.57,.47,.055,gold,sc_=(1.05,.95,1),par=R))
    if k=='pack':
        a(box(0,.66,1.16,.86,.44,.92,org,.14,R)); a(box(0,.90,1.00,.60,.14,.46,org,.06,R)); a(cyl((-.44,.62,1.72),(.44,.62,1.72),.13,teal,R))
        for s in(-1,1): a(box(s*.34,-.40,1.22,.12,.05,.60,org,.02,R,(-.12,0,0))); a(box(s*.55,.60,1.05,.16,.30,.40,org,.05,R))
    return G
W0,H0=520,520
def shot(name): sc.render.filepath=O+name+'.png'; bpy.ops.render.render(write_still=True)
def stage(pose): reset(W0,H0,56); R,H=robot(pose); lights(); cam((0,-9,2.55),(0,0,1.72),4.15); return R,H

def face(R,H,pose):
    from bpy_extras.object_utils import world_to_camera_view as w; bpy.context.view_layer.update(); P=[w(sc,sc.camera,H.matrix_world@Vector((x,-.418,z-.01))) for x,z in((-.48,.34),(.48,.34),(-.48,-.34))]; P=[(q.x*100,100-q.y*100) for q in P]; a,b,c=P
    return [round(v,4) for v in((b[0]-a[0])/96,(b[1]-a[1])/96,(c[0]-a[0])/68,(c[1]-a[1])/68,a[0],a[1])]
GEAR=['scarf','beanie','shades','lamp','pack','phones','cape','wizard','nerd','crown']
def car(kind):
    reset(560,190,64); paint=mat('paint',(.045,.05,.075) if kind==1 else (.30,.018,.05),.22,.7,coat=1); d=mat('dark',(.012,.014,.018),.35,.4); g=mat('glass',(.006,.01,.016),.04,0,coat=1); al=mat('al',(.4,.43,.48),.25,1); W=mat('white',(1,.90,.70),.3,0,2.5); Rd=mat('red',(1,.01,.03),.3,0,1.6); N=mat('neon',(.01,.62,1) if kind==1 else (1,.03,.38),.3,0,1.2)
    if kind==1: body=[(-3.05,.42),(-3.1,.95),(-2.95,1.12),(-1.75,1.20),(1.35,1.18),(2.75,1.02),(3.08,.82),(3.1,.42)]; top=[(-1.95,1.18),(-1.25,1.72),(.25,1.78),(1.55,1.17)]; gl=[(-1.62,1.22),(-1.12,1.64),(.20,1.70),(1.22,1.22)]
    else: body=[(-2.9,.42),(-3.0,1.05),(-2.9,1.32),(1.55,1.32),(2.7,1.12),(3.05,.86),(3.05,.42)]; top=[(-2.86,1.30),(-2.70,2.12),(.75,2.16),(1.75,1.30)]; gl=[(-.55,1.38),(-.55,2.02),(.68,2.05),(1.42,1.38)]
    poly(body,-1.02,1.02,paint,.09); poly(top,-.84,.84,paint,.10); poly(gl,-.87,.87,g,.02)
    if kind==1: box(-.50,-.885,1.45,.07,.03,.52,paint,.01)
    else: box(-1.7,-.86,1.72,1.7,.03,.42,d,.02); 
    for x in(-1.95,1.95): cyl((x,-1.06,.43),(x,1.06,.43),.52,d,n=48); cyl((x,-1.05,.43),(x,-.70,.43),.43,d,n=48,bev=.05); cyl((x,-1.09,.43),(x,-1.02,.43),.29,al,n=48); ring(x,-1.08,.43,.31,.018,N,(pi/2,0,0)); [cyl((x,-1.10,.43),(x+math.cos(k*1.257)*.27,-1.10,.43+math.sin(k*1.257)*.27),.03,d) for k in range(5)]
    box(0,-1.03,.50,2.6,.03,.035,N,.005); box(3.05,-.62,.86,.10,.55,.09,W,.02); box(-3.05,0,1.0,.08,1.9,.08,Rd,.02); box(.0,-1.03,.92,4.6,.012,.015,d,.002); box(-.55,-1.035,.86,.22,.02,.03,al,.005)
    if kind==2: box(-1.0,0,2.22,.9,.5,.16,N,.03)
    light(0,-6,6,260,(.45,.6,1),5,(0,0,.8)); light(-5,-3,2,150,(1,.2,.5),2,(0,0,.8)); light(5,-3,3,170,(1,.65,.35),2,(0,0,.8)); light(0,2,5,260,(.3,.8,1),4,(0,0,.8)); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.18; cam((0,-20,2.6),(0,0,1.05),6.9); shot(f'car{kind}')
def drone():
    reset(240,130,64); d=mat('dark',(.05,.06,.08),.35,.5,coat=.4); al=mat('al',(.4,.43,.48),.25,1); W=mat('white',(1,1,1),.3,0,3); b=mat('blur',(.6,.7,.85),.5); b.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.30; box(0,0,0,.95,.7,.28,d,.12); ball(0,-.12,-.20,.20,.20,.18,d); cyl((0,-.12,-.30),(0,-.12,-.36),.14,W)
    for x in(-1,1):
        for y in(-.7,.7): cyl((0,0,.02),(x*1.05,y,.14),.045,al); cyl((x*1.05,y,.08),(x*1.05,y,.26),.08,d); cyl((x*1.05,y,.27),(x*1.05,y,.275),.62,b,bev=0)
        cyl((x*.35,0,-.1),(x*.45,0,-.45),.025,al); cyl((x*.45,-.4,-.45),(x*.45,.4,-.45),.03,d); ball(x*1.05,-.7,.10,.05,.05,.05,mat('r' if x<0 else 'g',(1,.03,.05) if x<0 else (.1,1,.4)  ,.3,0,1.5))
    light(0,-4,4,160,(.6,.75,1),3,(0,0,0)); light(-3,-2,-2,60,(1,.3,.5),2,(0,0,0)); cam((0,-10,1.6),(0,0,-.03),3.6); shot('drone')
def top():
    reset(200,200,48); R,H=robot('idle'); R.rotation_euler=(0,0,pi/2); light(-2,2,6,420,(1,.97,.92)); light(3,-2,4,160,(.3,.9,1)); c=cam((0,0,9),(0,0,0),2.75); c.rotation_euler=(0,0,0); shot('top')
if __name__=='__main__':
    want=sys.argv[1:]; F={}
    if 'bots' in want:
        for pose in('idle','happy','sad'):
            R,H=stage(pose); F[pose]=face(R,H,pose); shot('bot_'+pose); body=[o for o in sc.objects if o.type in('MESH','CURVE','FONT')]
            for o in body: o.is_holdout=True
            for k in GEAR:
                for o in body: o.is_holdout=True
                G=gear(k,R,H); shot(f'{k}_{pose}'); [bpy.data.objects.remove(o,do_unlink=True) for o in list(sc.objects) if o not in body and o.type in('MESH','CURVE','FONT')]
            print(pose,flush=True)
        json.dump(F,open(O+'face.json','w')); print(F)
    if 'cars' in want: car(1); car(2); drone(); top()
