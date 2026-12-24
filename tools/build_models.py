"""Rebuild from the repository root with Python 3.12, manifold3d 4.0.0 and numpy."""
from pathlib import Path
import numpy as np
from manifold3d import Manifold as M, CrossSection as C
from collections import Counter
import struct, json
OUT=Path('docs/models')
OUT.mkdir(parents=True, exist_ok=True)
def rounded(w,d,r):
    return C.square((w-2*r,d-2*r),True).offset(r, quality=24)
def slab(w,d,h,r=3,x=0,y=0,z=0):
    return rounded(w,d,r).extrude(h).translate((x,y,z))
def cyl(r,h,x=0,y=0,z=0):
    return M.cylinder(h,r,r,48).translate((x,y,z))
def axle(s,x,z):
    hole=M.cylinder(120,1.75,1.75,32,True).rotate((90,0,0)).translate((x,0,z))
    return s-hole
def side(shape,depth,y=0):
    return shape.extrude(depth).rotate((90,0,0)).translate((0,y+depth/2,0))
def oval(x,z,rx,rz):
    return C.circle(1,36).scale((rx,rz)).translate((x,z))
def rect(x,z,w,h,r=3):
    return rounded(w,h,r).translate((x,z))
# Front axle center 14 mm above base, rear 24. Ground clearance 16 mm.
def tractor():
    s=slab(162,76,37,8)
    s+=slab(84,68,19,6,38,z=36)
    s+=slab(71,72,62,6,-39,z=36)
    s+=slab(79,78,6,6,-39,z=97)
    for y in (-36,36):
        s-=side(rect(-39,76,55,30),5,y)
    s-=slab(6,55,29,2,-74,z=61)
    s-=slab(6,55,29,2,-4,z=61)
    for y in (-21,-14,-7,0,7,14,21):
        s-=M.cube((7,3,23),True).translate((80,y,22))
    # Integral hitch, no separate pin. The trailer eye drops onto it from above.
    s+=slab(47,34,10,8,-92)
    s+=cyl(7,27,-104)
    return axle(axle(s,46,14),-46,24)
def cart():
    s=slab(150,96,57,7)-slab(141,87,60,4,z=19)
    # Bottom of trailer 15 mm off the ground, tongue underside 28 mm.
    eye=slab(65,34,10,8,97,z=13)-cyl(8.2,30,112)
    return axle(s+eye,0,15)
def cow():
    p=rect(-12,45,85,52,20)+oval(30,62,25,26)+oval(43,49,20,15)
    for x in (-36,12):
        p+=rect(x,18,22,36,6)
    p+=oval(12,78,15,8)+oval(45,81,11,8)
    p+=rect(-54,46,11,38,5)
    p+=rect(-1,3,117,6,2)
    s=side(p,35)
    for y in (-17.5,17.5):
        for x,z,r in [(35,67,3.2),(54,51,2.2)]:
            s-=side(oval(x,z,r,r),3,y)
        s-=side(oval(-20,55,13,10)+oval(-9,48,11,9),1.8,y)
    return s
def barn():
    # A broad flat back makes a single support-free scene front.
    wall=C([(0,0),(190,0),(190,104),(95,157),(0,104)])
    door=rect(95,42,69,94,3)+oval(95,83,34.5,31)
    face=wall-door-rect(29,68,30,31)-rect(161,68,30,31)-oval(95,132,9,9)
    trim=C([(0,94),(95,147),(190,94),(190,104),(95,157),(0,104)])
    return face.extrude(25)+trim.extrude(28)
def pail():
    profile=C([(0,0),(32,0),(38,58),(40,60),(40,64),(34,64),(28,5),(0,5)])
    return profile.revolve(64)
def hay():
    return slab(78,52,42,8)+slab(7,55,44,3,-20)+slab(7,55,44,3,20)
def write(name,model):
    s=model.simplify(.012)
    assert s.volume()>0 and len(s.decompose())==1 and s.status().name=='NoError'
    raw=s.to_mesh()
    v=np.array(raw.vert_properties[:,:3],dtype=float)
    v-=v.min(axis=0)
    faces=raw.tri_verts
    tris=v[faces]
    normals=np.cross(tris[:,1]-tris[:,0],tris[:,2]-tris[:,0])
    length=np.linalg.norm(normals,axis=1)
    assert length.min()>1e-7
    edges=Counter((int(a),int(b)) for i,j,k in faces for a,b in [(i,j),(j,k),(k,i)])
    assert all(n==1 and edges[b,a]==1 for (a,b),n in edges.items())
    with (OUT/(name+'.stl')).open('wb') as f:
        f.write(struct.pack('<80sI',b'Play together | adult demonstration model | mm',len(tris)))
        for n,t in zip(normals/length[:,None],tris):
            f.write(struct.pack('<12fH',*n,*t.flatten(),0))
    print(name,len(tris),v.max(axis=0).round(1))
    return v.max(axis=0).round(1).tolist()
def flat_ball(rx,ry,rz,z):
    return M.sphere(1,36).scale((rx,ry,rz)).translate((0,0,z))-M.cube((220,220,120),True).translate((0,0,-60))
def feeder():
    return slab(113,69,35,9)-slab(102,59,38,6,z=6)
def station():
    s=slab(86,60,9,7)+slab(65,44,105,6,z=8)
    s+=slab(72,48,8,4,z=109)
    s-=side(rect(0,84,50,28),6,-22)
    s+=side(oval(0,43,13,13),5,-22)
    return s
def plant():
    p=rect(0,19,18,35)+oval(-16,36,22,12)+oval(16,48,22,12)
    return side(p,29)+slab(65,39,6)
def tree():
    p=rect(0,35,28,64)+oval(0,99,40,44)+oval(25,78,33,32)+oval(-25,78,33,32)
    return side(p,34)+slab(92,54,8,5)
def stand():
    p=rect(0,28,132,54)+rect(-55,67,14,76)+rect(55,67,14,76)+rect(0,108,140,22)
    return p.extrude(35)+rect(0,50,138,12).extrude(45)
def arch():
    p=rect(0,21,164,42)-rect(0,11,110,38,7)
    return p.extrude(146)
def car():
    s=slab(152,76,43,9)+slab(86,68,37,7,-7,z=41)
    for y in (-34,34):
        for x in (-26,12):
            s-=side(rect(x,60,30,23),5,y)
    for x in (-50,36):
        s-=slab(6,52,22,2,x,z=49)
    for y in (-23,23):
        s-=slab(6,14,11,2,75,y,23)
    return axle(axle(s,-46,14),46,14)
def double_bridge():
    p=rect(0,30,228,60)
    for x in [-53,53]:
        p-=rect(x,5,80,17)+oval(x,12,40,36)
    return p.extrude(146)
def person():
    p=rect(0,35,41,58,12)+oval(0,78,24,22)+rect(0,8,56,16)
    p+=rect(-23,44,15,33,6)+rect(23,44,15,33,6)
    return side(p,36)
def fuel_can():
    return slab(65,42,64,8)+slab(24,30,12,5,16,z=63)
extra={'car':car(),'arches':double_bridge(),
 'feeder':feeder(),'pump':station(),'grass':side(rect(0,9,72,18)+oval(-19,25,13,22)+oval(0,26,12,28)+oval(19,25,13,22),34),
 'milk':C([(0,0),(29,0),(29,54),(19,65),(19,70),(22,72),(22,79),(0,79)]).revolve(48),
 'yogurt':M.cylinder(48,26,32,48)+cyl(34,5,z=47),
 'tree':tree(),'sprout':plant(),'tomato':flat_ball(33,33,28,21)+cyl(10,8,z=48),
 'melon':flat_ball(49,34,34,26),
 'mushroom':C([(0,0),(23,0),(19,29),(35,44),(32,51),(24,59),(12,64),(0,65)]).revolve(48),
 'garden':slab(145,90,17,5)-slab(135,80,19,4,z=5),
 'rock':flat_ball(51,37,44,16).simplify(2),
 'bridge':arch(),'market':stand(),'person':person(),'can':fuel_can(),
 'fence':side(rect(0,23,126,13)+rect(0,46,126,13)+rect(-53,33,17,65)+rect(53,33,17,65),22)+slab(130,41,6)
}
models={**extra,'tractor':tractor(),'trailer':cart(),'cow':cow(),'bucket':pail(),'barn':barn(),'brick':slab(64,32,25,3),'hay':hay()}
dims={k:write(k,v) for k,v in models.items()}
(OUT/'sizes.js').write_text('const sizes = '+json.dumps(dims)+';\n',encoding='utf8',newline='\n')
