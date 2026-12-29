// Fantasy Village additions. The original Small Magic meadow is kept intact.
import * as THREE from 'three';

const mat = (colour, roughness = 0.9) => new THREE.MeshStandardMaterial({ color: colour, roughness });
const wood = mat('#765035'), darkWood = mat('#3e2b24'), plaster = mat('#e8d7ad'), roof = mat('#873f32'), gold = mat('#e2b83f'), glass = mat('#9ac8d8', 0.35);
const fur = mat('#c85a24'), furLight = mat('#e58a3c'), black = mat('#211b20'), eye = new THREE.MeshBasicMaterial({ color: '#ffcf36' });

function addBox(parent, material, x, y, z, sx, sy, sz) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function addHouse(parent, ground, x, z, scale = 1) {
  const y = ground(x, z), g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  addBox(g, plaster, 0, 1.35 * scale, 0, 4.2 * scale, 2.7 * scale, 3.5 * scale);
  const r = new THREE.Mesh(new THREE.ConeGeometry(3.1 * scale, 2.1 * scale, 4), roof);
  r.rotation.y = Math.PI / 4; r.position.set(0, 3.55 * scale, 0); r.scale.z = 0.78; r.castShadow = true; g.add(r);
  addBox(g, darkWood, 0, 0.92 * scale, 1.78 * scale, 0.86 * scale, 1.85 * scale, 0.12 * scale);
  for (const wx of [-1.28, 1.28]) {
    addBox(g, wood, wx * scale, 1.65 * scale, 1.79 * scale, 0.86 * scale, 0.9 * scale, 0.12 * scale);
    addBox(g, glass, wx * scale, 1.65 * scale, 1.87 * scale, 0.65 * scale, 0.68 * scale, 0.035 * scale);
    addBox(g, wood, wx * scale, 1.65 * scale, 1.9 * scale, 0.06 * scale, 0.76 * scale, 0.06 * scale);
    addBox(g, wood, wx * scale, 1.65 * scale, 1.9 * scale, 0.76 * scale, 0.06 * scale, 0.06 * scale);
  }
  return g;
}
function addRoad(parent, ground, points, width) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x,z]) => new THREE.Vector3(x, ground(x,z) + 0.035, z)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, width * 0.5, 8, false), gold);
  mesh.receiveShadow = true; parent.add(mesh);
}
function addKurama(parent, ground) {
  const x = 54, z = 55, y = ground(x,z), root = new THREE.Group();
  root.position.set(x,y,z); parent.add(root);
  // Enormous fox-like boss silhouette, built from reusable Three.js primitives.
  const torso = new THREE.Mesh(new THREE.SphereGeometry(5.8, 24, 18), fur);
  torso.scale.set(1.25, 1.35, 1.45); torso.position.y = 8.2; torso.castShadow = true; root.add(torso);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 16), furLight);
  chest.scale.set(1.05,1.2,0.8); chest.position.set(0,8.2,-3.6); root.add(chest);
  const head = new THREE.Mesh(new THREE.SphereGeometry(3.5, 24, 18), fur);
  head.scale.set(1.18,0.9,1.05); head.position.set(0,13,-6.5); head.castShadow = true; root.add(head);
  // Muzzle and ears.
  const muzzle = new THREE.Mesh(new THREE.ConeGeometry(1.45,3.4,12), furLight);
  muzzle.rotation.x = -Math.PI/2; muzzle.position.set(0,12.1,-9.1); root.add(muzzle);
  for (const side of [-1,1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(1.05,4.4,8), fur);
    ear.position.set(side*2.6,16,-5.8); ear.rotation.z = side * -0.32; root.add(ear);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.34,12,10), eye);
    e.position.set(side*1.55,13.3,-9.35); root.add(e);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.45,5.8,12), fur);
    leg.position.set(side*4.3,2.9,-2.3); leg.castShadow = true; root.add(leg);
    const hind = leg.clone(); hind.position.set(side*4.3,2.9,5.0); root.add(hind);
  }
  const tailMat = [fur, furLight, fur, furLight, fur, furLight, fur, furLight, fur];
  for (let i=0;i<9;i++) {
    const a = -Math.PI*0.82 + i*(Math.PI*0.64/8);
    const side = Math.sin(a), back = Math.cos(a);
    const start = new THREE.Vector3(side*2.8,8.2,back*3.0+4.0);
    const end = new THREE.Vector3(side* (13 + (i%3)*1.4), 9 + (i%2)*2.2, 22 + (i%3)*2.0);
    const mid = new THREE.Vector3((start.x+end.x)*0.5, 15 + (i%3)*1.1, (start.z+end.z)*0.5);
    const path = new THREE.CatmullRomCurve3([start,mid,end]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(path,28,1.05-(i%3)*0.12,10,false),tailMat[i]);
    tail.castShadow = true; root.add(tail);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(1.0,2.8,10),tailMat[i]);
    tip.position.copy(end); tip.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.clone().sub(mid).normalize()); root.add(tip);
  }
  return root;
}

export function createFantasyVillage({ scene, world }) {
  const group = new THREE.Group(); group.name = 'Fantasy Village'; scene.add(group);
  const ground = world.ground;
  // Small village at the meadow's far side; the original landscape remains unchanged.
  addHouse(group,ground,18,27,0.92);
  addHouse(group,ground,26,31,1.0);
  addHouse(group,ground,34,27,0.9);
  addHouse(group,ground,29,40,0.88);
  addRoad(group,ground,[[2,19],[10,22],[18,27],[26,31],[34,35],[40,42]],2.15);
  addRoad(group,ground,[[34,35],[38,31],[43,28]],1.8);
  // Four-way sign at the junction; no NPC and no extra dialogue.
  const sx=40, sz=42, sy=ground(sx,sz), sign=new THREE.Group(); sign.position.set(sx,sy,sz); group.add(sign);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.23,4.3,10),wood); post.position.y=2.15; post.castShadow=true; sign.add(post);
  const boards=[
    {text:'Beginners',y:3.55,dir:0},
    {text:'Boss 1 defeated',y:2.85,dir:Math.PI/2},
    {text:'Boss 2 defeated',y:2.15,dir:Math.PI},
    {text:'Main Boss',y:1.45,dir:-Math.PI/2},
  ];
  for(const b of boards){
    const board=new THREE.Group(); board.position.set(0,b.y,0); board.rotation.y=b.dir; sign.add(board);
    addBox(board,wood,0,0,0,2.65,0.58,0.14);
    const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=112;
    const ctx=canvas.getContext('2d'); ctx.fillStyle='#f5e6bd'; ctx.font='bold 34px Georgia'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(b.text,256,56);
    const tex=new THREE.CanvasTexture(canvas); tex.colorSpace=THREE.SRGBColorSpace;
    const label=new THREE.Mesh(new THREE.PlaneGeometry(2.45,0.48),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));
    label.position.z=0.081; board.add(label);
  }
  const kurama=addKurama(group,ground);
  // Owner credit is intentionally unobtrusive and does not cover the play view.
  const owner=document.createElement('div'); owner.textContent='Owner: Behruz Qosimov';
  Object.assign(owner.style,{position:'fixed',top:'14px',left:'16px',zIndex:'4',color:'#f4dca6',font:'16px Georgia,serif',textShadow:'0 2px 8px #160f20',pointerEvents:'none'});
  document.body.appendChild(owner);
  return { group, kurama, dispose(){ scene.remove(group); owner.remove(); } };
}
