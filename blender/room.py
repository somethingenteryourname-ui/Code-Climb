import os; HERE=os.path.dirname(os.path.abspath(__file__))
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import scene as S, bpy, math, random
from mathutils import Vector
S.reset(); sc=bpy.context.scene; R=random.Random(5); M=S.M
S.surf('wall',(.10,.11,.135),.7,scale=.9,streak=.35); S.surf('floor',(.055,.058,.07),.34,noise=.4,scale=.8,streak=0,wet=.18); S.surf('wood',(.16,.085,.04),.4,noise=.5,scale=.9); S.surf('metal',(.20,.22,.25),.35,.85,bump=.02); S.surf('dark',(.018,.02,.026),.4,.3,bump=0); S.surf('trim',(.05,.055,.065),.4,.5); S.surf('rug',(.05,.02,.13),.95,noise=.3,scale=3,streak=0,wet=0); S.surf('couch',(.03,.10,.09),.85,noise=.2,wet=0); S.surf('box',(.22,.13,.06),.8)
S.glow('g',(.05,1,.38),2.2,'a'); S.glow('p',(1,.05,.32),2.6,'a'); S.glow('c',(.05,.65,1),2.0,'a'); S.glow('w',(1,.70,.38),9,'a'); S.glow('r',(1,.05,.05),2,'a')
S.rooms('mon',1.5,'a','monitors'); S.rooms('view',1.0,'a','view')
b=S.Mesh(); b.quad([(-14,-14,0),(14,-14,0),(14,4,0),(-14,4,0)],'floor'); b.box(-14,-3.6,4,4.4,0,9,'wall'); b.box(3.9,14,4,4.4,0,9,'wall'); b.box(-3.6,3.9,4,4.4,0,1.5,'wall'); b.box(-3.6,3.9,4,4.4,5.9,9,'wall'); b.quad([(-6,7,0),(6.3,7,0),(6.3,7,7),(-6,7,7)],'view')
for x in(-3.6,-1.1,1.4,3.8): b.box(x-.07,x+.07,3.85,4.1,1.5,5.9,'trim')
for z in(1.5,3.9,5.85): b.box(-3.7,4,3.85,4.1,z-.06,z+.06,'trim')
b.box(-3.9,4.2,3.6,4,1.36,1.5,'metal')
for i in range(-14,15,2): b.box(i-.02,i+.02,3.97,4,5.9,9,'dark')
b.box(-14,14,3.2,3.5,6.9,7.15,'metal'); b.cyl((-14,3.1,6.5),(14,3.1,6.5),.1,'dark',10)
# desk and monitors
b.box(-10.6,-4.4,.9,3.4,1.75,1.92,'wood'); [b.box(x,x+.15,y,y+.15,0,1.75,'metal') for x in(-10.4,-4.75) for y in(1.1,3.1)]
def mon(x0,x1,y,z0,z1,k,t=0):
    u=k/3; b.box(x0-.07,x1+.07,y,y+.12,z0-.07,z1+.07,'dark'); b.quad([(x0,y-.005,z0),(x1,y-.005,z0),(x1,y-.005,z1),(x0,y-.005,z1)],'mon',((u+.003,.01),(u+.33,.01),(u+.33,.99),(u+.003,.99))); b.cyl(((x0+x1)/2,y+.2,1.92),((x0+x1)/2,y+.2,z0+.3),.07,'metal'); b.box((x0+x1)/2-.4,(x0+x1)/2+.4,y-.1,y+.5,1.92,1.96,'metal')
mon(-10.2,-7.75,2.4,2.3,4.0,0); mon(-7.5,-5.0,2.4,2.3,4.0,1); mon(-8.9,-6.4,2.9,4.25,5.9,2)
b.box(-8.6,-6.7,1.3,1.75,1.92,1.98,'dark'); [b.box(-8.55+i*.123,-8.45+i*.123,1.34+j*.1,1.41+j*.1,1.98,2.0,'g' if (i+j)%4 else 'c') for i in range(15) for j in range(4)]; b.box(-6.3,-6.05,1.4,1.7,1.92,1.99,'trim'); b.cyl((-5.2,1.5,1.92),(-5.2,1.5,2.3),.15,'p' if 0 else 'couch',16)
b.box(-10.3,-9.2,1.6,3.0,0.1,1.45,'dark'); b.box(-10.25,-9.25,1.57,1.6,.2,.26,'p'); b.box(-10.25,-9.25,1.57,1.6,1.3,1.36,'c')
# server racks
for x in(5.2,7.4):
    b.box(x,x+1.95,2.1,3.7,0,5.6,'dark'); b.box(x-.04,x+.06,2.04,2.12,0,5.6,'metal'); b.box(x+1.9,x+2.0,2.04,2.12,0,5.6,'metal')
    for j in range(15): z=.3+j*.35; b.box(x+.12,x+1.84,2.04,2.1,z,z+.27,'trim'); [b.box(x+.2+i*.13,x+.26+i*.13,2.02,2.04,z+.10,z+.16,R.choice(['g','g','g','c','r'])) for i in range(12) if R.random()<.5]; b.box(x+1.4,x+1.78,2.02,2.04,z+.06,z+.2,'dark')
for i in range(5): b.cyl((5.6+i*.25,2.2,5.6),(5.2+i*.5,3.0,6.9),.04,R.choice(['dark','couch','p' if 0 else 'dark']),6)
# shelf, boxes, lamp, rug, cables
b.box(9.9,13.5,3.0,4,3.4,3.52,'wood'); [b.box(10+i*.42,10.32+i*.42,3.3,3.9,3.52,3.52+R.uniform(.5,1.0),R.choice(['couch','box','trim','rug'])) for i in range(8)]; b.box(9.9,11.6,2.6,3.9,0,1.3,'box'); b.box(10.2,11.3,2.8,3.8,1.3,2.2,'box'); b.box(12,13.6,2.4,3.8,0,1.6,'trim')
b.box(-13.6,-11.4,2.4,3.9,0,2.4,'trim'); b.box(-13.4,-11.6,2.35,2.4,.3,1.1,'metal'); b.box(-13.4,-11.6,2.35,2.4,1.3,2.1,'metal'); b.cyl((-12.5,3,2.4),(-12.5,3,3.3),.05,'metal'); b.cyl((-12.5,3,3.3),(-12.5,3,3.9),.42,'w',20)
n=40; [b.quad([(0,-1.2,.012),(math.cos(2*math.pi*i/n)*3.6,-1.2+math.sin(2*math.pi*i/n)*2.2,.012),(math.cos(2*math.pi*(i+.5)/n)*3.6,-1.2+math.sin(2*math.pi*(i+.5)/n)*2.2,.012),(math.cos(2*math.pi*(i+1)/n)*3.6,-1.2+math.sin(2*math.pi*(i+1)/n)*2.2,.012)],'rug') for i in range(n)]
b.done('room'); [S.wire(p,q,s,.04) for p,q,s in(((-4.5,3.9,6.4),(5.3,3.9,6.6),.5),((-4.5,3.8,.05),(5.3,3,.05),0),((-9,3.9,6.4),(-4.5,3.9,6.4),.35))]
S.text('NIBBLE',7.4,3.9,7.35,1.25,'g',depth=.05); S.text('</>',-7.6,3.92,7.3,1.5,'p',depth=.05)
w=S.world((.18,.22,.45),.10)
for x,y,z,e,c in((0,-9,8.5,260,(.55,.65,1)),(0,5.5,4.5,240,(.7,.35,.9)),(-7.4,1.2,3.4,90,(.3,1,.65))): l=bpy.data.lights.new('a','AREA'); l.energy=e; l.color=c; l.size=4; o_=1; o=bpy.data.objects.new('a',l); o.location=(x,y,z); o.rotation_euler=(Vector((0,0,.8))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler(); o.visible_glossy=False; o.visible_camera=False; sc.collection.objects.link(o)
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); o.location=(0,-19,3.4); o.rotation_euler=(math.pi/2,0,0); c.sensor_width=36; c.lens=30; c.shift_y=.012; sc.collection.objects.link(o); sc.camera=o
sc.render.resolution_x=1600; sc.render.resolution_y=560; sc.cycles.samples=int(sys.argv[1]); sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=.15; sc.render.filepath=HERE+'/out/room.png'; bpy.ops.render.render(write_still=True)
