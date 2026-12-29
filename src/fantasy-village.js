// Fantasy Village: a small settlement and the Kurama encounter, added without replacing the meadow.
import * as THREE from 'three';

const mat = (colour, roughness = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color: colour, roughness, ...extra });
const wood = mat('#765035'), plaster = mat('#e8d7ad'), roof = mat('#873f32'), gold = mat('#d6ad42');
const fur = mat('#c85a24'), furLight = mat('#e58a3c'), dark = mat('#241b1c');
const eyeMat = new THREE.MeshBasicMaterial({ color: '#ffd43b' });
const V = (x,y,z) => new THREE.Vector3(x,y,z);

function box(parent, material, x,y,z,sx,sy,sz) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);
  o.position.set(x,y,z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
}
function house(parent, ground, x,z,scale=1) {
  const g = new THREE.Group(); g.position.set(x,ground(x,z),z); parent.add(g);
  box(g,plaster,0,1.3*scale,0,4.2*scale,2.6*scale,3.5*scale);
  const r = new THREE.Mesh(new THREE.ConeGeometry(3.05*scale,2.05*scale,4),roof);
  r.rotation.y=Math.PI/4; r.position.y=3.45*scale; r.scale.z=.8; r.castShadow=true; g.add(r);
  box(g,wood,0,.88*scale,1.78*scale,.85*scale,1.75*scale,.12*scale);
  for(const xw of [-1.25,1.25]) {
    box(g,wood,xw*scale,1.62*scale,1.8*scale,.85*scale,.88*scale,.12*scale);
    box(g,mat('#9fc6d2',.3),xw*scale,1.62*scale,1.87*scale,.66*scale,.68*scale,.035*scale);
  }
}
function road(parent,ground,points,width=1.8) {
  const c=new THREE.CatmullRomCurve3(points.map(([x,z])=>V(x,ground(x,z)+.045,z)));
  const m=new THREE.Mesh(new THREE.TubeGeometry(c,55,width/2,8,false),gold);
  m.receiveShadow=true; parent.add(m);
}
function makeKurama(parent,ground) {
  const root=new THREE.Group(); root.position.set(54,ground(54,55),55); parent.add(root);
  const body=new THREE.Mesh(new THREE.SphereGeometry(5.6,28,20),fur);
  body.scale.set(1.3,1.25,1.55); body.position.set(0,8.1,0); body.castShadow=true; root.add(body);
  const chest=new THREE.Mesh(new THREE.SphereGeometry(4.0,24,18),furLight);
  chest.scale.set(1.1,1.2,.85); chest.position.set(0,8.1,-3.3); root.add(chest);
  const head=new THREE.Mesh(new THREE.SphereGeometry(3.35,24,18),fur);
  head.scale.set(1.2,.95,1.1); head.position.set(0,13,-6.4); head.castShadow=true; root.add(head);
  const muzzle=new THREE.Mesh(new THREE.ConeGeometry(1.45,3.1,12),furLight);
  muzzle.rotation.x=-Math.PI/2; muzzle.position.set(0,12.1,-9.1); root.add(muzzle);
  const tails=[];
  for(const side of [-1,1]) {
    const ear=new THREE.Mesh(new THREE.ConeGeometry(1,4.2,9),fur);
    ear.position.set(side*2.55,15.8,-5.6); ear.rotation.z=-side*.3; root.add(ear);
    const e=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),eyeMat);
    e.position.set(side*1.55,13.2,-9.35); root.add(e);
    for(const z of [-2.2,4.8]) {
      const leg=new THREE.Mesh(new THREE.CylinderGeometry(1.0,1.35,5.8,12),fur);
      leg.position.set(side*4.2,2.9,z); leg.castShadow=true; root.add(leg);
    }
  }
  for(let i=0;i<9;i++) {
    const a=-Math.PI*.82+i*(Math.PI*.64/8), side=Math.sin(a), back=Math.cos(a);
    const start=V(side*2.8,8.2,back*3+4), mid=V(side*7,15+(i%3),13), end=V(side*(13+(i%3)*1.5),9+(i%2)*2,22+(i%3)*2);
    const path=new THREE.CatmullRomCurve3([start,mid,end]);
    const tail=new THREE.Mesh(new THREE.TubeGeometry(path,32,1.05-(i%3)*.12,10,false),i%2?furLight:fur);
    tail.castShadow=true; root.add(tail); tails.push(tail);
  }
  return {root,tails};
}

export function createFantasyVillage({scene,world}) {
  const group=new THREE.Group(); group.name='Fantasy Village'; scene.add(group);
  const ground=world.ground;
  house(group,ground,18,27,.92); house(group,ground,26,31,1); house(group,ground,34,27,.9); house(group,ground,29,40,.88);
  road(group,ground,[[2,19],[10,22],[18,27],[26,31],[34,35],[40,42]],2.1);
  road(group,ground,[[34,35],[38,31],[43,28]],1.75);
  const sign=new THREE.Group(); sign.position.set(40,ground(40,42),42); group.add(sign);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.16,.23,4.3,10),wood); post.position.y=2.15; post.castShadow=true; sign.add(post);
  const labels=[['Beginners',3.55,0],['Boss 1 defeated',2.85,Math.PI/2],['Boss 2 defeated',2.15,Math.PI],['Main Boss',1.45,-Math.PI/2]];
  for(const [label,y,dir] of labels) {
    const b=new THREE.Group(); b.position.y=y; b.rotation.y=dir; sign.add(b); box(b,wood,0,0,0,2.65,.58,.14);
    const c=document.createElement('canvas'); c.width=512;c.height=112;
    const ctx=c.getContext('2d');ctx.fillStyle='#f5e6bd';ctx.font='bold 34px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,56);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(2.45,.48),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));
    plane.position.z=.081;b.add(plane);
  }
  const {root:kurama,tails}=makeKurama(group,ground);
  // Atmospheric rain: lightweight line particles, kept separate from the original meadow shaders.
  const rainCount=520, rainPos=new Float32Array(rainCount*6), rainGeo=new THREE.BufferGeometry();
  const rainVel=new Float32Array(rainCount);
  for(let i=0;i<rainCount;i++) {
    const x=(Math.random()-.5)*110,z=(Math.random()-.5)*110,y=4+Math.random()*34;
    rainPos.set([x,y,z,x-.12,y-1.15,z-.12],i*6); rainVel[i]=18+Math.random()*8;
  }
  rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
  const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:'#b7d7ee',transparent:true,opacity:.34}));
  rain.frustumCulled=false;scene.add(rain);
  // UI
  const hud=document.createElement('div'); hud.id='fantasy-hud';
  Object.assign(hud.style,{position:'fixed',left:'18px',top:'42px',zIndex:'5',width:'min(310px,42vw)',color:'#fff0d2',font:'14px Georgia,serif',textShadow:'0 2px 7px #140d20',pointerEvents:'none'});
  hud.innerHTML='<div style="margin-bottom:7px">HP <span id="fv-hp-text">100 / 100</span><div style="height:9px;background:#321f2a;border:1px solid #d8bd91"><div id="fv-hp" style="height:100%;width:100%;background:#bd3f35"></div></div></div><div>Magic Energy <span id="fv-mana-text">100 / 100</span><div style="height:8px;background:#1d2940;border:1px solid #a9bce0"><div id="fv-mana" style="height:100%;width:100%;background:#59a9ed"></div></div></div><div id="fv-abilities" style="margin-top:8px;font-size:12px;line-height:1.6">Fire: unlocked · Cleave: locked · Singularity: locked</div><div id="fv-boss" style="margin-top:14px;display:none">KURAMA <span id="fv-boss-text">600 / 600</span><div style="height:10px;background:#321f20;border:1px solid #d8bd91"><div id="fv-boss-bar" style="height:100%;width:100%;background:#d45a28"></div></div></div><div id="fv-message" style="margin-top:8px;color:#ffe0a0"></div>';
  document.body.appendChild(hud);
  const owner=document.createElement('div');owner.textContent='Owner: Behruz Qosimov';
  Object.assign(owner.style,{position:'fixed',top:'14px',left:'18px',zIndex:'5',color:'#f4dca6',font:'15px Georgia,serif',textShadow:'0 2px 8px #160f20',pointerEvents:'none'});
  document.body.appendChild(owner);
  const hpEl=hud.querySelector('#fv-hp'),manaEl=hud.querySelector('#fv-mana'),hpText=hud.querySelector('#fv-hp-text'),manaText=hud.querySelector('#fv-mana-text');
  const bossBox=hud.querySelector('#fv-boss'),bossBar=hud.querySelector('#fv-boss-bar'),bossText=hud.querySelector('#fv-boss-text'),message=hud.querySelector('#fv-message'),abilities=hud.querySelector('#fv-abilities');
  const raycaster=new THREE.Raycaster(),center=new THREE.Vector2(0,0),tmp=new THREE.Vector3();
  const attackRing=new THREE.Mesh(new THREE.RingGeometry(1,1.3,48),new THREE.MeshBasicMaterial({color:'#ff5b32',transparent:true,opacity:.75,side:THREE.DoubleSide}));
  attackRing.rotation.x=-Math.PI/2;attackRing.visible=false;scene.add(attackRing);
  const state={hp:100,mana:100,bossHp:600,awake:false,defeated:false,wasHolding:false,attackWait:4,attackPhase:0,attackName:'',ringTime:0,tailT:0,wasHit:false};
  function hitBoss(camera,cast) {
    raycaster.setFromCamera(center,camera);
    const hits=raycaster.intersectObject(kurama,true);
    if(hits.length && hits[0].distance<65) {
      state.awake=true;state.bossHp=Math.max(0,state.bossHp-(18+cast.charge*14));
      state.wasHit=true;message.textContent='Kurama zarar ko‘rdi!';
      if(state.bossHp===0){state.defeated=true;message.textContent='Kurama mag‘lub! Cleave va Singularity ochildi.';}
    } else if(!state.awake) message.textContent='Kurama hali uyg‘onmadi.';
  }
  function update(dt,walker,camera,cast) {
    state.mana=Math.min(100,state.mana+dt*8);
        if(cast) {
      if(state.wasHolding && !cast.holding && cast.key==='fire') hitBoss(camera,cast);
      state.wasHolding=cast.holding;
    }
    state.tailT+=dt;
    tails.forEach((t,i)=>{t.rotation.x=Math.sin(state.tailT*1.1+i*.55)*.08;t.rotation.z=Math.sin(state.tailT*.8+i*.7)*.09;});
    const playerDist=Math.hypot(walker.feet.x-kurama.position.x,walker.feet.z-kurama.position.z);
    if(state.awake&&!state.defeated) {
      bossBox.style.display='block';state.attackWait-=dt;
      if(state.attackWait<=0) {
        state.attackWait=5.2;state.attackPhase=(state.attackPhase+1)%3;
        state.attackName=['Nine-Tail Sweep','Fox Flame','Tail Smash'][state.attackPhase];
        message.textContent='Kurama: '+state.attackName+'!';
        state.ringTime=1.1;attackRing.position.set(walker.feet.x,world.ground(walker.feet.x,walker.feet.z)+.12,walker.feet.z);
        attackRing.scale.setScalar(state.attackPhase===1?8:6);attackRing.visible=true;
        if(playerDist<(state.attackPhase===1?17:13)) state.hp=Math.max(0,state.hp-(state.attackPhase===1?22:16));
      }
    }
    if(state.ringTime>0){state.ringTime-=dt;attackRing.material.opacity=Math.max(0,state.ringTime/1.1)*.7;attackRing.visible=state.ringTime>0;}
    if(state.hp<=0){state.hp=100;walker.place(0,world.ground(0,36),36);message.textContent='Qayta tiklanding. Kurama jangni davom ettiryapti.';}
    // rain follows the player so the effect remains visible around the camera.
    const a=rainGeo.attributes.position;
    for(let i=0;i<rainCount;i++){
      const k=i*6,x=rainPos[k],z=rainPos[k+2];
      rainPos[k]=walker.feet.x+x*.0+(x-walker.feet.x)*.995;
      rainPos[k+2]=walker.feet.z+z*.0+(z-walker.feet.z)*.995;
      rainPos[k+1]-=rainVel[i]*dt;
      if(rainPos[k+1]<walker.feet.y-2){rainPos[k]=walker.feet.x+(Math.random()-.5)*65;rainPos[k+1]=walker.feet.y+12+Math.random()*25;rainPos[k+2]=walker.feet.z+(Math.random()-.5)*65;}
      rainPos[k+3]=rainPos[k]-.12;rainPos[k+4]=rainPos[k+1]-1.15;rainPos[k+5]=rainPos[k+2]-.12;
    }
    a.needsUpdate=true;
    hpEl.style.width=state.hp+'%';hpText.textContent=Math.ceil(state.hp)+' / 100';
    manaEl.style.width=state.mana+'%';manaText.textContent=Math.ceil(state.mana)+' / 100';
    if(state.awake){bossText.textContent=Math.ceil(state.bossHp)+' / 600';bossBar.style.width=(state.bossHp/6)+'%';}
    abilities.textContent=state.defeated?'Fire: unlocked · Cleave: unlocked · Singularity: unlocked':'Fire: unlocked · Cleave: locked · Singularity: locked';
  }
  const costs={fire:8,frost:5,wind:6,growth:5,explosion:18,singularity:20,tornado:16,time:12,cleave:20};
  function spendMana(key){const cost=costs[key]??6;if(state.mana<cost){message.textContent='Magic Energy yetarli emas!';return false;}state.mana-=cost;return true;}
  return {group,kurama,state,update,spendMana,get defeated(){return state.defeated;},dispose(){scene.remove(group,rain,attackRing);hud.remove();owner.remove();}};
}
