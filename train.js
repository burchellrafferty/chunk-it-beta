// GUESS TRAIN: real 3D (Three.js, loaded only when the game opens). Drive a train across three tracks.
// CHUNK junctions: steer onto the track whose sign chunks the word correctly (cut just before the shun ending).
// FLIP junctions: left track = short vowel, right track = long vowel. The middle track ends in a buffer stop.
// A wrong chunk only slows you down (chunking is exploring). Hopping tracks at the last second is a guess,
// and every guess lets the red Guess Train catch up. Get caught and the run is over.
let THREE_LIB=null;
function loadThree(){return THREE_LIB?Promise.resolve(THREE_LIB):import('./vendor/three.module.min.js').then(m=>THREE_LIB=m)}

const SHUN_COL={tion:'#ffd60a',ssion:'#64d2ff',sion:'#ff8fc7',cian:'#7ee08a',cial:'#ffc09f',tial:'#c9b6ff'};
const shunOf=c=>{const m=/(tion|ssion|sion|cian|cial|tial)s?$/i.exec(c);return m&&m.index===0?m[1].toLowerCase():null};

// Two wrong ways to chunk a word: move one chunk line by one letter, preferring the line before the shun.
function chunkOptions(W){
  const word=W.w,cuts=[];let s=0;W.c.slice(0,-1).forEach(c=>{s+=c.length;cuts.push(s)});
  const toParts=cs=>{const out=[];let p=0;cs.forEach(c=>{out.push(word.slice(p,c));p=c});out.push(word.slice(p));return out};
  const key=p=>p.join('|'),right=key(W.c),seen=new Set([right]),wrong=[];
  const order=cuts.map((_,i)=>i).reverse();
  for(const i of order)for(const d of [1,-1]){const cs=cuts.slice();cs[i]+=d;const lo=i?cs[i-1]:0,hi=i<cs.length-1?cs[i+1]:word.length;
    if(cs[i]<=lo||cs[i]>=hi)continue;const p=toParts(cs);if(!seen.has(key(p))){seen.add(key(p));wrong.push(p)}}
  if(wrong.length<2){const p=[word.slice(0,1),word.slice(1)];if(!seen.has(key(p)))wrong.push(p)}
  return {right:W.c.slice(),wrong:wrong.slice(0,2)};
}

function guessTrain(){
  stopGames();const best=store.get('best_train',0);let D=gd('train').d;
  view.innerHTML=`<div class="enter"><div class="gamehead"><a class="back" href="#arcade">‹ Arcade</a><h2>Guess Train</h2><span class="count">← → · A D · swipe · tap a side</span></div>
  <div class="arena tr-arena" id="arena">
    <div class="arena-hud"><div class="hudbox"><span>Carriages</span><b id="trC">0</b></div><div class="hudbox"><span>Guess Train</span><b id="trG">40 m back</b></div><div class="hudbox"><span>Junctions</span><b id="trJ">0</b></div><div class="hudbox"><span>Difficulty</span><b id="trX">${diffName(D)}</b></div><div class="hudbox hide-s"><span>Best</span><b>${best}</b></div></div>
    <div class="tr-gap" aria-hidden="true"><i id="trBar"></i></div>
    <div class="gatecard" id="gatecard" hidden></div>
    <div class="shotmsg" id="shotmsg"></div>
    <div class="pad two" id="tpad"><button class="l" data-d="-1" aria-label="Steer left">◀</button><button class="r" data-d="1" aria-label="Steer right">▶</button></div>
    <div class="overlay" id="trov"><div class="ovcard"><span class="eyebrow">Arcade · 3D · chunk and flip</span><h2>Get off the Guess Train.</h2>
      <p>Your train has three tracks. Each <b>Chunk junction</b> shows the word cut three ways. Steer onto the one that's chunked right: <b>cut just before the shun</b>, then groups of 2 or 3.</p>
      <p><b>Flip junctions</b>: left track for a <b>short</b> vowel, right track for a <b>long</b> one.</p>
      <p class="sub">A wrong chunk just slows you down. Hopping tracks at the last second is guessing, and the red Guess Train behind you gets closer.</p>
      <div class="row center" style="margin-top:20px"><button class="btn pri lg" id="trgo" disabled>Loading 3D…</button></div></div></div>
  </div></div>`;
  let alive=true,stopFn=()=>{alive=false};ACTIVE_GAME={stop:()=>stopFn()};
  loadThree().then(T=>{if(!alive||!$('#arena'))return;build(T)}).catch(()=>{const b=$('#trgo');if(b){b.textContent='3D could not load';}gmsg('This browser could not start 3D graphics. Try Vowel Run instead.','bad')});

  function build(T){
    const arena=$('#arena');let renderer;
    const DEMO=/[?&]demo/.test(location.search);let simT=0;const nowMs=()=>DEMO?simT*1000:performance.now();
    try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:DEMO})}catch(e){$('#trgo').textContent='3D not supported here';return}
    const cv=renderer.domElement;cv.className='arena-canvas';arena.prepend(cv);
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.0;
    const lowPower=Math.min(screen.width,screen.height)<500;renderer.shadowMap.enabled=!lowPower;renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene();const SKY=new T.Color('#bfdcf7');scene.background=SKY;scene.fog=new T.Fog('#d9e9f6',70,240);
    const cam=new T.PerspectiveCamera(52,1,.1,400);
    const fit=()=>{const w=arena.clientWidth,h=arena.clientHeight;renderer.setSize(w,h,false);cv.style.width=w+'px';cv.style.height=h+'px';cam.aspect=w/h;cam.fov=w<h?68:52;cam.updateProjectionMatrix()};
    const ro=new ResizeObserver(fit);ro.observe(arena);fit();

    // light: soft sky fill plus a warm morning sun
    scene.add(new T.HemisphereLight('#ffffff','#b9cfa4',1.25));
    const sun=new T.DirectionalLight('#fff3df',2.1);sun.position.set(-14,24,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:70});sun.shadow.bias=-.0005;scene.add(sun);scene.add(sun.target);

    const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,metalness:0,...o});
    const LANE=3.4,LX=k=>k*LANE;
    // ground and gentle hills
    const ground=new T.Mesh(new T.PlaneGeometry(600,600),M('#b9d99a',{roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
    const bed=new T.Mesh(new T.BoxGeometry(LANE*3+2.2,.12,600),M('#e6dfd2',{roughness:.95}));bed.position.y=.06;bed.receiveShadow=true;scene.add(bed);
    const railM=M('#9aa3ad',{metalness:.7,roughness:.3});
    [-1,0,1].forEach(k=>[-.72,.72].forEach(o=>{const r=new T.Mesh(new T.BoxGeometry(.12,.14,600),railM);r.position.set(LX(k)+o,.2,-200);r.receiveShadow=true;scene.add(r)}));
    const SLEEP=1.6,NS=Math.ceil(180/SLEEP);const sleepers=new T.InstancedMesh(new T.BoxGeometry(2.2,.1,.38),M('#c9bba4',{roughness:.9}),NS*3);sleepers.receiveShadow=true;scene.add(sleepers);
    const dm=new T.Object3D();
    const hills=[];const hillCols=['#a9d08a','#b7da98','#9cc983','#c3e0a6','#a3cfb0'];
    for(let i=0;i<26;i++){const side=i%2?1:-1,r=10+Math.random()*22;const h=new T.Mesh(new T.SphereGeometry(r,28,16),M(hillCols[i%5],{roughness:1}));
      h.scale.y=.32+Math.random()*.2;h.position.set(side*(LANE*2+r*.9+8+Math.random()*40),-r*.08,-Math.random()*260);scene.add(h);hills.push(h)}
    const trees=[];const leafM=[M('#8cc49a',{roughness:.8}),M('#a5d29c',{roughness:.8}),M('#7fb8a8',{roughness:.8})],trunkM=M('#b89a7a');
    const leafG=new T.SphereGeometry(1.3,20,14),coneG=new T.ConeGeometry(1.1,2.8,18),trunkG=new T.CylinderGeometry(.16,.2,1.2,8);
    for(let i=0;i<46;i++){const g2=new T.Group();const t=new T.Mesh(trunkG,trunkM);t.position.y=.6;g2.add(t);
      const lf=new T.Mesh(i%3?leafG:coneG,leafM[i%3]);lf.position.y=i%3?2.1:2.3;lf.castShadow=true;g2.add(lf);
      const side=i%2?1:-1;g2.position.set(side*(LANE*1.5+3+Math.random()*26),0,-Math.random()*240);const s=.7+Math.random()*.7;g2.scale.setScalar(s);scene.add(g2);trees.push(g2)}

    // the trains: rounded, toy-like, glossy
    function makeCar(body,stripe,loco){const g2=new T.Group();const len=loco?4.2:3.0;
      const b=new T.Mesh(new T.CapsuleGeometry(.95,len-1.9,8,20),M(body,{roughness:.25}));b.rotation.x=Math.PI/2;b.position.y=1.25;b.scale.set(1,1,.98);b.castShadow=true;g2.add(b);
      const st=new T.Mesh(new T.CapsuleGeometry(.97,len-1.95,6,20,),M(stripe,{roughness:.35}));st.rotation.x=Math.PI/2;st.position.y=1.05;st.scale.set(1.01,1.01,.25);g2.add(st);
      const glassM=M('#1c2431',{roughness:.1,metalness:.4});
      if(loco){const w=new T.Mesh(new T.SphereGeometry(.7,20,12,0,Math.PI*2,0,Math.PI/2.4),glassM);w.rotation.x=-Math.PI/2.2;w.position.set(0,1.6,-len/2+.35);g2.add(w);
        const lamp=new T.Mesh(new T.SphereGeometry(.14,12,8),M('#fff8d6',{emissive:'#fff1b0',emissiveIntensity:1.4}));lamp.position.set(0,.95,-len/2-.05);g2.add(lamp);[-1,1].forEach(sd=>{const w=new T.Mesh(new T.BoxGeometry(.05,.42,1.3),glassM);w.position.set(sd*.93,1.55,.4);g2.add(w)})}
      else[-1,1].forEach(sd=>{for(let k=0;k<3;k++){const w=new T.Mesh(new T.BoxGeometry(.05,.42,.5),glassM);w.position.set(sd*.93,1.55,-.75+k*.75);g2.add(w)}});
      const wM=M('#2c2f36',{roughness:.6});[-.9,.9].forEach(z=>[-.78,.78].forEach(x=>{const wh=new T.Mesh(new T.CylinderGeometry(.3,.3,.16,16),wM);wh.rotation.z=Math.PI/2;wh.position.set(x,.36,z*(len/3.4));g2.add(wh)}));
      g2.userData.len=len;return g2}
    const me={loco:makeCar('#fbfbfd','#0a84ff',true),cars:[]};scene.add(me.loco);
    const red=makeCar('#ff453a','#7a0d08',true);red.rotation.y=0;scene.add(red);const redCars=[makeCar('#ff6961','#7a0d08',false),makeCar('#ff6961','#7a0d08',false)];redCars.forEach(c=>scene.add(c));

    // junction gantries with word boards drawn on canvas
    function boardTex(parts,label,kind){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');
      x.fillStyle='rgba(255,255,255,.97)';rr(x,8,8,496,240,46);x.fill();x.strokeStyle='rgba(0,0,0,.08)';x.lineWidth=4;x.stroke();
      x.fillStyle='#86868b';x.font='600 30px -apple-system,BlinkMacSystemFont,Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(label,256,58);
      if(kind==='flip'){x.fillStyle='#161616';x.font='700 96px -apple-system,BlinkMacSystemFont,Inter,sans-serif';x.fillText(parts,256,158)}
      else{const fs=parts.join('').length>11?58:parts.join('').length>8?70:84;x.font=`700 ${fs}px -apple-system,BlinkMacSystemFont,Inter,sans-serif`;
        const sep='  |  ',widths=parts.map(p=>x.measureText(p).width),sw=x.measureText(sep).width,tot=widths.reduce((a,b)=>a+b,0)+sw*(parts.length-1);let px=256-tot/2;x.textAlign='left';
        parts.forEach((p,i)=>{const sh=shunOf(p);if(sh){x.fillStyle=SHUN_COL[sh];rr(x,px-6,158-fs*.62,widths[i]+12,fs*1.18,16);x.fill()}x.fillStyle='#161616';x.fillText(p,px,160);px+=widths[i];
          if(i<parts.length-1){x.fillStyle='#ff3b30';x.fillText(sep,px,160);px+=sw}})}
      const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
    function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
    const postM=M('#f2f2f5',{roughness:.4}),beamM=M('#d1d1d6',{roughness:.4});
    function makeGantry(J){const g2=new T.Group();const W2=LANE*3+1.6;
      [-1,1].forEach(s=>{const p=new T.Mesh(new T.CylinderGeometry(.16,.2,5.6,12),postM);p.position.set(s*W2/2,2.8,0);p.castShadow=true;g2.add(p)});
      const beam=new T.Mesh(new T.BoxGeometry(W2,.28,.28),beamM);beam.position.y=5.55;beam.castShadow=true;g2.add(beam);
      J.lanes.forEach((L,k)=>{if(!L)return;const pl=new T.Mesh(new T.PlaneGeometry(3.3,1.65),new T.MeshBasicMaterial({map:boardTex(L.parts,L.label,J.kind),transparent:true,fog:false,toneMapped:false}));pl.position.set(LX(k-1),4.45,.2);g2.add(pl);L.mesh=pl});
      if(J.kind==='flip'){const stop=new T.Group();const b=new T.Mesh(new T.BoxGeometry(2,.8,.5),M('#ff9f0a',{roughness:.4}));b.position.y=.7;b.castShadow=true;stop.add(b);
        const s2=new T.Mesh(new T.BoxGeometry(2.05,.18,.52),M('#1d1d1f'));s2.position.y=.75;stop.add(s2);stop.position.set(0,0,-.5);g2.add(stop)}
      g2.position.z=J.z;scene.add(g2);J.g=g2}

    // state
    const st={on:false,over:false,dist:0,speed:15,lane:0,x:0,gap:40,cars:0,junctions:0,right:0,guesses:0,kind:'chunk',juncs:[],next:60,switches:[],t:0,slow:0,shake:0,lastW:null};
    const hud=()=>{$('#trC').textContent=st.cars;$('#trJ').textContent=st.right+'/'+st.junctions;const gp=Math.max(0,Math.round(st.gap));$('#trG').textContent=gp+' m back';
      $('#trG').parentElement.classList.toggle('danger',gp<15);$('#trBar').style.width=Math.max(0,Math.min(100,st.gap/60*100))+'%';$('#trBar').classList.toggle('low',gp<15);$('#trX').textContent=diffName(D)};
    const msg=(t,c)=>{st.msg={t:String(t).replace(/<[^>]+>/g,''),c,at:simT};gmsg(t,c)};
    function addJunction(z){const W=pickWord(st.lastW?[st.lastW]:[]);st.lastW=W;const kind=st.kind;st.kind=kind==='chunk'?'flip':'chunk';
      let lanes,ans;
      if(kind==='chunk'){const o=chunkOptions(W);const opts=[{parts:o.right,ok:true},...o.wrong.map(p=>({parts:p,ok:false}))];while(opts.length<3)opts.push(null);
        const sh=opts.sort(()=>Math.random()-.5);lanes=sh.map(x=>x&&{parts:x.parts,label:'Chunk it',ok:x.ok});ans=lanes.findIndex(l=>l&&l.ok)-1}
      else{const ch=W.w[W.v];lanes=[{parts:'Short '+SHORT[ch],label:'Flip it',ok:W.s==='short'},null,{parts:'Long '+LONG[ch],label:'Flip it',ok:W.s==='long'}];ans=W.s==='short'?-1:1}
      const J={z,W,kind,lanes,ans,done:false,shown:false};makeGantry(J);st.juncs.push(J)}
    function showCard(J){J.shown=true;st.card=J;const W=J.W,gc=$('#gatecard');gc.hidden=false;
      if(J.kind==='chunk')gc.innerHTML=`<span class="eyebrow">Chunk junction · which track cuts it right?</span><div class="gw2">${shunHL(W.w)}</div><div class="lanes2"><span>Find the shun. Cut just before it.</span></div>`;
      else{const s0=chunkStarts(W),ch=W.w[W.v];gc.innerHTML=`<span class="eyebrow">Flip junction · is the purple vowel short or long?</span><div class="gw2">${W.c.map((c,k)=>k===W.c.length-1?`<span class="s">${c}</span>`:markV(W,c,s0[k])).join('<span class="c">|</span>')}</div><div class="lanes2"><span>◀ Short ${SHORT[ch]}</span><span>Long ${LONG[ch]} ▶</span></div>`}
      try{COACH.ask(W)}catch(e){}}
    function pass(J){J.done=true;st.card=null;$('#gatecard').hidden=true;st.junctions++;
      const now=nowMs(),window2=Math.max(700,1100-D*300);const late=st.switches.filter(t=>now-t<window2).length;st.switches=[];
      const L=J.lanes[st.lane+1],picked=!!L,ok=picked&&L.ok;const guess=late>=2;
      adaptRecord(J.W,ok&&!guess,J.kind==='chunk'?'chunk':'sl',{choice:picked?(J.kind==='chunk'?L.parts.join('|'):L.parts):'none',game:'train'});const before=D;D=gdResult('train',ok&&!guess);
      if(L&&L.mesh)L.mesh.material.color.set(ok?'#c7f5d0':'#ffd1cf');
      if(guess){st.guessAt=simT;st.guesses++;st.gap-=12;st.shake=.5;try{const r=rec(J.W);r.guesses++}catch(e){}hsfx.buzzer();msg(`<b>GUESS DETECTED.</b> You jumped tracks without chunking. The Guess Train is gaining.`,'bad')}
      else if(ok){st.right++;st.gap=Math.min(60,st.gap+7);st.speed+=.5;if(st.cars<8){st.cars++;addCar()}say(J.W.w);sfx.good();burst($('#trC'));
        msg(J.kind==='chunk'?`<b>${J.W.c.join(' | ')}</b>. Chunked. Carriage on.`:`<b>${J.W.s==='long'?'Long':'Short'} ${(J.W.s==='long'?LONG:SHORT)[J.W.w[J.W.v]]}.</b> ${J.W.w}. Flipped.`,'good');
        if(D>before+.01)toast(`<b>Getting harder.</b> ${diffName(D)}: faster track, less time to read.`)}
      else if(!picked){st.gap-=6;st.slow=1.2;sfx.bad();msg(`<b>Buffer stop.</b> Pick short or long. In <b>${J.W.c.join(' | ')}</b> the ${J.W.w[J.W.v]} is ${J.W.s}.`,'bad')}
      else{st.gap-=4;st.slow=1.4;sfx.bad();msg(J.kind==='chunk'?`Exploring. It's <b>${shunHL(J.W.c.join(' | '))}</b>: cut just before the shun.`:`Not this time. In <b>${J.W.c.join(' | ')}</b> the ${J.W.w[J.W.v]} is ${J.W.s}.`,'bad')}
      hud();if(st.gap<=0)end()}
    function addCar(){const c=makeCar('#fbfbfd','#0a84ff',false);const prev=me.cars.length?me.cars[me.cars.length-1]:me.loco;c.position.copy(prev.position);c.position.z+=3.25;scene.add(c);me.cars.push(c)}
    function steer(d){if(!st.on)return;const n=Math.max(-1,Math.min(1,st.lane+d));if(n===st.lane)return;st.lane=n;st.switches.push(nowMs());if(!DEMO)sfx.flip()}
    function end(caught=true){if(st.over)return;stopGameClock();st.over=true;st.on=false;$('#gatecard').hidden=true;hsfx.buzzer();const sc=st.right,b=store.get('best_train',0),nb=sc>b;if(nb)store.set('best_train',sc);try{checkBadges()}catch(e){}
      $('#trov').hidden=false;$('#trov').innerHTML=`<div class="ovcard"><span class="eyebrow">${caught?'Caught by the Guess Train':'Run over'}</span><h2>${sc} junction${sc===1?'':'s'} right</h2><p>${st.cars} carriage${st.cars===1?'':'s'} · ${st.guesses} guess${st.guesses===1?'':'es'} · ${nb?'New personal best.':`Best: ${Math.max(b,sc)}`}</p><p class="sub">${st.guesses?'Slow down at the junction. Chunk it first, then pick your track once.':'Don’t guess. Chunk it. Flip it.'}</p><div class="row center" style="margin-top:18px"><button class="btn pri lg" id="trag">Ride again</button><a class="btn lg" href="#arcade">Arcade</a></div></div>`;$('#trag').onclick=guessTrain}

    // input
    const onKey=e=>{if(window.WB_OPEN)return;if(['ArrowLeft','a','A'].includes(e.key)){e.preventDefault();steer(-1)}else if(['ArrowRight','d','D'].includes(e.key)){e.preventDefault();steer(1)}};addEventListener('keydown',onKey);
    $('#tpad').querySelectorAll('button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();steer(+b.dataset.d)});
    let sx0=null;cv.addEventListener('pointerdown',e=>{sx0=e.clientX});cv.addEventListener('pointerup',e=>{if(sx0==null)return;const dx=e.clientX-sx0;sx0=null;if(Math.abs(dx)>30)steer(Math.sign(dx));else{const r=cv.getBoundingClientRect();steer(e.clientX<r.left+r.width/2?-1:1)}});

    // loop
    let raf=0,prev=performance.now();
    function frame(now){raf=requestAnimationFrame(frame);if(!cv.isConnected){stop();return}const dt=window.WB_OPEN?0:Math.min(.05,(now-prev)/1000);prev=now;step(dt)}
    function step(dt){simT+=dt;st.t+=dt;if(DEMO&&st.on)autopilot();
      if(st.on){const target=(14+D*11+Math.min(10,st.dist/200))*(st.slow>0?.55:1);st.slow=Math.max(0,st.slow-dt);st.speed+=(target-st.speed)*dt*1.2;const dz=st.speed*dt;st.dist+=dz;
        st.gap-=dt*(.35+D*.35);
        st.juncs.forEach(J=>{J.z+=dz;J.g.position.z=J.z});
        st.next-=dz;if(st.next<=0){addJunction(-150);st.next=82-D*18+Math.random()*12}
        const nx=st.juncs.find(J=>!J.done);if(nx&&!nx.shown&&nx.z>-135)showCard(nx);
        st.juncs.forEach(J=>{if(!J.done&&J.z>=-.2)pass(J)});
        st.juncs=st.juncs.filter(J=>{if(J.z>30){scene.remove(J.g);J.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});return false}return true});
        if(st.gap<=0&&!st.over){end();}
        if(Math.floor(st.t*4)!==Math.floor((st.t-dt)*4))hud()}
      const off=st.dist%SLEEP;let k=0;for(const L of [-1,0,1])for(let i=0;i<NS;i++){dm.position.set(LX(L),.14,8-i*SLEEP+off);dm.updateMatrix();sleepers.setMatrixAt(k++,dm.matrix)}sleepers.instanceMatrix.needsUpdate=true;
      const dz2=st.on?st.speed*dt:0;
      trees.forEach(t=>{t.position.z+=dz2;if(t.position.z>20)t.position.z-=260});hills.forEach(h=>{h.position.z+=dz2*.6;if(h.position.z>40)h.position.z-=300});
      // our train slides between tracks; each carriage follows the one in front
      st.x+=(LX(st.lane)-st.x)*Math.min(1,dt*7);me.loco.position.set(st.x,Math.sin(st.t*14)*.02,0);me.loco.rotation.y=(LX(st.lane)-st.x)*-.06;
      let px=st.x;me.cars.forEach((c,i)=>{c.position.x+=(px-c.position.x)*Math.min(1,dt*5);c.position.z=3.8+i*3.25;c.position.y=Math.sin(st.t*14+i)*.02;c.rotation.y=(px-c.position.x)*-.08;px=c.position.x});
      // the Guess Train sits behind, closer as the gap shrinks
      const tail=3.8+me.cars.length*3.25;const rz=tail+2+Math.max(0,st.gap)*.55;red.position.set(st.x*.4,0,rz);redCars.forEach((c,i)=>c.position.set(st.x*.4,0,rz+3.5+i*3.25));
      // camera: chase view, lifts back as the train grows
      st.shake*=.9;const sh=st.shake;cam.position.set(st.x*.6+3.2+(Math.random()-.5)*sh,4.6+me.cars.length*.15,9.5+me.cars.length*.5+(Math.random()-.5)*sh);cam.lookAt(st.x*.55,2.2,-20);
      sun.position.set(st.x-14,24,10);sun.target.position.set(st.x,0,-4);
      renderer.render(scene,cam)}
    // demo autopilot: plays it properly, and makes one late hop on the 4th junction to show a guess
    let lastSteer=0;function autopilot(){const J=st.juncs.find(x=>!x.done);if(!J)return;const idx=st.junctions;
      if(idx===3&&J.z>-9&&!J.hopped){J.hopped=true;steer(J.ans>=0?-1:1);steer(J.ans>=0?1:-1);return}
      if(J.z>-48&&simT-lastSteer>.32&&st.lane!==J.ans&&!(idx===3&&J.hopped)){steer(Math.sign(J.ans-st.lane));lastSteer=simT}}
    if(!DEMO)raf=requestAnimationFrame(frame);
    function stop(){cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',onKey);try{renderer.dispose();renderer.forceContextLoss()}catch(e){}}
    stopFn=stop;hud();
    if(/gtdebug|demo/.test(location.search))window.__GT={st,steer,addJunction,pass,juncs:()=>st.juncs,cv,renderer,cam,step,T,simT:()=>simT};
    const go2=$('#trgo');go2.disabled=false;go2.textContent='All aboard';
    go2.onclick=()=>{ac();startGameClock();$('#trov').hidden=true;st.on=true;msg('Chunk junction first. Find the shun, cut before it.','ready')};
  }
}
