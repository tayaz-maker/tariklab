// Yol üstü: her bölgenin kendi yapıları, uzaktaki hareket ve reklam panoları. Hepsi koddan.
import * as T from 'three';
import {PROPS,P,M,boz,box,cyl,sph,cone,ico} from './models.js';
const CAMK=0x2b3a47,ISIK=0xffe08a; // bu iki renk gece kendi kendine yanar (bkz. world.js vmat)
const pen=(x,y,z,w=.9,h=.9,c=0xf3ead8)=>[P(box(w+.22,h+.22,.08),c,x,y,z),P(box(w,h,.1),CAMK,x,y,z+.03)];
const cati=(w,h,d,c,x,y,z)=>{const s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(0,h);s.lineTo(d/2,0);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(Math.PI/2);return P(g,c,x,y,z)};
const cizgili=(n,w,h,d,a,b,x,y,z,rx=0)=>Array.from({length:n},(_,i)=>P(box(w/n,h,d),i%2?a:b,x-w/2+w/n*(i+.5),y,z,rx));
const zemin=(w,d,c=0x8f8a80)=>P(box(w,1.4,d),c,0,-.62,0);
Object.assign(PROPS,{
 y_benzin:()=>M([zemin(24,11,0x7d7b78),P(box(9,3.6,4.6),0xf3ead8,5.4,1.8,-2.6),P(box(9.3,.7,4.9),0xc8432f,5.4,3.8,-2.6),P(box(9.3,.16,4.95),0xf2bd2e,5.4,3.42,-2.6),...pen(3,1.7,-.3,2.4,1.7),...pen(8,1.7,-.3,2.2,1.7),P(box(1.2,2.3,.12),CAMK,5.5,1.2,-.26),
  P(box(12,.62,6),0xf3ead8,-5,4.7,.3),P(box(12.1,.26,6.1),0xc8432f,-5,4.62,.3),P(box(11,.05,5),ISIK,-5,4.37,.3),...[[-9.6,-1.6],[-.4,-1.6],[-9.6,2.2],[-.4,2.2]].map(([x,z])=>P(cyl(.16,.16,4.6,8),0xd9d5ca,x,2.2,z)),
  ...[-7.2,-2.8].flatMap(x=>[P(box(1.7,.24,1.1),0xb9b4a8,x,.18,.4),P(box(.9,1.7,.6),0xc8432f,x,1.1,.4),P(box(.7,.5,.64),CAMK,x,1.55,.41),P(box(.94,.2,.62),0xf3ead8,x,2.02,.4),P(cyl(.05,.05,1.1,5),0x25282b,x+.52,1.1,.62)]),
  P(cyl(.16,.2,8.4,7),0x8d9396,-12.4,4,2.6),P(box(3.3,1.9,.3),0xc8432f,-12.4,8.4,2.6),P(box(2.5,.7,.3),0xf3ead8,-12.4,6.9,2.6),P(box(1.1,.9,.8),0x2f6f63,10.8,.5,.4),P(cyl(.3,.3,.9,8),0x39536b,1,.5,.1)]),
 y_lokanta:()=>M([zemin(22,10,0x86827b),P(box(14,3.1,5),0xd7dde0,0,1.75,-1.8),P(box(14.1,.5,5.1),0xc8432f,0,.85,-1.8),P(box(14.1,.16,5.1),0xf3ead8,0,1.2,-1.8),P(cyl(2.5,2.5,13.8,14).rotateZ(Math.PI/2),0xb9c2c6,0,3.1,-1.8,0,0,0,1,.36,1),...[-5.6,-3.4,-1.2,3.2,5.4].flatMap(x=>pen(x,2.05,.72,1.7,1.15,0xb9c2c6)),P(box(1.2,2.4,.14),0x2f6f63,1.1,1.35,.74),P(box(.8,.9,.1),CAMK,1.1,1.8,.82),...cizgili(9,4,.1,1.5,0xf3ead8,0xc8432f,1.1,2.85,1.3,.3),
  P(box(.3,4.6,.3),0x8d9396,-3.8,5.2,-1),P(box(.3,4.6,.3),0x8d9396,3.8,5.2,-1),P(cyl(.42,.42,1.3,8),0x9aa0a3,5.4,4.4,-2.6),P(cyl(.6,.6,.2,8),0x7a8084,5.4,5.1,-2.6),P(box(.7,1.2,.7),0x4f6f86,8.6,.7,.4),...[-8.8,-8.1].map(x=>P(cyl(.34,.34,1,8),0x39536b,x,.5,-.6))]),
 y_motel:()=>M([zemin(30,11,0x86827b),P(box(24,3,5.4),0x4fa3a0,0,1.6,-2.4),P(box(24,2.8,5.4),0xf3ead8,0,4.6,-2.4),P(box(25,.3,7.4),0xd9775f,0,6.15,-1.6),P(box(24.4,.2,1.6),0xd9cdb8,0,3.1,1),...Array.from({length:7},(_,i)=>P(cyl(.07,.07,6,5),0xf3ead8,-12+i*4,3,1.7)),P(box(24.4,.07,.07),0xd9775f,0,4.1,1.75),P(box(24.4,.07,.07),0xd9775f,0,3.65,1.75),...Array.from({length:6},(_,i)=>-10+i*4).flatMap((x,i)=>[P(box(1,2.1,.1),i%2?0xd9775f:0xf2bd2e,x-.9,1.2,.34),P(box(1,2.1,.1),i%2?0xf2bd2e:0xd9775f,x-.9,4.3,.34),...pen(x+.75,1.6,.31,1.3,1),...pen(x+.75,4.7,.31,1.3,1),P(box(.18,.2,.12),ISIK,x-.05,2.4,.36)]),P(cyl(.18,.22,9,7),0x8d9396,15.8,4.4,2.4)]),
 y_ciftlik:()=>M([P(box(9,4.4,7),0xa8362c,-2,2.1,-3),P(box(9.06,.3,7.06),0xf3ead8,-2,4.3,-3),cati(9.8,3.4,8.2,0x6b6f75,-2,4.3,-3),P(box(3,3,.1),0x7d2720,-2,1.5,.53),P(box(3.3,.18,.14),0xf3ead8,-2,3.05,.58),P(box(.18,3,.14),0xf3ead8,-3.6,1.5,.58),P(box(.18,3,.14),0xf3ead8,-.4,1.5,.58),P(box(3.9,.16,.12),0xf3ead8,-2,1.5,.58,0,0,.76),P(box(3.9,.16,.12),0xf3ead8,-2,1.5,.58,0,0,-.76),...pen(-5.2,2.7,.52,.9,.9),...pen(1.4,2.7,.52,.9,.9),P(cyl(1.7,1.7,8.4,12),0xc9ced0,5.6,4.1,-3.6),...[1.6,3.4,5.2,7].map(y=>P(cyl(1.76,1.76,.12,12),0x9aa0a3,5.6,y,-3.6)),P(sph(1.72,12,6),0x8d9ba3,5.6,8.3,-3.6,0,0,0,1,.7,1),...[[8.4,.4],[9.8,-.6],[9.1,.1]].map(([x,z],i)=>P(cyl(.75,.75,1.2,12).rotateX(Math.PI/2),0xd9b75e,x,i===2?1.95:.7,z)),...[-11,-9,-7.8].map(x=>P(box(.14,1.1,.14),0xf3ead8,x,.5,1.2)),P(box(3.4,.1,.08),0xf3ead8,-9.4,.85,1.2),P(box(3.4,.1,.08),0xf3ead8,-9.4,.45,1.2)]),
 y_sukule:()=>M([...[[-2,-2],[2,-2],[-2,2],[2,2]].flatMap(([x,z])=>[P(cyl(.16,.2,11,6),0x8d9396,x*.86,5.3,z*.86,-z*.03,0,x*.03)]),...[2.6,5.6,8.4].flatMap(y=>[P(box(3.5,.1,.1),0x7a8084,0,y,1.7),P(box(3.5,.1,.1),0x7a8084,0,y,-1.7)]),P(cyl(.3,.3,11,7),0x7a8084,0,5.3,0),P(cyl(3,2.5,3.2,14),0xe9e2d0,0,12.2,0),P(cyl(3.04,3.04,.7,14),0xc8432f,0,12.4,0),P(cone(3.2,1.7,14),0xc8432f,0,14.6,0),P(cyl(3.5,3.5,.14,14),0x7a8084,0,10.7,0),P(box(4.8,2.6,3.6),0xb9a07a,7,1.2,.4),cati(5.3,1.3,4.4,0x7a4a35,7,2.5,.4),P(box(.9,1.8,.1),0x5b3a26,6.4,.95,2.23),...pen(8.1,1.4,2.18,.8,.8)]),
 y_petrol:()=>M([P(box(6.6,.5,2),0x8f8a80,0,.1,0),P(box(.3,4.4,.3),0x39424a,-.5,2.3,.6,0,0,.18),P(box(.3,4.4,.3),0x39424a,-.5,2.3,-.6,0,0,.18),P(box(.3,4.4,.3),0x39424a,.5,2.3,.6,0,0,-.18),P(box(.3,4.4,.3),0x39424a,.5,2.3,-.6,0,0,-.18),P(box(1.5,1.4,1.2),0x2f5f8a,2.7,1,0),P(cyl(.1,.1,1.6,6),0x25282b,-3.1,.8,0),P(cyl(1.5,1.5,2.8,12),0x9aa0a3,8,1.3,-1.6),P(cyl(1.5,1.5,2.8,12),0x8d9396,11.4,1.3,-1.6),P(cone(1.55,.5,12),0x7a8084,8,2.95,-1.6),P(cone(1.55,.5,12),0x7a8084,11.4,2.95,-1.6)]),
 y_petrolkol:()=>M([P(box(6.2,.44,.4),0xc8432f,0,0,0),P(box(1,1.5,.5),0xc8432f,-3.3,-.1,0),P(box(1.1,1.1,.7),0x39424a,2.9,-.1,0),P(cyl(.05,.05,3.2,5),0x25282b,-3.5,-2,0)]),
 y_tezgah:()=>{const l=[P(box(6.4,1,1.8),0x9a6a3c,0,.5,0),P(box(6.6,.1,2),0xb98550,0,1.04,0),...[-3,3].flatMap(x=>[-.9,.9].map(z=>P(cyl(.07,.07,3.1,5),0x6a4b35,x,1.5,z))),...cizgili(10,7.2,.12,3,0xf3ead8,0x2f8f6a,0,3.15,.1,.14)];const R=[0xe8902e,0xc8432f,0xf2d14a,0x5f9a3c,0x8a3f7a];for(let k=0;k<5;k++){l.push(P(box(1.1,.3,1.3),0x7a5236,-2.5+k*1.25,1.2,.1));for(let i=0;i<7;i++)l.push(P(ico(.2,0),R[k],-2.85+k*1.25+(i%3)*.34,1.45,-.2+Math.floor(i/3)*.32))}l.push(P(box(1.7,1.1,1.1),0x4f7d9a,5.4,.6,-.4),P(box(1.4,.8,.9),0x9a6a3c,-5.2,.4,0),...[0,1,2].map(i=>P(sph(.42,8,6),0x5f8f3f,-5.6+i*.45,1.1,(i%2)*.3)));return M(l)},
 y_kilise:()=>M([zemin(15,11,0xb9a98a),P(box(6,5,9),0xf3ead8,0,2.4,-3),cati(9.4,2.4,6.8,0xb1573a,0,4.9,-3),P(box(7,6.6,1),0xf6efdf,0,3.3,1.6),P(box(7.3,.3,1.2),0xd9b98a,0,6.6,1.6),...[-2.7,2.7].flatMap(x=>[P(box(1.9,9,1.9),0xf3ead8,x,4.5,1.5),P(box(2.2,.3,2.2),0xd9b98a,x,9,1.5),P(box(.8,1.3,2.0),0x3a2f28,x,7.6,1.5),P(sph(1,8,6),0xe0a63a,x,9.4,1.5),P(box(.1,1.1,.1),0x5b3a26,x,10.8,1.5),P(box(.5,.1,.1),0x5b3a26,x,11,1.5)]),P(box(1.7,2.8,.2),0x6a3f26,0,1.5,2.12),P(cyl(.85,.85,.2,12).rotateX(Math.PI/2),0x6a3f26,0,2.9,2.12),...pen(0,4.9,2.1,.9,.9,0xd9b98a),P(box(3.4,.3,1.6),0xd9b98a,0,.1,2.9)]),
 y_fener:()=>M([P(cyl(4.6,5.6,2.2,11),0x8a7d6c,0,-.4,0),P(cyl(1.35,2.1,13,12),0xf4f1e8,0,7,0),...[3.4,7.4,11.2].map((y,i)=>P(cyl(1.93-i*.22,2.02-i*.22,1.7,12),0xc8432f,0,y,0)),P(cyl(1.95,1.95,.24,12),0x39424a,0,13.6,0),P(cyl(1,1,1.7,10),ISIK,0,14.6,0),P(cone(1.5,1.3,10),0xc8432f,0,16.1,0),P(box(4.4,2.6,3.6),0xf4f1e8,5.6,1.4,.4),cati(4.9,1.5,4.3,0xc8432f,5.6,2.7,.4),...pen(4.6,1.6,2.2,.8,.8,0x39424a),...pen(6.6,1.6,2.2,.8,.8,0x39424a),P(box(.9,2,.1),0x39424a,.1,1.7,2.02)]),
 y_balikci:()=>M([P(box(6,3,4.4),0x4f7d9a,-1,1.5,-1.6),cati(6.8,1.8,5.4,0x6b6f75,-1,3,-1.6),...pen(-2.6,1.7,.62,1,.9),P(box(1,2,.12),0xf3ead8,.4,1,.63),...Array.from({length:7},(_,i)=>P(box(6.04,.05,4.44),0x416a84,-1,.4+i*.4,-1.6)),...[0,1,2,3,4,5].map(i=>P(sph(.26,7,5),[0xe8902e,0xf3ead8,0xc8432f][i%3],1.3+i%2*.3,2.4-i*.32,.7)),P(cyl(1.05,.5,4.6,9,false).rotateZ(Math.PI/2),0xc8432f,6.4,.6,-.4,0,.25,0,1,.6,1),P(box(4.4,.12,1.5),0xf3ead8,6.4,1.1,-.4,0,.25),P(box(1.7,.9,1.7),0xb98550,-6.2,.45,-.2),P(box(1.5,.8,1.5),0x9a6a3c,-6.1,1.3,-.3)]),
 y_kulube:()=>{const l=[P(box(7,.4,6.2),0x77706a,0,.05,-1)];for(let i=0;i<7;i++)l.push(P(cyl(.24,.24,6.8,7).rotateZ(Math.PI/2),i%2?0x8a5a36:0x7a4c2c,0,.5+i*.42,.9),P(cyl(.24,.24,5,7).rotateX(Math.PI/2),i%2?0x7a4c2c:0x8a5a36,3.2,.5+i*.42,-1.3),P(cyl(.24,.24,5,7).rotateX(Math.PI/2),0x7a4c2c,-3.2,.5+i*.42,-1.3));l.push(P(box(6.4,2.8,4.4),0x5d3a22,0,1.6,-1.4),cati(8,2.4,7,0x3f5a4a,0,3.3,-1.1),...pen(-1.9,1.9,1.14,1.1,.9),...pen(2,1.9,1.14,1.1,.9),P(box(1,2,.12),0xc8432f,0,1.3,1.16),P(box(.9,3.6,.9),0x8a857b,2.4,4.6,-2.2),P(box(.24,.3,.16),ISIK,.8,2.5,1.2));for(let i=0;i<9;i++)l.push(P(cyl(.2,.2,1.1,6).rotateX(Math.PI/2),i%2?0xb98550:0x9a6a3c,4.7+(i%4)*.42,.3+Math.floor(i/4)*.38,.2));return M(l)},
 y_kule:()=>M([...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>P(box(.26,12.4,.26),0x7a5236,x*2,6,z*2,z*.05,0,-x*.05)),...[2.4,5.4,8.4].flatMap((y,i)=>[P(box(5-i*.5,.14,.14),0x8a5a36,0,y,2-i*.2,0,0,.4),P(box(5-i*.5,.14,.14),0x8a5a36,0,y,2-i*.2,0,0,-.4)]),P(box(5.4,.24,5.4),0x8a5a36,0,12,0),P(box(3.8,2.4,3.8),0xb98550,0,13.3,0),P(box(3.9,1.2,3.9),CAMK,0,13.7,0),...[-1.9,-.65,.65,1.9].map(x=>P(box(.14,1.4,3.96),0xf3ead8,x,13.7,0)),P(cone(3.9,1.6,4).rotateY(Math.PI/4),0x3f5a4a,0,15.3,0),P(box(5.4,.1,.1),0xf3ead8,0,12.9,2.7),P(box(.7,12.4,.1),0x9a6a3c,3.6,5.8,1.4,0,0,.22)]),
 y_turbin:()=>M([P(cyl(.5,1.1,42,9),0xeceff0,0,20,0),P(box(1.7,1.7,4),0xdfe4e6,0,41.4,.2)]),
 y_kanat:()=>M([P(sph(1,8,6),0xdfe4e6),...[0,1,2].map(i=>P(new T.CylinderGeometry(.14,.7,19,4).translate(0,10,0),0xf4f6f7,0,0,0,0,0,i*2.094,1,1,.35))]),
 y_degirmen:()=>M([...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>P(box(.12,8.4,.12),0x8d9396,x*.75,4.1,z*.75,z*.085,0,-x*.085)),...[2,4,6].map(y=>P(box(2-y*.2,.08,2-y*.2),0x7a8084,0,y,0)),P(cyl(1.7,1.7,1.1,12),0x9aa0a3,3.4,.5,.4),P(cyl(1.5,1.5,.1,12),0x4fa3c0,3.4,1.02,.4)]),
 y_pervane:()=>M(Array.from({length:12},(_,i)=>P(new T.BoxGeometry(.34,1.3,.05).translate(0,.95,0),i%2?0xd7dde0:0xc8432f,0,0,0,0,0,i*Math.PI/6))),
 y_pano:()=>M([P(box(.24,5.4,.24),0x6a4b35,-3,2.4,0),P(box(.24,5.4,.24),0x6a4b35,3,2.4,0),P(box(9.6,3.8,.24),0xf3ead8,0,5.4,.1),P(box(9.9,.2,.4),0x6a4b35,0,3.45,.15),...[-3,0,3].map(x=>P(box(.24,.16,.7),ISIK,x,3.3,.6))]),
 y_loko:()=>M([P(box(13,3,2.9),0xc8432f,0,2.6,0),P(box(13.05,.5,2.95),0xf2bd2e,0,1.9,0),P(box(3,1.4,2.9),0xc8432f,4,4.7,0),P(box(3.05,.7,2.95),CAMK,4.05,4.85,0),P(box(1.6,1.5,2.7),0xc8432f,6.9,1.9,0),P(box(12.6,.7,2.2),0x25282b,0,.8,0),P(box(5,.5,1.6),0x39424a,-2.6,4.3,0),P(box(.2,.5,1),ISIK,7.75,2.3,0)]),
 y_vagon:()=>M([P(box(11.4,3.4,2.8),0xffffff,0,2.8,0),...[-4.6,-2.3,0,2.3,4.6].map(x=>P(box(.18,3.4,2.92),0xcfcfcf,x,2.8,0)),P(box(11.6,.6,2.2),0x3a3a3a,0,.8,0)]),
 y_ray:()=>M([P(box(10.2,.8,3.6),0x8a8278,0,-.45,0),P(box(10.2,.14,.14),0x5a5f63,0,.12,.72),P(box(10.2,.14,.14),0x5a5f63,0,.12,-.72),...Array.from({length:9},(_,i)=>P(box(.34,.12,2.6),0x5d4634,-4.6+i*1.15,.02,0))]),
 y_balon:()=>{const l=[];for(let i=0;i<12;i++)l.push(P(new T.SphereGeometry(5,3,9,i*Math.PI/6,Math.PI/6),i%3===0?0xffffff:i%3===1?0xe6e6e6:0x9a9a9a,0,9,0,0,0,0,1,1.14,1));l.push(P(cone(2.5,3,12),0xd0d0d0,0,3.9,0,Math.PI),P(box(1.5,1.2,1.5),0x9a6a3c,0,.6,0),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>P(cyl(.04,.04,2.2,4),0x5a4634,x*.66,2,z*.66)));return M(l)},
 y_yelken:()=>M([P(cyl(1.3,.5,7,8).rotateZ(Math.PI/2),0xf4f1e8,0,.4,0,0,0,0,1,.55,1),P(cyl(.08,.08,10,5),0x8a5a36,.4,5,0),P(new T.ConeGeometry(3.2,8.6,3).rotateY(Math.PI/2),0xffffff,-1,5.6,0,0,0,0,1,1,.05),P(new T.ConeGeometry(1.8,6.4,3).rotateY(-Math.PI/2),0xe8902e,2.1,4.6,0,0,0,0,1,1,.05)]),
 y_balikteknesi:()=>M([P(cyl(1.9,.9,11,8).rotateZ(Math.PI/2),0x2f5f8a,0,.6,0,0,0,0,1,.6,1),P(box(10.6,.24,3.2),0xf3ead8,0,1.7,0),P(box(2.8,2.4,2.2),0xf3ead8,-2,3,0),P(box(2.85,.8,2.25),CAMK,-2,3.5,0),P(box(3.2,.2,2.6),0xc8432f,-2,4.3,0),P(cyl(.09,.09,6,5),0x8d9396,1.6,4.4,0),P(cyl(.06,.06,5,5),0x8d9396,3.2,4,0,0,0,-.9),P(box(.3,.3,.3),ISIK,-2,4.6,0)]),
 y_tuzyigin:()=>M([P(boz(cone(2.2,2.2,9),.16,2),0xb9cbdc,0,1,0),P(boz(cone(1.7,1.6,9),.14,5),0xa9bdd2,3.3,.7,.7)]),
 y_top:()=>{const l=[];for(let i=0;i<9;i++)l.push(P(new T.TorusGeometry(.42+(i%3)*.05,.025,3,9),i%2?0xa9834f:0x8a683c,0,0,0,i*1.1,i*.7,i*.5));return M(l)},
});
// yer: yoldan uzaklık, r/d: düzlenen alanın yarı eni ve derinliği. yazi: tabela [metin, x, y, z, en, boy, zemin, harf]
export const YAPI={
 benzin:{g:'y_benzin',z:-15,r:14,d:7,yazi:[['YAKIT',-12.4,8.4,2.78,3,1.6,'#c8432f','#fff3d6']]},
 lokanta:{g:'y_lokanta',z:-15.5,r:12,d:7,duman:[5.4,5.3,-2.6],yazi:[['LOKANTA',0,6.7,-.8,8,1.9,'#2a1a2c','#ffd45e',1]]},
 motel:{g:'y_motel',z:-16.5,r:17,d:7,yazi:[['MOTEL',15.8,8.2,2.6,4.6,1.7,'#22183a','#ff7fb4',1],['BOŞ ODA VAR',15.8,6.6,2.6,3.8,.9,'#22183a','#8fe8ff',1]]},
 ciftlik:{g:'y_ciftlik',z:-19,r:13,d:8,pervane:[12.6,8.6]},
 sukule:{g:'y_sukule',z:-19,r:10,d:6},
 petrol:{g:'y_petrol',z:-17,r:13,d:6,kol:1},
 tezgah:{g:'y_tezgah',z:-9.6,r:8,d:4,yazi:[['KARPUZ',0,4.15,.9,5,1.4,'#f3ead8','#7d1f1a']]},
 kilise:{g:'y_kilise',z:-19,r:9,d:8},
 fener:{g:'y_fener',z:-22,r:10,d:7},
 balikci:{g:'y_balikci',z:-17,r:9,d:6},
 kulube:{g:'y_kulube',z:-17,r:8,d:7,duman:[2.4,6.5,-2.2]},
 kule:{g:'y_kule',z:-20,r:6,d:6},
};
export const YOLB={orman:['ciftlik','lokanta','kule','benzin','kulube'],sekoya:['kulube','kule','lokanta'],bozkir:['ciftlik','sukule','benzin','lokanta'],col:['benzin','petrol','motel','lokanta'],mesa:['motel','benzin','tezgah','lokanta'],dag:['kulube','kule','lokanta'],tayga:['kulube','benzin','kule'],tundra:['kulube','sukule','benzin'],kiyi:['fener','balikci','lokanta','motel'],kiyisoguk:['fener','balikci','kulube'],kiyitropik:['balikci','tezgah','motel'],kiyicol:['balikci','fener','petrol'],tropik:['tezgah','kilise','benzin'],balmumu:['ciftlik','tezgah','kilise'],kolonyal:['kilise','tezgah','benzin'],and:['kilise','tezgah','ciftlik'],tuz:[],pampa:['ciftlik','sukule','benzin'],patagonya:['ciftlik','kulube','benzin'],metropol:[]};
export const UZAK={bozkir:['tren','balon','turbin'],col:['tren'],mesa:['tren','balon'],pampa:['tren','turbin'],tuz:['tren'],patagonya:['turbin'],kolonyal:['balon'],kiyi:['tekne'],kiyisoguk:['tekne'],kiyitropik:['tekne'],kiyicol:['tekne'],and:['balon']};
export const PANO=['SON KAHVE\n180 KM','DÖNÜŞ\nYOK','YORGUN\nMUSUN?','AZ KALDI\n(YALAN)','DÜNYANIN EN\nBÜYÜK ÇATALI','LASTİĞİNE\nBAKTIN MI?','ANNENİ\nARA','BURADA BİR ŞEY\nOLMADI, 1887',
 "ÇAY TAZE\nYOL BAYAT",
 "KAYIP ÇORAP\nSAĞ TEK",
 "SIRTINI DİK\nTUT",
 "YAVAŞ\nÖRDEK VAR",
 "SONRAKİ GÖL\nSERAP",
 "KÖPRÜ AÇIK\nBALIK GEÇER",
 "UYKU MOLASI\nSAĞDA",
 "BOŞ DEPO\nÇOK YAKAR",
 "MAKAS YOK\nTERZİ İLERİDE",
 "RÜZGÂR\nYANDAN GELİR",
 "YOL ÇALIŞIR\nSEN DİNLEN",
 "BİR BARDAK\nSU İÇ",
 "KORNA ÇALMA\nBEBEK UYUR",
 "KAMP SOLDAN\nAY SAĞDAN",
 "KÖPEĞE\nYER AÇ",
 "YARIN AÇIĞIZ\nDÜN DE ÖYLE",
 "SICAK EKMEK\nSOĞUK HABER",
 "TANK DOLU MU?\nTESİS 2 KM"];
export const TOZ={orman:0xe0b24a,sekoya:0xffe2a0,bozkir:0xfff6da,balmumu:0xf0a0b0,tropik:0xf7c0d0,pampa:0xfff6da,patagonya:0xe8c46a,kolonyal:0xf08ab0,dag:0xf4f1ff,tayga:0xe0c04a,and:0xf0dca0};
