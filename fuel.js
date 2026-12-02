// FUEL RUSH: real 3D racing (Three.js, shared loader from train.js).
// Drive the highway and dodge traffic while your petrol runs down. Pull into a station and read the word to fill up:
// pick the right chunks, or flip the vowel. Wrong answer, an empty tank or a too-fast guess = a strike, and the police
// close in. Three strikes and you're busted.
function fuelRush(){
  stopGames();const best=store.get('best_fuel',0);let D=gd('fuel').d;
  view.innerHTML=`<div class="enter"><div class="gamehead"><a class="back" href="#arcade">‹ Games</a><h2>Fuel Rush</h2><span class="count">← → · A D · swipe · tap a side</span></div>
  <div class="arena fr-arena" id="arena">
    <div class="fr-hud"><div class="fr-fuel"><span>Fuel</span><div class="bar"><i id="frBar"></i></div></div>
      <div class="hudbox"><span>Distance</span><b id="frD">0 m</b></div><div class="hudbox"><span>Fill-ups</span><b id="frS">0</b></div>
      <div class="hudbox fr-strikes"><span>Police</span><b id="frP"><i></i><i></i><i></i></b></div><div class="hudbox hide-s"><span>Best</span><b>${best} m</b></div></div>
    <div class="fr-siren" id="frSiren"></div>
    <div class="fr-q" id="frQ" hidden></div>
    <div class="shotmsg" id="shotmsg"></div>
    <div class="pad two" id="fpad"><button class="l" data-d="-1" aria-label="Steer left">◀</button><button class="r" data-d="1" aria-label="Steer right">▶</button></div>
    <div class="overlay" id="frov"><div class="ovcard"><span class="eyebrow">Racing · 3D</span><h2>Fuel Rush</h2><p>Keep your tank full. Read the word at every petrol station.</p>
      <div class="row center" style="margin-top:20px"><button class="btn pri lg" id="frgo" disabled>Loading 3D…</button></div></div></div>
  </div></div>`;
  let alive=true,stopFn=()=>{alive=false};ACTIVE_GAME={stop:()=>stopFn()};
  loadThree().then(T=>{if(!alive||!$('#arena'))return;build(T)}).catch(()=>{const b=$('#frgo');if(b)b.textContent='3D could not load'});

  function build(T){
    const arena=$('#arena');const DEMO=/[?&]demo/.test(location.search);let simT=0;
    let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:DEMO})}catch(e){$('#frgo').textContent='3D not supported here';return}
    const cv=renderer.domElement;cv.className='arena-canvas';arena.prepend(cv);
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NeutralToneMapping;
    renderer.shadowMap.enabled=Math.min(screen.width,screen.height)>=500;renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene();scene.background=new T.Color('#bcdcf8');scene.fog=new T.Fog('#d6e8f7',80,260);
    const cam=new T.PerspectiveCamera(55,1,.1,400);
    const fit=()=>{const w=arena.clientWidth,h=arena.clientHeight;renderer.setSize(w,h,false);cv.style.width=w+'px';cv.style.height=h+'px';cam.aspect=w/h;cam.fov=w<h?72:55;cam.updateProjectionMatrix()};
    const ro=new ResizeObserver(fit);ro.observe(arena);fit();
    scene.add(new T.HemisphereLight('#ffffff','#a9c48f',1.2));
    const sun=new T.DirectionalLight('#fff2dc',2.2);sun.position.set(-12,26,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:70});scene.add(sun,sun.target);
    const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,...o});
    const LANE=3.6,LX=k=>k*LANE;
    // world: grass, asphalt, shoulders and dashed lane lines
    const grass=new T.Mesh(new T.PlaneGeometry(600,600),M('#a8d18a',{roughness:1}));grass.rotation.x=-Math.PI/2;grass.receiveShadow=true;scene.add(grass);
    const road=new T.Mesh(new T.BoxGeometry(LANE*3+1.2,.1,600),M('#56595f',{roughness:.6,metalness:.06}));road.position.set(0,.05,-200);road.receiveShadow=true;scene.add(road);
    [-1,1].forEach(s=>{const e=new T.Mesh(new T.BoxGeometry(.25,.12,600),M('#f5f5f7'));e.position.set(s*(LANE*1.5+.35),.07,-200);scene.add(e)});
    const DASH=6,ND=Math.ceil(200/DASH);const dashes=new T.InstancedMesh(new T.BoxGeometry(.18,.11,2.6),M('#ffffff',{emissive:'#666'}),ND*2);scene.add(dashes);const dm=new T.Object3D();
    const scenery=[];const treeM=[M('#7fbf7a'),M('#93cc85'),M('#6fae8f')],trunkM=M('#a88a6c');const leaf=new T.SphereGeometry(1.4,18,12),trunk=new T.CylinderGeometry(.18,.22,1.3,8);
    for(let i=0;i<40;i++){const g=new T.Group();const t=new T.Mesh(trunk,trunkM);t.position.y=.65;g.add(t);const l=new T.Mesh(leaf,treeM[i%3]);l.position.y=2.2;l.castShadow=true;g.add(l);const side=i%2?1:-1;g.position.set(side*(LANE*1.5+4+Math.random()*30),0,-Math.random()*260);g.scale.setScalar(.7+Math.random()*.8);scene.add(g);scenery.push(g)}
    const lampM=M('#d1d1d6',{metalness:.5,roughness:.3}),lampG=M('#fff8e1',{emissive:'#fff1c2',emissiveIntensity:.9});
    for(let i=0;i<16;i++){const g=new T.Group();const pole=new T.Mesh(new T.CylinderGeometry(.08,.1,6,8),lampM);pole.position.y=3;g.add(pole);const side=i%2?1:-1;const arm=new T.Mesh(new T.BoxGeometry(1.4,.1,.12),lampM);arm.position.set(-side*.7,6,0);g.add(arm);const bulb=new T.Mesh(new T.BoxGeometry(.5,.12,.3),lampG);bulb.position.set(-side*1.3,5.92,0);g.add(bulb);g.position.set(side*(LANE*1.5+1.4),0,-Math.floor(i/2)*34);scene.add(g);scenery.push(g)}
    const bCols=['#f2e9dc','#e3ecf5','#f5e1d7','#dfe8dd','#ece4f2'];
    for(let i=0;i<16;i++){const h=6+Math.random()*16;const b=new T.Mesh(new T.BoxGeometry(6+Math.random()*6,h,6+Math.random()*6),M(bCols[i%5],{roughness:.8}));const side=i%2?1:-1;b.position.set(side*(LANE*1.5+40+Math.random()*30),h/2,-Math.random()*260);scene.add(b);scenery.push(b)}

    // cars
    function makeCar(body,opt={}){const g=new T.Group();const bm=M(body,{roughness:.22,metalness:.25});const glass=M('#141a24',{roughness:.05,metalness:.6});
      const base=new T.Mesh(new T.BoxGeometry(2,.42,4.3),bm);base.position.y=.52;base.castShadow=true;g.add(base);
      const hood=new T.Mesh(new T.BoxGeometry(1.9,.2,1.5),bm);hood.position.set(0,.78,-1.35);hood.rotation.x=.06;g.add(hood);
      const cab=new T.Mesh(new T.BoxGeometry(1.7,.5,1.9),glass);cab.position.set(0,1.0,.35);cab.castShadow=true;g.add(cab);
      const ws=new T.Mesh(new T.BoxGeometry(1.68,.08,.95),glass);ws.position.set(0,1.0,-.75);ws.rotation.x=-.55;g.add(ws);
      const roof=new T.Mesh(new T.BoxGeometry(1.66,.08,1.4),bm);roof.position.set(0,1.27,.45);g.add(roof);
      [-1,1].forEach(s=>{const f=new T.Mesh(new T.BoxGeometry(.18,.34,4.1),bm);f.position.set(s*1.02,.5,0);g.add(f)});
      const wm=M('#1b1c20',{roughness:.6}),rim=M('#c7c7cc',{metalness:.8,roughness:.25});[[-1,-1.35],[1,-1.35],[-1,1.35],[1,1.35]].forEach(([x,z])=>{const w=new T.Mesh(new T.CylinderGeometry(.4,.4,.32,22),wm);w.rotation.z=Math.PI/2;w.position.set(x,.4,z);g.add(w);const r=new T.Mesh(new T.CylinderGeometry(.22,.22,.34,12),rim);r.rotation.z=Math.PI/2;r.position.set(x,.4,z);g.add(r)});
      const tl=M('#ff2d2d',{emissive:'#ff2d2d',emissiveIntensity:1.1});const bar=new T.Mesh(new T.BoxGeometry(1.7,.1,.05),tl);bar.position.set(0,.68,2.16);g.add(bar);
      const hl=M('#fffbe6',{emissive:'#fff3c4',emissiveIntensity:1.2});[-.68,.68].forEach(x=>{const l=new T.Mesh(new T.BoxGeometry(.42,.12,.05),hl);l.position.set(x,.66,-2.16);g.add(l)});
      if(!opt.police&&!opt.traffic){const sp=new T.Mesh(new T.BoxGeometry(1.8,.06,.4),M('#1b1c20'));sp.position.set(0,1.0,1.95);g.add(sp);[-.7,.7].forEach(x=>{const st2=new T.Mesh(new T.BoxGeometry(.06,.28,.1),M('#1b1c20'));st2.position.set(x,.85,1.95);g.add(st2)})}
      if(opt.police){const lb=new T.Group();const r=new T.Mesh(new T.BoxGeometry(.6,.16,.35),new T.MeshBasicMaterial({color:'#ff2d2d'}));r.position.x=-.35;const bl=new T.Mesh(new T.BoxGeometry(.6,.16,.35),new T.MeshBasicMaterial({color:'#2d6bff'}));bl.position.x=.35;lb.add(r,bl);lb.position.set(0,1.4,.45);g.add(lb);g.userData.lights=[r,bl];
        const stripe=new T.Mesh(new T.BoxGeometry(2.02,.16,3),M('#0a2a6b'));stripe.position.y=.55;g.add(stripe)}
      return g}
    const me=makeCar('#ff453a');scene.add(me);
    const cop=makeCar('#f5f5f7',{police:true});cop.visible=false;scene.add(cop);
    const trafficCols=['#0a84ff','#ffd60a','#30d158','#8e8e93','#bf5af2','#ff9f0a'];

    // petrol station on the right shoulder
    function makeStation(){const g=new T.Group();const canopy=new T.Mesh(new T.BoxGeometry(8,.5,7),M('#ffffff'));canopy.position.set(0,4.6,0);canopy.castShadow=true;g.add(canopy);
      const band=new T.Mesh(new T.BoxGeometry(8.05,.25,7.05),M('#30d158',{emissive:'#1a7a33',emissiveIntensity:.4}));band.position.y=4.3;g.add(band);
      [[-3.4,-2.8],[3.4,-2.8],[-3.4,2.8],[3.4,2.8]].forEach(([x,z])=>{const p=new T.Mesh(new T.CylinderGeometry(.18,.18,4.3,10),M('#e5e5ea'));p.position.set(x,2.15,z);g.add(p)});
      [-1.6,1.6].forEach(z=>{const pump=new T.Mesh(new T.BoxGeometry(.8,1.6,.6),M('#30d158'));pump.position.set(0,.8,z);pump.castShadow=true;g.add(pump);const sc=new T.Mesh(new T.BoxGeometry(.6,.4,.05),new T.MeshBasicMaterial({color:'#e9fff0'}));sc.position.set(0,1.2,z-.31);g.add(sc)});
      const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#30d158';x.fillRect(0,0,256,128);x.fillStyle='#fff';x.font='800 64px -apple-system,Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('FUEL',128,66);
      const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const sign=new T.Mesh(new T.PlaneGeometry(3,1.5),new T.MeshBasicMaterial({map:tex}));sign.position.set(-4.05,4.6,0);sign.rotation.y=-Math.PI/2;g.add(sign);
      const post=new T.Mesh(new T.BoxGeometry(.3,6.5,.3),M('#e5e5ea'));post.position.set(-6,3.25,-4);g.add(post);const ps=sign.clone();ps.position.set(-6,6.2,-4);ps.rotation.y=0;g.add(ps);
      g.position.x=LANE*1.5+6.5;scene.add(g);return g}

    // state
    const st={on:false,over:false,dist:0,speed:20,lane:0,x:0,fuel:100,strikes:0,fills:0,objs:[],nextStation:60,nextCar:25,q:null,shake:0,flash:0,t:0,stationMesh:null,sirenT:0,copZ:40,copX:3.6};
    const hud=()=>{$('#frD').textContent=Math.floor(st.dist)+' m';$('#frS').textContent=st.fills;const b=$('#frBar');b.style.width=Math.max(0,st.fuel)+'%';b.className=st.fuel<25?'low':st.fuel<50?'mid':'';
      $('#frP').querySelectorAll('i').forEach((d,k)=>d.classList.toggle('on',k<st.strikes))};
    const msg=(t,c)=>{st.msg={t:String(t).replace(/<[^>]+>/g,''),c,at:simT};gmsg(t,c)};
    function addCar(z){const lane=[-1,0,1][Math.floor(Math.random()*3)];if(st.objs.some(o=>o.type==='car'&&Math.abs(o.z-z)<14&&o.lane===lane))return;const m=makeCar(trafficCols[Math.floor(Math.random()*trafficCols.length)],{traffic:true});m.rotation.y=0;m.position.set(LX(lane),0,z);scene.add(m);st.objs.push({type:'car',lane,z,m,v:8+Math.random()*4})}
    function strike(text){st.strikes++;st.shake=.6;st.flash=1.2;try{siren()}catch(e){}msg(text,'bad');cop.visible=true;hud();if(st.strikes>=3)setTimeout(()=>end(true),900)}
    // question at the pump
    function askQuestion(){const W=pickWord(st.lastW?[st.lastW]:[]);st.lastW=W;const flip=Math.random()<.4;let opts;
      if(flip){const ch=W.w[W.v];opts=[{t:'Short '+SHORT[ch],ok:W.s==='short'},{t:'Long '+LONG[ch],ok:W.s==='long'}]}
      else{const o=chunkOptions(W);opts=[{t:o.right.join(' | '),ok:true},...o.wrong.map(p=>({t:p.join(' | '),ok:false}))].sort(()=>Math.random()-.5)}
      st.q={W,flip,opts,at:simT};const s0=chunkStarts(W),ch=W.w[W.v];const q=$('#frQ');q.hidden=false;
      q.innerHTML=`<div class="fr-qcard"><span class="eyebrow">⛽ Petrol station · ${flip?'Flip it: is the purple vowel short or long?':'Chunk it: which way is right?'}</span>
        <div class="gw2">${flip?W.c.map((c,k)=>k===W.c.length-1?`<span class="s">${c}</span>`:markV(W,c,s0[k])).join('<span class="c">|</span>'):shunHL(W.w)}</div>
        <div class="fr-opts">${opts.map((o,i)=>`<button class="fr-opt" data-i="${i}"><kbd>${i+1}</kbd>${o.t}</button>`).join('')}</div><div class="fr-timer"><i id="frQT"></i></div></div>`;
      q.querySelectorAll('.fr-opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));try{COACH.ask(W)}catch(e){}}
    function answer(i){if(!st.q)return;const Q=st.q,o=Q.opts[i];const fast=i>=0&&simT-Q.at<.55;st.q=null;$('#frQ').hidden=true;
      const ok=!!(o&&o.ok)&&!fast;adaptRecord(Q.W,ok,Q.flip?'sl':'chunk',{game:'fuel',choice:o?o.t:'none'});const before=D;D=gdResult('fuel',ok);
      if(ok){st.fuel=100;st.fills++;st.speed+=1.2;st.boost=1.2;say(Q.W.w);sfx.good();burst($('#frS'));msg(Q.flip?`<b>Full tank.</b> ${Q.W.w}: the ${Q.W.w[Q.W.v]} is ${Q.W.s}.`:`<b>Full tank.</b> ${Q.W.c.join(' | ')}`,'good');
        if(st.strikes>0&&st.fills%3===0){st.strikes--;msg('<b>Clean driving.</b> The police drop back.','good')}if(D>before+.01)toast(`<b>Getting harder.</b> ${diffName(D)}: faster road, trickier words.`)}
      else{st.fuel=Math.max(st.fuel,30);sfx.bad();strike(fast?'<b>Too fast. That\'s a guess.</b> Read the word first. The police are on to you.':i<0?`<b>Missed the pump.</b> It's ${Q.W.c.join(' | ')}. The police are closing in.`:`<b>Not this time.</b> It's ${Q.flip?`a ${Q.W.s} ${Q.W.w[Q.W.v]}`:Q.W.c.join(' | ')}. The police are closing in.`)}
      hud()}
    function steer(d){if(!st.on||st.q)return;const n=Math.max(-1,Math.min(1,st.lane+d));if(n!==st.lane){st.lane=n;if(!DEMO)sfx.flip()}}
    function end(busted){if(st.over)return;stopGameClock();st.over=true;st.on=false;$('#frQ').hidden=true;hsfx.buzzer();const d=Math.floor(st.dist),b=store.get('best_fuel',0),nb=d>b;if(nb)store.set('best_fuel',d);try{checkBadges()}catch(e){}
      $('#frov').hidden=false;$('#frov').innerHTML=`<div class="ovcard"><span class="eyebrow">${busted?'🚓 Busted':'Race over'}</span><h2>${busted?'The police got you.':d+' m'}</h2><p>${d} m · ${st.fills} fill-up${st.fills===1?'':'s'} · ${nb?'New best.':'Best: '+Math.max(b,d)+' m'}</p><p class="sub">Read every word before you pick. Three strikes and you're out.</p><div class="row center" style="margin-top:18px"><button class="btn pri lg" id="frag">Race again</button><a class="btn lg" href="#arcade">Games</a></div></div>`;$('#frag').onclick=fuelRush}
    const onKey=e=>{if(window.WB_OPEN)return;if(st.q&&/^[1-3]$/.test(e.key)){const i=+e.key-1;if(i<st.q.opts.length){e.preventDefault();answer(i)}return}
      if(['ArrowLeft','a','A'].includes(e.key)){e.preventDefault();steer(-1)}else if(['ArrowRight','d','D'].includes(e.key)){e.preventDefault();steer(1)}};addEventListener('keydown',onKey);
    $('#fpad').querySelectorAll('button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();steer(+b.dataset.d)});
    let sx0=null;cv.addEventListener('pointerdown',e=>{sx0=e.clientX});cv.addEventListener('pointerup',e=>{if(sx0==null)return;const dx=e.clientX-sx0;sx0=null;if(Math.abs(dx)>30)steer(Math.sign(dx));else{const r=cv.getBoundingClientRect();steer(e.clientX<r.left+r.width/2?-1:1)}});

    let raf=0,prev=performance.now();
    function frame(now){raf=requestAnimationFrame(frame);if(!cv.isConnected){stop();return}const dt=window.WB_OPEN?0:Math.min(.05,(now-prev)/1000);prev=now;step(dt)}
    function step(dt){simT+=dt;st.t+=dt;
      if(st.on){if(DEMO)autopilot();
        const slowmo=st.q?.12:1;st.boost=Math.max(0,(st.boost||0)-dt);const target=(19+D*12+Math.min(12,st.dist/250))*(st.boost?1.25:1);st.speed+=(target-st.speed)*dt*.8;const v=st.speed*slowmo,dz=v*dt;st.dist+=dz;
        if(st.q){const left=1-(simT-st.q.at)/8;const qt=$('#frQT');if(qt)qt.style.width=Math.max(0,left*100)+'%';if(left<=0)answer(-1)}
        else{st.fuel-=dt*(6+D*3);if(st.fuel<=0){st.fuel=35;strike('<b>Out of petrol.</b> Roadside top-up. Don\'t miss the next station.')}}
        // traffic
        st.nextCar-=dz;if(st.nextCar<=0){addCar(-160);st.nextCar=16+Math.random()*16-D*6}
        st.objs.forEach(o=>{o.z+=dz-(o.v*dt*slowmo);o.m.position.z=o.z;if(!o.hit&&Math.abs(o.z)<3.4&&o.lane===st.lane&&Math.abs(st.x-LX(o.lane))<1.8){o.hit=true;st.fuel-=14;st.shake=.5;noiseBurst(.25,'lowpass',500,.4);tone(110,.2,'sawtooth',.05);msg('<b>Crash.</b> That cost you petrol.','bad')}});
        st.objs=st.objs.filter(o=>{if(o.z>20){scene.remove(o.m);return false}return true});
        // stations
        st.nextStation-=dz;if(st.nextStation<=0&&!st.stationMesh){st.stationMesh=makeStation();st.stationMesh.position.z=-150;st.stationAsked=false;st.nextStation=170-D*30}
        if(st.stationMesh){st.stationMesh.position.z+=dz;if(!st.stationAsked&&st.stationMesh.position.z>-22){st.stationAsked=true;askQuestion()}if(st.stationMesh.position.z>30){scene.remove(st.stationMesh);st.stationMesh=null}}
        if(Math.floor(st.t*5)!==Math.floor((st.t-dt)*5))hud()}
      const dz2=st.on?st.speed*(st.q?.12:1)*dt:0;
      const off=st.dist%DASH;let k=0;for(const x of [-.5,.5])for(let i=0;i<ND;i++){dm.position.set(LX(x),.11,10-i*DASH+off);dm.updateMatrix();dashes.setMatrixAt(k++,dm.matrix)}dashes.instanceMatrix.needsUpdate=true;
      scenery.forEach(s=>{s.position.z+=dz2*(Math.abs(s.position.x)>30?.5:1);if(s.position.z>30)s.position.z-=280});
      st.x+=(LX(st.lane)-st.x)*Math.min(1,dt*8);me.position.set(st.x,Math.sin(st.t*30)*.01,0);me.rotation.y=(LX(st.lane)-st.x)*-.05;
      // police: closer with every strike
      const targetZ=[40,9,5.5,2][Math.min(3,st.strikes)];st.copZ+=(targetZ-st.copZ)*dt*1.5;const side=st.lane<=0?1:-1;st.copX+=(st.x+side*LANE-st.copX)*Math.min(1,dt*3);cop.position.set(st.copX,0,st.copZ);cop.scale.setScalar(.92);if(cop.userData.lights){const on=Math.floor(simT*6)%2;cop.userData.lights[0].material.color.set(on?'#ff2d2d':'#4a0d0d');cop.userData.lights[1].material.color.set(on?'#0d1d4a':'#2d6bff')}
      if(st.strikes>0&&st.on){st.sirenT-=dt;if(st.sirenT<=0&&!DEMO){st.sirenT=3.2-st.strikes*.6}}
      const sir=$('#frSiren');if(sir)sir.style.opacity=st.strikes>0?String(.25+.25*Math.abs(Math.sin(simT*6))*st.strikes/3+st.flash*.4):'0';st.flash=Math.max(0,st.flash-dt);
      st.shake*=.9;const sh=st.shake;const fovT=(arena.clientWidth<arena.clientHeight?72:55)+(st.boost?8:0)+Math.min(6,(st.speed-20)*.25);if(Math.abs(cam.fov-fovT)>.05){cam.fov+=(fovT-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix()}cam.position.set(st.x*.7+(Math.random()-.5)*sh,5.2,14+(Math.random()-.5)*sh);cam.lookAt(st.x*.6,1,-14);
      sun.position.set(st.x-12,26,8);sun.target.position.set(st.x,0,-4);renderer.render(scene,cam)}
    let lastSteer=0;function autopilot(){if(st.q){if(simT-st.q.at>1.3){const i=st.q.opts.findIndex(o=>o.ok);answer(st.fills===2?(i+1)%st.q.opts.length:i)}return}
      const threat=st.objs.find(o=>o.lane===st.lane&&o.z<-2&&o.z>-26);if(threat&&simT-lastSteer>.4){const free=[-1,0,1].filter(l=>!st.objs.some(o=>o.lane===l&&o.z<-2&&o.z>-30));if(free.length){const tgt=free.sort((a,b)=>Math.abs(a-st.lane)-Math.abs(b-st.lane))[0];steer(Math.sign(tgt-st.lane));lastSteer=simT}}}
    if(!DEMO)raf=requestAnimationFrame(frame);
    function stop(){cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',onKey);try{renderer.dispose();renderer.forceContextLoss()}catch(e){}}
    stopFn=stop;hud();
    if(/gtdebug|demo/.test(location.search))window.__FR={st,step,answer,steer,cv,renderer,cam,askQuestion};
    const go2=$('#frgo');go2.disabled=false;go2.textContent='Start engine';
    go2.onclick=()=>{ac();startGameClock();$('#frov').hidden=true;st.on=true;msg('Dodge the traffic. Watch your fuel.','ready')};
  }
}
