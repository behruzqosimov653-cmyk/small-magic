// Fantasy Village: the original meadow remains; this module adds the village and Kurama quest.
import * as THREE from 'three';

const material = (colour, roughness = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color: colour, roughness, ...extra });
const wood = material('#765035'), plaster = material('#e8d7ad'), roof = material('#873f32'), gold = material('#d6ad42');
const fur = material('#c85a24'), furLight = material('#e58a3c');
const eyeMat = new THREE.MeshBasicMaterial({ color: '#ffd43b' });
const V = (x,y,z) => new THREE.Vector3(x,y,z);

function addBox(parent, mat, x,y,z,sx,sy,sz) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);
  mesh.position.set(x,y,z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function addHouse(parent, ground, x,z,scale=1) {
  const g = new THREE.Group(); g.position.set(x,ground(x,z),z); parent.add(g);
  addBox(g,plaster,0,1.3*scale,0,4.2*scale,2.6*scale,3.5*scale);
  const r = new THREE.Mesh(new THREE.ConeGeometry(3.05*scale,2.05*scale,4),roof);
  r.rotation.y=Math.PI/4; r.position.y=3.45*scale; r.scale.z=.8; r.castShadow=true; g.add(r);
  addBox(g,wood,0,.88*scale,1.78*scale,.85*scale,1.75*scale,.12*scale);
  for(const wx of [-1.25,1.25]) {
    addBox(g,wood,wx*scale,1.62*scale,1.8*scale,.85*scale,.88*scale,.12*scale);
    addBox(g,material('#9fc6d2',.3),wx*scale,1.62*scale,1.87*scale,.66*scale,.68*scale,.035*scale);
  }
}
function addRoad(parent,ground,points,width=1.8) {
  const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>V(x,ground(x,z)+.045,z)));
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,60,width/2,8,false),gold);
  mesh.receiveShadow=true; parent.add(mesh);
}
function makeKurama(parent,ground) {
  const root=new THREE.Group(); root.position.set(54,ground(54,55),55); parent.add(root);
  const body=new THREE.Mesh(new THREE.SphereGeometry(5.6,32,24),fur);
  body.scale.set(1.3,1.25,1.55); body.position.set(0,8.1,0); body.castShadow=true; root.add(body);
  const chest=new THREE.Mesh(new THREE.SphereGeometry(4.0,28,20),furLight);
  chest.scale.set(1.1,1.2,.85); chest.position.set(0,8.1,-3.3); chest.castShadow=true; root.add(chest);
  const head=new THREE.Group(); head.position.set(0,12.2,-6.2); root.add(head);
  const skull=new THREE.Mesh(new THREE.SphereGeometry(3.35,28,22),fur);
  skull.scale.set(1.2,.95,1.1); skull.castShadow=true; head.add(skull);
  const muzzle=new THREE.Mesh(new THREE.ConeGeometry(1.45,3.1,14),furLight);
  muzzle.rotation.x=-Math.PI/2; muzzle.position.set(0,-.8,-2.9); head.add(muzzle);
  const ears=[], legs=[];
  for(const side of [-1,1]) {
    const ear=new THREE.Mesh(new THREE.ConeGeometry(1,4.2,10),fur);
    ear.position.set(side*2.55,2.8,.6); ear.rotation.z=-side*.3; ear.castShadow=true; head.add(ear); ears.push(ear);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.34,14,12),eyeMat);
    eye.position.set(side*1.55,.9,-3.0); head.add(eye);
    for(const z of [-2.2,4.8]) {
      const leg=new THREE.Group(); leg.position.set(side*4.2,5.1,z); root.add(leg);
      const limb=new THREE.Mesh(new THREE.CylinderGeometry(1.0,1.35,5.8,14),fur);
      limb.position.y=-2.1; limb.castShadow=true; leg.add(limb); legs.push({group:leg,side,z});
    }
  }
  const tails=[];
  for(let i=0;i<9;i++) {
    const a=-Math.PI*.82+i*(Math.PI*.64/8), side=Math.sin(a), back=Math.cos(a);
    const start=V(side*2.8,8.2,back*3+4);
    const mid=V(side*7,15+(i%3),13), end=V(side*(13+(i%3)*1.5),9+(i%2)*2,22+(i%3)*2);
    const pivot=new THREE.Group(); pivot.position.copy(start); root.add(pivot);
    const path=new THREE.CatmullRomCurve3([V(0,0,0),mid.clone().sub(start),end.clone().sub(start)]);
    const tail=new THREE.Mesh(new THREE.TubeGeometry(path,36,1.05-(i%3)*.1,12,false),i%2?furLight:fur);
    tail.castShadow=true; pivot.add(tail);
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.95,2.4,12),i%2?furLight:fur);
    tip.position.copy(end.clone().sub(start)); tip.quaternion.setFromUnitVectors(V(0,1,0),end.clone().sub(mid).normalize()); pivot.add(tip);
    tails.push(pivot);
  }
  return {root,body,chest,head,ears,legs,tails};
}

export function createFantasyVillage({scene,world}) {
  const group=new THREE.Group(); group.name='Fantasy Village'; scene.add(group);
  const ground=world.ground;
  addHouse(group,ground,18,27,.92); addHouse(group,ground,26,31,1); addHouse(group,ground,34,27,.9); addHouse(group,ground,29,40,.88);
  addRoad(group,ground,[[2,19],[10,22],[18,27],[26,31],[34,35],[40,42]],2.1);
  addRoad(group,ground,[[34,35],[38,31],[43,28]],1.75);
  addRoad(group,ground,[[40,42],[45,46],[50,51],[54,55]],2.0);
  const sign=new THREE.Group(); sign.position.set(40,ground(40,42),42); group.add(sign);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.16,.23,4.3,10),wood); post.position.y=2.15; post.castShadow=true; sign.add(post);
  const labels=[['Beginners',3.55,0],['Boss 1 defeated',2.85,Math.PI/2],['Boss 2 defeated',2.15,Math.PI],['Main Boss',1.45,-Math.PI/2]];
  for(const [label,y,dir] of labels) {
    const board=new THREE.Group(); board.position.y=y; board.rotation.y=dir; sign.add(board);
    addBox(board,wood,0,0,0,2.65,.58,.14);
    const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=112;
    const ctx=canvas.getContext('2d'); ctx.fillStyle='#f5e6bd'; ctx.font='bold 34px Georgia'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(label,256,56);
    const tex=new THREE.CanvasTexture(canvas); tex.colorSpace=THREE.SRGBColorSpace;
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(2.45,.48),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));
    plane.position.z=.081; board.add(plane);
  }

  const boss=makeKurama(group,ground);
  const hud=document.createElement('div'); hud.id='fantasy-hud';
  Object.assign(hud.style,{position:'fixed',left:'18px',top:'42px',zIndex:'5',width:'min(330px,48vw)',color:'#fff0d2',font:'14px Georgia,serif',textShadow:'0 2px 7px #140d20',pointerEvents:'none'});
  hud.innerHTML='<div style="margin-bottom:7px">HP <span id="fv-hp-text">100 / 100</span><div style="height:9px;background:#321f2a;border:1px solid #d8bd91"><div id="fv-hp" style="height:100%;width:100%;background:#bd3f35"></div></div></div><div>Magic Energy <span id="fv-mana-text">100 / 100</span><div style="height:8px;background:#1d2940;border:1px solid #a9bce0"><div id="fv-mana" style="height:100%;width:100%;background:#59a9ed"></div></div></div><div id="fv-quest" style="margin-top:10px;font-size:13px;line-height:1.5">Vazifa: Kuramani toping va mag‘lub eting.</div><div id="fv-abilities" style="margin-top:5px;font-size:12px;line-height:1.6">Fire: ochiq · Cleave: qulflangan · Singularity: qulflangan</div><div id="fv-boss" style="margin-top:14px;display:none">KURAMA <span id="fv-boss-text">360 / 360</span><div style="height:10px;background:#321f20;border:1px solid #d8bd91"><div id="fv-boss-bar" style="height:100%;width:100%;background:#d45a28"></div></div></div><div id="fv-message" style="margin-top:8px;color:#ffe0a0"></div>';
  document.body.appendChild(hud);
  const owner=document.createElement('div'); owner.textContent='Owner: Behruz Qosimov';
  Object.assign(owner.style,{position:'fixed',top:'14px',left:'18px',zIndex:'5',color:'#f4dca6',font:'15px Georgia,serif',textShadow:'0 2px 8px #160f20',pointerEvents:'none'});
  document.body.appendChild(owner);

  const hpEl=hud.querySelector('#fv-hp'),manaEl=hud.querySelector('#fv-mana'),hpText=hud.querySelector('#fv-hp-text'),manaText=hud.querySelector('#fv-mana-text');
  const bossBox=hud.querySelector('#fv-boss'),bossBar=hud.querySelector('#fv-boss-bar'),bossText=hud.querySelector('#fv-boss-text');
  const message=hud.querySelector('#fv-message'),quest=hud.querySelector('#fv-quest'),abilities=hud.querySelector('#fv-abilities');
  const raycaster=new THREE.Raycaster(),center=new THREE.Vector2(0,0);
  const warning=new THREE.Mesh(new THREE.RingGeometry(1,1.16,56),new THREE.MeshBasicMaterial({color:'#ff9a35',transparent:true,opacity:.85,side:THREE.DoubleSide}));
  warning.rotation.x=-Math.PI/2; warning.visible=false; scene.add(warning);
  const flame=new THREE.Mesh(new THREE.SphereGeometry(1.2,20,16),new THREE.MeshStandardMaterial({color:'#ff6a19',emissive:'#ff3b08',emissiveIntensity:2.2,roughness:.25}));
  flame.visible=false; scene.add(flame);

  const state={hp:100,mana:100,bossHp:360,bossMax:360,awake:false,defeated:false,wasHolding:false,heldCharge:0,time:0,attackWait:3.8,attackIndex:0,attack:null,hitFlash:0};
  function hitBoss(camera,charge) {
    raycaster.setFromCamera(center,camera);
    const hits=raycaster.intersectObject(boss.root,true);
    if(hits.length && hits[0].distance<75) {
      state.awake=true;
      state.bossHp=Math.max(0,state.bossHp-(22+charge*18));
      state.hitFlash=.24;
      message.textContent='Kuramaga zarba tegdi!';
      if(state.bossHp===0) {
        state.defeated=true; state.attack=null; warning.visible=false; flame.visible=false;
        message.textContent='Kurama mag‘lub bo‘ldi! Cleave va Singularity ochildi.';
        quest.textContent='Vazifa bajarildi: Kurama mag‘lub etildi!';
      }
    } else if(!state.awake) message.textContent='Kuramaga qarab Fire ishlating.';
  }
  function beginAttack(walker) {
    const kinds=['tail','flame','slam'],kind=kinds[state.attackIndex%kinds.length]; state.attackIndex++;
    state.attack={kind,t:0,duration:kind==='flame'?2.2:1.65,done:false,target:walker.feet.clone()};
    message.textContent=kind==='tail'?'Kurama: dumlar hujumi!':kind==='flame'?'Kurama: olov nafasi!':'Kurama: yer zarbasi!';
    warning.position.set(walker.feet.x,world.ground(walker.feet.x,walker.feet.z)+.13,walker.feet.z);
    warning.scale.setScalar(kind==='tail'?8:kind==='flame'?5:6); warning.material.opacity=.85; warning.visible=true;
    if(kind==='flame') {
      boss.root.localToWorld(flame.position.set(0,12,-9));
      flame.visible=true;
    }
  }
  function updateAttack(dt,walker) {
    const a=state.attack;if(!a)return;
    a.t+=dt; const p=Math.min(1,a.t/a.duration),dist=Math.hypot(walker.feet.x-a.target.x,walker.feet.z-a.target.z);
    if(a.kind==='tail') {
      const swing=Math.sin(Math.min(1,p*1.25)*Math.PI)*1.05;
      boss.tails.forEach((tail,i)=>{tail.rotation.y=Math.sin(i*.42)*.08+swing*(i<4?1:-.8);tail.rotation.x=Math.cos(i*.5)*.1;});
      if(p>.66&&!a.done){if(dist<15)state.hp=Math.max(0,state.hp-20);a.done=true;}
    } else if(a.kind==='flame') {
      const target=V(a.target.x,world.ground(a.target.x,a.target.z)+1.1,a.target.z);
      const start=boss.root.localToWorld(V(0,12,-9));
      flame.position.copy(start).lerp(target,p); flame.scale.setScalar(1.05+.25*Math.sin(state.time*18));
      if(p>.9&&!a.done){if(Math.hypot(walker.feet.x-flame.position.x,walker.feet.z-flame.position.z)<4)state.hp=Math.max(0,state.hp-24);a.done=true;}
    } else {
      const slam=Math.sin(Math.min(1,p*1.35)*Math.PI)*.85;
      boss.legs.forEach((leg)=>{if(leg.z<0)leg.group.rotation.x=slam;});
      warning.scale.setScalar(6+4*p);
      if(p>.7&&!a.done){if(dist<12)state.hp=Math.max(0,state.hp-18);a.done=true;}
    }
    warning.material.opacity=Math.max(0,1-p)*.85;
    if(p>=1){state.attack=null;warning.visible=false;flame.visible=false;state.attackWait=4.8;}
  }
  function update(dt,walker,camera,cast) {
    state.time+=dt; state.mana=Math.min(100,state.mana+dt*9);
    if(cast) {
      if(state.wasHolding&&!cast.holding&&cast.key==='fire'&&!state.defeated) hitBoss(camera,state.heldCharge);
      if(cast.holding&&cast.key==='fire') state.heldCharge=cast.charge;
      state.wasHolding=cast.holding;
    } else state.wasHolding=false;

    const breathe=1+Math.sin(state.time*2.1)*.025;
    boss.body.scale.y=1.25*breathe; boss.chest.scale.y=1.2*breathe;
    boss.head.rotation.x=Math.sin(state.time*1.15)*.045;
    boss.head.rotation.y=Math.sin(state.time*.72)*.055;
    boss.ears.forEach((ear,i)=>{ear.rotation.x=Math.sin(state.time*2+i)*.045;});
    if(!state.attack||state.attack.kind!=='tail') boss.tails.forEach((tail,i)=>{
      tail.rotation.y=Math.sin(state.time*1.15+i*.47)*.13;
      tail.rotation.x=Math.cos(state.time*.9+i*.38)*.09;
    });
    boss.legs.forEach((leg,i)=>{if(!state.attack||state.attack.kind!=='slam')leg.group.rotation.x=Math.sin(state.time*1.7+i*.8)*.025;});
    if(state.hitFlash>0){state.hitFlash=Math.max(0,state.hitFlash-dt);fur.emissive.set('#ff5b20');fur.emissiveIntensity=state.hitFlash*3;}else{fur.emissive.set('#000000');fur.emissiveIntensity=0;}

    if(state.awake&&!state.defeated) {
      bossBox.style.display='block';
      if(!state.attack){state.attackWait-=dt;if(state.attackWait<=0)beginAttack(walker);}
      updateAttack(dt,walker);
    }
    if(state.hp<=0){state.hp=100;walker.place(0,36,0);message.textContent='Qayta tiklanding. Kurama jangda qolmoqda.';}
    hpEl.style.width=state.hp+'%'; hpText.textContent=Math.ceil(state.hp)+' / 100';
    manaEl.style.width=state.mana+'%'; manaText.textContent=Math.ceil(state.mana)+' / 100';
    if(state.awake){bossText.textContent=Math.ceil(state.bossHp)+' / '+state.bossMax;bossBar.style.width=(state.bossHp/state.bossMax*100)+'%';}
    abilities.textContent=state.defeated?'Fire: ochiq · Cleave: ochiq · Singularity: ochiq':'Fire: ochiq · Cleave: qulflangan · Singularity: qulflangan';
    if(state.defeated)quest.textContent='Vazifa bajarildi: Kurama mag‘lub etildi!';
  }
  const costs={fire:8,frost:5,wind:6,growth:5,explosion:18,singularity:20,tornado:16,time:12,cleave:20};
  function spendMana(key){const cost=costs[key]??6;if(state.mana<cost){message.textContent='Magic Energy yetarli emas!';return false;}state.mana-=cost;return true;}
  return {group,kurama:boss.root,state,update,spendMana,get defeated(){return state.defeated;},dispose(){scene.remove(group,warning,flame);hud.remove();owner.remove();}};
}
