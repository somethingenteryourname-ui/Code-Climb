"""The Code Climb city. 1 Blender unit = 10 app units. X right, Y away from the camera, Z up."""
import os; HERE=os.path.dirname(os.path.abspath(__file__))
import bpy, math, random, sys, json
from mathutils import Vector
R=random.Random(11); D=85.; ZC=5.0
W,H=1240,330                      # app units covered by the picture; x -420..820, y -100..230
sc=None; M={}
def reset():
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.use_denoising=True; c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=4; c.transmission_bounces=3; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False; c.use_adaptive_sampling=True; c.adaptive_threshold=.02
    sc.view_settings.view_transform='Raw'; sc.render.film_transparent=False
# ---------- materials ----------
class N:
    def __init__(s,name): s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear(); s.o=s('OutputMaterial')
    def __call__(s,t,**k):
        n=s.t.nodes.new('ShaderNode'+t)
        for a,v in k.items():
            if hasattr(n,a) and a not in n.inputs: setattr(n,a,v)
        return n
    def l(s,a,b): s.t.links.new(a,b)
def grp(obj_mat,g): obj_mat['g']=g
def surf(name,col,rough=.5,metal=0.,noise=.35,scale=.6,streak=.5,bump=.15,wet=.35):
    n=N(name); p=n('BsdfPrincipled'); n.l(p.outputs[0],n.o.inputs[0]); g=n('NewGeometry')
    a=n('TexNoise'); a.inputs['Scale'].default_value=scale; a.inputs['Detail'].default_value=8; n.l(g.outputs['Position'],a.inputs['Vector'])
    mp=n('VectorMath',operation='MULTIPLY'); mp.inputs[1].default_value=(3.2,3.2,.13); n.l(g.outputs['Position'],mp.inputs[0]); b=n('TexNoise'); b.inputs['Scale'].default_value=1.; b.inputs['Detail'].default_value=5; n.l(mp.outputs[0],b.inputs['Vector'])
    r=n('ValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.66; n.l(a.outputs[0],r.inputs[0]); r.color_ramp.elements[0].color=[c*(1-noise) for c in col]+[1]; r.color_ramp.elements[1].color=[min(1,c*(1+noise)) for c in col]+[1]
    r2=n('ValToRGB'); r2.color_ramp.elements[0].position=.38; r2.color_ramp.elements[1].position=.62; r2.color_ramp.elements[0].color=[1-streak]*3+[1]; n.l(b.outputs[0],r2.inputs[0])
    mx=n('VectorMath',operation='MULTIPLY'); n.l(r.outputs[0],mx.inputs[0]); n.l(r2.outputs[0],mx.inputs[1]); n.l(mx.outputs[0],p.inputs['Base Color'])
    rr=n('MapRange'); rr.inputs[3].default_value=max(.08,rough-wet); rr.inputs[4].default_value=rough+.15; n.l(b.outputs[0],rr.inputs[0]); n.l(rr.outputs[0],p.inputs['Roughness']); p.inputs['Metallic'].default_value=metal
    if bump: f=n('TexNoise'); f.inputs['Scale'].default_value=9; f.inputs['Detail'].default_value=6; n.l(g.outputs['Position'],f.inputs['Vector']); u=n('Bump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.06; n.l(f.outputs[0],u.inputs['Height']); n.l(u.outputs[0],p.inputs['Normal'])
    M[name]=n.m; return n.m
def glow(name,col,power,group):
    n=N(name); e=n('Emission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=power; n.l(e.outputs[0],n.o.inputs[0]); n.m['g']=group; n.m['p']=power; n.m['c']=list(col); M[name]=n.m; return n.m
def rooms(name,power,group,img='rooms'):
    n=N(name); e=n('Emission'); im=n('TexImage'); im.image=bpy.data.images.load(HERE+f'/{img}.png'); v=n('VertexColor'); v.layer_name='Col'; mx=n('VectorMath',operation='MULTIPLY'); n.l(im.outputs[0],mx.inputs[0]); n.l(v.outputs[0],mx.inputs[1]); n.l(mx.outputs[0],e.inputs[0]); e.inputs[1].default_value=power
    gl=n('BsdfGlossy'); gl.inputs['Roughness'].default_value=.05; gl.inputs[0].default_value=(.10,.12,.15,1); ad=n('AddShader'); n.l(e.outputs[0],ad.inputs[0]); n.l(gl.outputs[0],ad.inputs[1]); n.l(ad.outputs[0],n.o.inputs[0]); n.m['g']=group; n.m['p']=power; M[name]=n.m
def road():
    n=N('road'); p=n('BsdfPrincipled'); n.l(p.outputs[0],n.o.inputs[0]); g=n('NewGeometry'); a=n('TexNoise'); a.inputs['Scale'].default_value=.17; a.inputs['Detail'].default_value=4; a.inputs['Roughness'].default_value=.55; n.l(g.outputs['Position'],a.inputs['Vector'])
    pud=n('ValToRGB'); pud.color_ramp.elements[0].position=.47; pud.color_ramp.elements[1].position=.56; pud.color_ramp.elements[0].color=(.035,)*3+(1,); pud.color_ramp.elements[1].color=(.30,)*3+(1,); n.l(a.outputs[0],pud.inputs[0]); n.l(pud.outputs[0],p.inputs['Roughness'])
    f=n('TexNoise'); f.inputs['Scale'].default_value=14; f.inputs['Detail'].default_value=8; n.l(g.outputs['Position'],f.inputs['Vector']); c=n('ValToRGB'); c.color_ramp.elements[0].color=(.012,.013,.016,1); c.color_ramp.elements[1].color=(.05,.052,.06,1); n.l(f.outputs[0],c.inputs[0]); n.l(c.outputs[0],p.inputs['Base Color'])
    m=n('Math',operation='MULTIPLY'); n.l(f.outputs[0],m.inputs[0]); n.l(pud.outputs[0],m.inputs[1]); u=n('Bump'); u.inputs['Strength'].default_value=.9; u.inputs['Distance'].default_value=.05; n.l(m.outputs[0],u.inputs['Height']); n.l(u.outputs[0],p.inputs['Normal']); p.inputs['IOR'].default_value=1.5; M['road']=n.m
# ---------- geometry ----------
class Mesh:
    def __init__(s): s.v=[];s.f=[];s.m=[];s.uv=[];s.c=[];s.mats=[]
    def mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def quad(s,p,m,uv=((0,0),(1,0),(1,1),(0,1)),c=(1,1,1)):
        i=len(s.v); s.v+=p; s.f.append((i,i+1,i+2,i+3)); s.m.append(s.mi(m)); s.uv+=uv; s.c+=[c]*4
    def box(s,x0,x1,y0,y1,z0,z1,m,skip=''):
        a=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        for k,q in dict(f=(0,1,5,4),r=(1,2,6,5),b=(2,3,7,6),l=(3,0,4,7),t=(4,5,6,7),d=(3,2,1,0)).items():
            if k not in skip: s.quad([a[i] for i in q],m)
    def cyl(s,p,q,r,m,n=8):
        p,q=Vector(p),Vector(q); d=(q-p).normalized(); a=d.orthogonal().normalized(); b=d.cross(a); P=[a*math.cos(2*math.pi*i/n)*r+b*math.sin(2*math.pi*i/n)*r for i in range(n)]
        for i in range(n): j=(i+1)%n; s.quad([tuple(p+P[i]),tuple(p+P[j]),tuple(q+P[j]),tuple(q+P[i])],m)
        for i in range(1,n-1,2): s.quad([tuple(q+P[0]),tuple(q+P[i]),tuple(q+P[i+1]),tuple(q+P[min(i+2,n-1)])],m)
    def done(s,name):
        me=bpy.data.meshes.new(name); me.from_pydata(s.v,[],s.f); 
        for m in s.mats: me.materials.append(M[m])
        me.polygons.foreach_set('material_index',s.m); u=me.uv_layers.new(name='UV'); u.data.foreach_set('uv',[x for p in s.uv for x in p]); c=me.color_attributes.new('Col','FLOAT_COLOR','CORNER'); c.data.foreach_set('color',[x for p in s.c for x in (*p,1)]); me.update(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
def cell(): i,j=R.randrange(8),R.randrange(4); e=.01; return ((i/8+e,j/4+e),((i+1)/8-e,j/4+e),((i+1)/8-e,(j+1)/4-e),(i/8+e,(j+1)/4-e))
def facade(b,x0,x1,z0,z1,y,wall,o,face='f'):
    """Windows set into a wall, with frames, sills and floor lines. face f looks at the camera, l and r at the sides."""
    fh,cw,gap,ww=o['fh'],o['cw'],o['gap'],o.get('wh',.62); n=max(1,int((x1-x0-gap)/(cw+gap))); pad=(x1-x0-n*cw-(n-1)*gap)/2; fl=max(1,int((z1-z0)/fh)); d=o.get('deep',.16)
    def P(a,h,z): return (a,y+h,z) if face=='f' else (y-h,a,z) if face=='r' else (y+h,-a if False else a,z)
    def Q(a0,a1,za,zb,h,m,uv=None,c=(1,1,1)):
        p=[P(a0,h,za),P(a1,h,za),P(a1,h,zb),P(a0,h,zb)]
        if face=='l': p=p[::-1]; uv=uv[::-1] if uv else None
        b.quad(p,m,uv or ((0,0),(1,0),(1,1),(0,1)),c)
    def bar(a0,a1,za,zb,h0,h1,m):
        if face=='f': b.box(a0,a1,y+h0,y+h1,za,zb,m,'b')
        elif face=='r': b.box(y-h1,y-h0,a0,a1,za,zb,m)
        else: b.box(y+h0,y+h1,a0,a1,za,zb,m)
    for j in range(fl):
        za=z0+j*fh+fh*(1-ww)*.55; zb=za+fh*ww; office=R.random()<o.get('office',.1); dark=R.random()<.12
        if o.get('band',1): bar(x0,x1,z0+j*fh-.05,z0+j*fh+.05,-.07,.0,o.get('trim','trim'))
        for i in range(n):
            a=x0+pad+i*(cw+gap); on=(not dark) and R.random()<(.88 if office else o['p']); 
            if on:
                k=R.uniform(.25,1.)*o.get('br',1); t=(.62,.85,1.) if office else (1,1,1); tv=R.random()<o.get('tv',.05); Q(a,a+cw,za,zb,-.012,'tv' if tv else 'room',cell(),(k*t[0],k*t[1],k*t[2]))
            else: Q(a,a+cw,za,zb,-.012,'glass')
            if d:
                fr=.07; [bar(p0,p1,q0,q1,-.09,.02,'frame') for p0,p1,q0,q1 in ((a-fr,a,za-fr,zb+fr),(a+cw,a+cw+fr,za-fr,zb+fr),(a,a+cw,zb,zb+fr),(a+cw/2-.025,a+cw/2+.025,za,zb))]; bar(a-.12,a+cw+.12,za-.12,za-.03,-.2,.0,'trim')
                if R.random()<o.get('ac',.12): w=min(cw*.8,.7); bar(a+.1,a+.1+w,za-.62,za-.16,-.42,0,'metal'); bar(a+.16,a+w,za-.56,za-.22,-.45,-.42,'dark')
def shop(b,x0,x1,y,z0,z1,k=None):
    k=R.randrange(4) if k is None else k; i,j=k%2,1-k//2; b.quad([(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],'shop',((i/2+.003,j/2+.003),(i/2+.497,j/2+.003),(i/2+.497,j/2+.497),(i/2+.003,j/2+.497))); n=max(2,int((x1-x0)/1.2)); [b.box(x0+(x1-x0)*q/n-.035,x0+(x1-x0)*q/n+.035,y-.07,y,z0,z1,'frame') for q in range(n+1)]; b.box(x0,x1,y-.07,y,z1-.05,z1+.04,'frame'); b.box(x0,x1,y-.09,y+.02,z0-.3,z0,'trim')
def roof(b,x0,x1,y0,y1,z,n,big=1):
    for _ in range(n):
        w=R.uniform(.5,1.5)*big; x=R.uniform(x0+.2,max(x0+.3,x1-w-.2)); y=R.uniform(y0+.3,max(y0+.4,y1-w-.3)); t=R.random()
        if t<.45: h=R.uniform(.4,1.)*big; b.box(x,x+w,y,y+w*.8,z,z+h,'metal'); b.box(x+w*.1,x+w*.9,y-.03,y,z+h*.2,z+h*.8,'dark')
        elif t<.7: h=R.uniform(1.6,4)*big; b.cyl((x,y,z),(x,y,z+h),.035*big,'dark',5); [b.cyl((x-.3*big,y,z+h*k),(x+.3*big,y,z+h*k),.02*big,'dark',4) for k in (.7,.82,.93)]; R.random()<.4 and b.box(x-.06*big,x+.06*big,y-.06*big,y+.06*big,z+h,z+h+.14*big,'beacon')
        elif t<.86: b.cyl((x+w/2,y+w/2,z+.6*big),(x+w/2,y+w/2,z+1.9*big),w*.5,'rust',14); [b.cyl((x+w*i,y+w*j,z),(x+w*i,y+w*j,z+.7*big),.05*big,'dark',4) for i in(.25,.75) for j in(.25,.75)]
        else: b.cyl((x,y+.3,z+.3),(x+w*1.6,y+.3,z+.3),.16*big,'metal',8)
def building(name,x0,x1,y0,y1,h,wall,o,roofs=4,sides=True):
    b=Mesh(); b.box(x0,x1,y0,y1,0,h,wall,'d'); b.box(x0-.12,x1+.12,y0-.12,y1+.12,h,h+.35,'trim'); b.box(x0+.15,x1-.15,y0+.15,y1-.15,h+.2,h+.36,'dark')
    facade(b,x0+.1,x1-.1,o.get('z0',0),h-.2,y0,wall,o)
    if sides and x0>1.5: facade(b,y0+.2,y1-.2,o.get('z0',0),h-.2,x0,wall,{**o,'ac':0},'l')
    if sides and x1<-1.5: facade(b,y0+.2,y1-.2,o.get('z0',0),h-.2,x1,wall,{**o,'ac':0},'r')
    roof(b,x0,x1,y0,y1,h+.3,roofs,o.get('big',1)); return b.done(name)
def text(s,x,y,z,size,mat,vert=False,depth=.08,font='rubik',align='CENTER'):
    f=bpy.data.fonts.get(font) or bpy.data.fonts.load(HERE+f'/{font}.ttf'); f.name=font
    c=bpy.data.curves.new(s,'FONT'); c.body='\n'.join(s) if vert else s; c.font=f; c.size=size; c.extrude=depth; c.bevel_depth=.012; c.align_x=align; c.space_line=.86; c.materials.append(M[mat]); o=bpy.data.objects.new(s,c); o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,0); sc.collection.objects.link(o); return o
def wire(p,q,sag,r=.02):
    b=Mesh(); L=[]; p,q=Vector(p),Vector(q)
    for i in range(13): t=i/12; v=p.lerp(q,t); v.z-=sag*4*t*(1-t); L.append(v)
    for a,c in zip(L,L[1:]): b.cyl(a,c,r,'dark',4)
    b.done('wire')

def city():
    surf('conc',(.105,.11,.125),.6); surf('conc2',(.085,.095,.125),.55); surf('brick',(.115,.07,.06),.65,noise=.45,scale=1.4); surf('panel',(.06,.075,.10),.36,.4,noise=.25); surf('trim',(.16,.17,.19),.5,streak=.6); surf('metal',(.22,.24,.27),.42,.8,bump=.05); surf('dark',(.018,.02,.026),.45,.3,bump=0); surf('frame',(.03,.033,.04),.35,.7,bump=0); surf('rust',(.16,.07,.035),.7,.2); surf('walk',(.075,.08,.09),.5,noise=.4,scale=2,streak=0,wet=.4); surf('awn',(.32,.02,.045),.5,bump=.05); surf('far',(.055,.065,.09),.7,streak=.3,bump=0)
    n=N('glass'); p=n('BsdfPrincipled'); p.inputs['Base Color'].default_value=(.008,.011,.018,1); p.inputs['Roughness'].default_value=.06; p.inputs['IOR'].default_value=1.6; n.l(p.outputs[0],n.o.inputs[0]); M['glass']=n.m
    road(); rooms('room',2.1,'win'); rooms('tv',1.6,'tv'); glow('beacon',(1,.05,.05),6,'win'); glow('lamp',(1,.68,.36),900,'win'); rooms('shop',2.6,'win','shops'); glow('strip',(.75,.9,1),14,'win')
    glow('pink',(1,.06,.30),9,'pink'); glow('cyan',(.05,.72,1),8,'cyan'); glow('green',(.07,1,.42),8,'green'); glow('screen',(.05,1,.40),2.2,'green'); glow('pinkS',(1,.06,.30),5,'pink'); glow('cyanS',(.05,.72,1),5,'cyan')
    # ground
    g=Mesh(); g.quad([(-140,-60,0),(140,-60,0),(140,400,0),(-140,400,0)],'road'); g.box(-140,140,-3.6,30,0,.16,'walk','db'); g.box(-140,140,-3.75,-3.6,0,.17,'trim','db')
    for i in range(-14,15): g.quad([(i*9-1.8,-15.2,.006),(i*9+1.8,-15.2,.006),(i*9+1.8,-14.9,.006),(i*9-1.8,-14.9,.006)],'trim')
    for i in range(9): g.quad([(-1.9+i*.95,-13.5,.006),(-1.4+i*.95,-13.5,.006),(-1.4+i*.95,-4.6,.006),(-1.9+i*.95,-4.6,.006)],'trim')
    for x,y in((-9,-10),(16,-12),(-40,-9),(45,-10)): g.cyl((x,y,0),(x,y,.012),.6,'metal',18)
    g.done('ground')
    # the tower to climb
    near=dict(fh=2.02,cw=.98,gap=.22,p=.50,z0=2.2,ac=.10,tv=.07,office=.16)
    building('tower',.4,6.8,0,8,18.5,'conc2',near,3); b=Mesh()
    for x in(.4,6.62): b.box(x,x+.18,-.18,0,0,18.5,'trim')
    b.box(.6,6.6,-.05,0,.2,2.0,'dark'); shop(b,1.0,2.7,-.08,.5,1.75,1); b.box(3.2,6.3,-.1,0,.4,1.7,'frame'); [b.box(3.3+i*.75,3.95+i*.75,-.13,-.1,.5,1.6,'glass') for i in range(4)]; b.box(.7,2.9,-1.1,0,1.95,2.08,'metal'); b.box(.75,2.85,-1.08,-1.04,1.93,1.96,'strip')
    ledges=[(-1.7,1.5,8.5),(4.0,7.3,10.3),(-1.4,1.9,12.3),(4.0,7.5,14.3),(-1.2,2.0,16.3)]
    for x0,x1,z in ledges:
        b.box(x0,x1,-1.7,0,z-.16,z,'metal'); b.box(x0,x1,-1.75,-1.68,z-.22,z+.02,'trim'); [b.box(x0+.2+i*.7,x0+.26+i*.7,-1.6,-.05,z-.42,z-.16,'dark') for i in range(int((x1-x0)/.7))]
        for a in(x0+.1,x1-.1): b.cyl((a,-1.6,z-.1),(a,0,z-1.3),.05,'dark',5); b.cyl((a,-.08,z),(a,-.08,z+.8),.035,'metal',5)
        b.cyl((x0+.1,-.08,z+.8),(x1-.1,-.08,z+.8),.035,'metal',5); b.box(x0+.3,x1-.3,-1.6,-1.56,z-.21,z-.17,'cyanS' if x0<0 else 'pinkS')
    for x in(-.05,3.55): b.cyl((x if x>0 else .25,-.14,2),(x if x>0 else .25,-.14,18.4),.07,'metal',6)
    # roof sign
    for x in(1.0,2.9,4.6,6.3): b.cyl((x,.6,18.6),(x,.6,22.2),.06,'dark',5); b.cyl((x,.6,21),(x,2.4,18.7),.05,'dark',5)
    for z in(19.5,21.95): b.cyl((.8,.6,z),(6.5,.6,z),.05,'dark',5)
    b.cyl((6.6,1,18.6),(6.6,1,24.5),.05,'dark',5); b.box(6.5,6.7,.9,1.1,24.5,24.75,'beacon'); b.box(.9,6.4,.42,.55,19.42,19.5,'green'); b.done('towerbits'); text('ROOT',3.65,.5,19.85,2.35,'green')
    # low building with the noodle bar
    building('low',-10.2,-2.2,-.6,7,5.1,'brick',dict(fh=2.2,cw=1.25,gap=.62,p=.45,z0=2.95,ac=.35),2); b=Mesh(); b.box(-10.1,-2.3,-.64,-.6,.16,2.85,'dark')
    x0,x1=-9.6,-4.6; shop(b,x0,x1,-.70,.55,2.2,0); 
    pass
    for i in range(4): a=x0+.6+i*1.25; b.cyl((a,-.76,2.2),(a,-.76,1.9),.012,'dark',4); b.cyl((a,-.76,1.72),(a,-.76,1.9),.14,'lamp' if False else 'strip',10)
    b.box(-4.2,-2.8,-.7,-.62,.2,2.2,'frame'); b.box(-4.1,-2.9,-.73,-.7,.3,2.1,'cyanS'); b.quad([(-10.1,-1.9,2.15),(-2.4,-1.9,2.15),(-2.4,-.6,2.75),(-10.1,-.6,2.75)],'awn'); b.box(-10.1,-2.4,-1.92,-1.88,1.95,2.16,'awn'); b.box(-9.9,-2.6,-.95,-.66,2.86,3.62,'dark')
    b.box(-5.4,-2.35,1,4,5.4,6.9,'conc2'); b.box(-5.55,-2.2,.85,4.1,6.9,7.05,'trim'); b.box(-4.8,-3.9,.95,1,5.45,6.6,'frame'); b.box(-4.9,-3.8,.75,1,6.62,6.72,'strip')
    b.cyl((-9,3,6),(-9,3,8),.75,'rust',16); [b.cyl((-9+i,3+j,5.4),(-9+i,3+j,6.1),.06,'dark',4) for i in(-.5,.5) for j in(-.5,.5)]; b.cyl((-10.1,-.75,.2),(-10.1,-.75,5.2),.08,'metal',6); b.done('noodle'); text('NOODLES 24H',-6.25,-1.0,3.0,.76,'cyan',depth=.05)
    # kiosk
    b=Mesh(); b.box(-13.6,-9.7,-3.2,-1.4,.16,2.1,'panel'); b.box(-13.8,-9.5,-3.5,-1.2,2.1,2.25,'metal'); b.box(-13.3,-11.2,-3.25,-3.2,.9,1.8,'screen'); b.box(-11,-10,-3.24,-3.2,.4,1.8,'frame'); b.box(-13.7,-9.6,-3.52,-3.48,2.05,2.1,'green'); b.done('kiosk')
    # the building with the big screen
    building('data',9.2,17,.6,9,14.6,'panel',dict(fh=1.8,cw=.95,gap=.3,p=.40,z0=2.2,ac=.06,office=.25),6); b=Mesh(); b.box(9.75,14.65,.2,.6,7.35,12.85,'dark'); b.quad([(9.9,.18,7.5),(14.5,.18,7.5),(14.5,.18,12.7),(9.9,.18,12.7)],'screen'); [b.box(9.75+i*1.6,9.85+i*1.6,-.1,.2,13.0,13.08,'metal') for i in range(4)]; b.box(9.6,14.8,-.15,-.05,13.05,13.13,'metal')
    b.box(9.6,16.6,.5,.6,.2,1.95,'glass'); [b.box(9.6+i*1.1,9.68+i*1.1,.42,.6,.2,2,'metal') for i in range(7)]; shop(b,9.8,13.4,.44,.55,1.85,2); b.box(7.75,9.2,-.5,.4,2.4,8.7,'dark'); b.box(7.68,7.76,-.52,-.46,2.4,8.7,'pink'); b.box(9.14,9.22,-.52,-.46,2.4,8.7,'pink'); b.done('screenbits'); text('BYTE',8.47,-.56,7.35,1.62,'pink',True,.04)
    # vending machine, bins, bags
    b=Mesh(); b.box(7.3,8.3,-1.6,-.8,.16,1.95,'panel'); b.box(7.38,8.05,-1.63,-1.6,.6,1.85,'cyanS'); [b.box(7.45+i*.2,7.55+i*.2,-1.66,-1.63,.75+j*.36,.98+j*.36,'awn' if (i+j)%2 else 'trim') for i in range(3) for j in range(3)]; b.box(-1.6,-.6,-.2,.7,.16,1.1,'metal'); b.box(-1.65,-.55,-.25,.75,1.1,1.2,'dark'); b.done('street')
    for x,y,z,r in((-1.9,-.6,.45,.38),(-2.3,-.9,.38,.32),(18,-1,.45,.4)): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=r,location=(x,y,z)); o=bpy.context.object; o.scale.z=.8; o.data.materials.append(M['dark'])
    # lamps
    for x in(-17.6,-36,-54,15.4,34,53):
        b=Mesh(); b.cyl((x,-3,.1),(x,-3,6.2),.09,'metal',8); b.cyl((x,-3,6.2),(x+1.5,-4.4,6.5),.06,'metal',6); b.box(x+1.1,x+2.1,-4.8,-4.4,6.4,6.52,'metal'); b.box(x+1.2,x+2.0,-4.76,-4.44,6.36,6.4,'lamp'); b.done('lamp')
    b=Mesh(); b.cyl((-15.2,-3.2,.1),(-15.2,-3.2,4.4),.08,'dark',8); b.box(-15.45,-14.95,-3.45,-3.1,3.2,4.7,'dark'); b.cyl((-15.2,-3.46,4.35),(-15.2,-3.52,4.35),.15,'pinkS',12); b.done('traffic')
    # neighbours along the street
    walls=['conc','brick','conc2','panel']; signs=['HOTEL','CAFE','24H','TEA','RAMEN','DATA','PLAY','CODE']; k=0
    def row(x,step,stop):
        nonlocal k
        while (x<stop if step>0 else x>stop):
            w=R.uniform(6.5,10.5); a,c=(x,x+w) if step>0 else (x-w,x); h=R.uniform(9,16.5); wl=walls[k%4]; building(f'n{k}',a,c,R.uniform(.2,1.6),10,h,wl,dict(fh=R.uniform(1.8,2.2),cw=R.uniform(.85,1.2),gap=R.uniform(.25,.6),p=R.uniform(.34,.5),z0=2.6,ac=.16,office=.12),5)
            b=Mesh(); b.box(a+.4,c-.4,-.05,.3,.2,2.3,'dark'); shop(b,a+.8,a+.8+w*R.uniform(.35,.7),-.09,.6,2.0) if R.random()<.8 else b.box(a+.8,c-.8,-.12,-.05,.3,2.1,'metal'); b.box(a+.3,c-.3,-1.2,.2,2.3,2.42,'metal'); 
            if k%3==0:
                sx=a+w*.75
                for j in range(3): z=3.4+j*2.1; b.box(sx-1.3,sx+1.3,-1.1,.2,z,z+.06,'dark'); [b.cyl((sx-1.3+i*.52,-1.08,z),(sx-1.3+i*.52,-1.08,z+.8),.02,'dark',4) for i in range(6)]; b.cyl((sx-1.3,-1.08,z+.8),(sx+1.3,-1.08,z+.8),.025,'dark',4); b.cyl((sx-1.1,-.7,z),(sx+1.1,-.7,z+2.1),.05,'dark',4)
            b.done('front'); s=signs[k%8]; m=['pink','cyan','green'][k%3]
            if k%2: q=Mesh(); sx=a+.5 if step>0 else c-.5; q.box(sx-.62,sx+.62,-.9,-.3,3.2,3.6+1.42*len(s),'dark'); q.done('sb'); text(s,sx,-.95,3.6+1.42*(len(s)-1),1.5,m,True,.04)
            else: text(s,(a+c)/2,-1.25,2.6,1.25,m,depth=.05)
            x+=step*(w+R.uniform(.2,2.6)); k+=1
    row(19.5,1,66); row(-20.5,-1,-66); building('gapL',-20,-14.6,3,11,11.5,'conc',dict(fh=2.,cw=.9,gap=.4,p=.42,z0=1,ac=.2),4)
    # rows behind, chosen by how high they reach on screen
    def behind(y,gap,lo,hi,o,mat,wmin,wmax,rf):
        f=D/(D+y); x=-72/f
        while x<72/f:
            w=R.uniform(wmin,wmax); v=R.uniform(lo,hi); cx=(x+w/2)*f
            if -16<cx<-2: v=max(v,(lo+hi)/2)
            h=ZC+(153-v)/10/f; building('b',x,x+w,y,y+w*.8,h,mat,o,rf,abs(cx)>4); x+=w+R.uniform(0,gap)
    behind(24,3,64,120,dict(fh=2.1,cw=1.05,gap=.45,p=.42,ac=0,deep=0,office=.2,br=.85,big=1.4),'conc2',8,14,4)
    behind(64,5,34,104,dict(fh=1.9,cw=1.0,gap=.5,p=.38,ac=0,deep=0,office=.25,br=.75,big=2.,band=0),'far',10,17,2)
    behind(150,12,-14,88,dict(fh=2.0,cw=1.05,gap=.55,p=.36,ac=0,deep=0,office=.3,br=.7,big=3.,band=0),'far',12,22,1)
    behind(300,26,-52,70,dict(fh=2.7,cw=1.5,gap=.8,p=.36,ac=0,deep=0,office=.35,br=.62,big=4.5,band=0),'far',18,34,1)
    for p,q,s in(((-10,-.5,5.2),(-19,2,8),.9),((-2.4,0,5.3),(.4,0,7.4),.4),((6.8,0,13),(9.2,.6,12.4),.35),((6.8,.4,16),(9.2,.8,14.4),.3),((17,.6,11),(23,.5,9.5),.7),((-17.6,-3,5.8),(-36,-3,5.8),1.1),((15.4,-3,5.8),(34,-3,5.8),1.1)): wire(p,q,s)
def camera():
    c=bpy.data.cameras.new('cam'); o=bpy.data.objects.new('cam',c); sc.collection.objects.link(o); sc.camera=o; o.location=(0,-D,ZC); o.rotation_euler=(math.pi/2,0,0); c.sensor_width=36; c.lens=36*D/(W/10); c.clip_end=900
    # picture centre is app y 65, the horizon is 153 at this height
    c.shift_y=((203-ZC*10)-(230-H/2))/W; c.shift_x=0
def unit(p):
    from bpy_extras.object_utils import world_to_camera_view as w; q=w(sc,sc.camera,Vector(p)); return [round(200-W/2+q.x*W,1), round(230-q.y*H,1)]
def world(col,s):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes['Background']; n.inputs[0].default_value=(*col,1); n.inputs[1].default_value=s
def sun(rot,s,col,ang=.15):
    l=bpy.data.lights.new('sun','SUN'); l.energy=s; l.angle=ang; l.color=col; o=bpy.data.objects.new('sun',l); o.rotation_euler=rot; sc.collection.objects.link(o); return o
def only(groups,colors=None):
    for m in M.values():
        if 'g' not in m: continue
        for n in m.node_tree.nodes:
            if n.type=='EMISSION':
                n.inputs[1].default_value=m['p'] if m['g'] in groups else 0
                if 'c' in m: n.inputs[0].default_value=(*(colors or {}).get(m['g'],m['c']),1)
