// CHUNK ISLAND: a 3D island you walk around (Three.js). Find the glowing word stones, read the word
// (chunk it or flip it) to earn crystals, open the bridge and the forest gate, and light the lighthouse.
// Every crystal is earned by reading, so this game is not on the one-minute clock.
function chunkIsland(){
  stopGames();const best=store.get('best_island',0);
  view.innerHTML=`<div class="enter"><div class="gamehead"><a class="back" href="#arcade">‹ Games</a><h2>Chunk Island</h2><span class="count">WASD or arrows to walk · drag to look · E to read</span></div>
  <div class="arena ci-arena" id="arena">
    <div class="ci-hud"><div class="ci-cry" id="ciCry"></div><div class="ci-obj"><b id="ciArea">The Village</b><span id="ciGoal">Find the word stones</span></div></div>
    <div class="ci-compass" id="ciComp" aria-hidden="true"><i></i></div>
    <div class="ci-prompt" id="ciPrompt" hidden>Press <kbd>E</kbd> to read the stone</div>
    <div class="fr-q" id="ciQ" hidden></div>
    <div class="shotmsg" id="shotmsg"></div>
    <div class="ci-stick" id="ciStick" aria-hidden="true"><i></i></div><button class="ci-act" id="ciAct" aria-label="Read the stone">Read</button>
    <div class="overlay" id="ciov"><div class="ovcard"><span class="eyebrow">Explore · 3D</span><h2>Chunk Island</h2><p>Loading the island…</p>
      <div class="row center" style="margin-top:20px"><button class="btn pri lg" id="cigo" disabled>Loading…</button></div></div></div>
  </div></div>`;
  let alive=true,stopFn=()=>{alive=false};ACTIVE_GAME={stop:()=>stopFn()};
  loadThree().then(T=>{if(!alive||!$('#arena'))return;build(T)}).catch(()=>{const b=$('#cigo');if(b)b.textContent='3D could not load'});

  function build(T){
    const arena=$('#arena');const DEMO=/[?&]demo/.test(location.search);
    let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:DEMO})}catch(e){$('#cigo').textContent='3D not supported here';return}
    const cv=renderer.domElement;cv.className='arena-canvas';arena.prepend(cv);
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene();
    const cam=new T.PerspectiveCamera(55,1,.1,600);
    const fit=()=>{const w=arena.clientWidth,h=arena.clientHeight;renderer.setSize(w,h,false);cv.style.width=w+'px';cv.style.height=h+'px';cam.aspect=w/h;cam.fov=w<h?70:55;cam.updateProjectionMatrix()};
    const ro=new ResizeObserver(fit);ro.observe(arena);fit();

    // sky: vertical gradient dome
    const sky=new T.Mesh(new T.SphereGeometry(400,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color('#5aa7ee')},bot:{value:new T.Color('#e8f3fb')}},
      vertexShader:'varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
      fragmentShader:'uniform vec3 top;uniform vec3 bot;varying vec3 vP;void main(){float h=clamp(normalize(vP).y*1.6+.1,0.,1.);gl_FragColor=vec4(mix(bot,top,h),1.);}'}));scene.add(sky);
    scene.fog=new T.Fog('#dcecf8',90,330);
    scene.add(new T.HemisphereLight('#eaf5ff','#7d9a5c',1.0));
    const sun=new T.DirectionalLight('#fff1d6',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:120});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);

    // textures
    const TL=new T.TextureLoader();const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const BASE={};const load=(url,list)=>TL.load(url,()=>list.forEach(t=>t.needsUpdate=true));
    const tex=(name,rx,ry)=>{if(!BASE[name]){const lm=[],ln=[];BASE[name]={lm,ln,map:load(`img/tex/${name}.jpg`,lm),nor:load(`img/tex/${name}_n.jpg`,ln)}}const B=BASE[name];
      const map=B.map.clone(),nor=B.nor.clone();B.lm.push(map);B.ln.push(nor);if(B.map.image&&B.map.image.complete)map.needsUpdate=true;if(B.nor.image&&B.nor.image.complete)nor.needsUpdate=true;
      [map,nor].forEach(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=aniso});map.colorSpace=T.SRGBColorSpace;return{map,normalMap:nor}};
    const mat=(name,rx,ry,o={})=>new T.MeshStandardMaterial({...tex(name,rx,ry),roughness:.9,...o});

    // island shape: an ellipse, long north to south
    const CX=0,CZ=-45,RX=46,RZ=78;const inside=(x,z,m=0)=>((x-CX)/(RX-m))**2+((z-CZ)/(RZ-m))**2<1;
    const water=new T.Mesh(new T.PlaneGeometry(700,700,90,90),new T.MeshStandardMaterial({color:'#2f8fc7',roughness:.15,metalness:.1,transparent:true,opacity:.92}));water.rotation.x=-Math.PI/2;water.position.y=-.55;water.receiveShadow=true;scene.add(water);
    const wpos=water.geometry.attributes.position;const wbase=Float32Array.from(wpos.array);
    const ellipse=(r1,r2,seg=96)=>{const s=new T.Shape();for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;const x=Math.cos(a)*r1,y=Math.sin(a)*r2;i?s.lineTo(x,y):s.moveTo(x,y)}return s};
    const sandG=new T.ExtrudeGeometry(ellipse(RX+7,RZ+7),{depth:.6,bevelEnabled:true,bevelSize:2.5,bevelThickness:.5,bevelSegments:3,curveSegments:96});sandG.rotateX(Math.PI/2);
    const sand=new T.Mesh(sandG,mat('sand',.22,.22));sand.position.set(CX,-.25,CZ);sand.receiveShadow=true;scene.add(sand);
    const grassG=new T.ShapeGeometry(ellipse(RX,RZ),96);grassG.rotateX(-Math.PI/2);
    const uvs=grassG.attributes.uv;for(let i=0;i<uvs.count;i++){uvs.setXY(i,uvs.getX(i)/4,uvs.getY(i)/4)}
    const grass=new T.Mesh(grassG,new T.MeshStandardMaterial({...tex('grass',1,1),roughness:1}));grass.position.set(CX,.36,CZ);grass.receiveShadow=true;scene.add(grass);

    const colliders=[];const OCC=[];const occ=m=>{m.material=m.material.clone();m.userData.op=1;OCC.push(m)};const ray=new T.Raycaster();const TMPV=new T.Vector3();const v3=new T.Vector3(),v4=new T.Vector3();// {x,z,r} circles and {x1,z1,x2,z2} boxes
    const addBox=(x,z,w,d,tag)=>{const c={x1:x-w/2,z1:z-d/2,x2:x+w/2,z2:z+d/2,tag};colliders.push(c);return c};
    const addCirc=(x,z,r)=>colliders.push({x,z,r});

    // cobblestone path: a series of flat segments
    const pathMat=mat('path',1,1,{roughness:.85});
    function pathSeg(x1,z1,x2,z2,w=3.2){const len=Math.hypot(x2-x1,z2-z1);const g=new T.PlaneGeometry(w,len+w*.6);const m=pathMat.clone();m.map=pathMat.map.clone();m.normalMap=pathMat.normalMap.clone();[m.map,m.normalMap].forEach(t=>{t.repeat.set(w/2.6,(len+w*.6)/2.6);t.needsUpdate=true});
      const p=new T.Mesh(g,m);p.rotation.x=-Math.PI/2;p.rotation.z=-Math.atan2(x2-x1,z2-z1)+Math.PI;p.position.set((x1+x2)/2,.39,(z1+z2)/2);p.receiveShadow=true;scene.add(p)}
    const PATH=[[0,22],[0,8],[-2,-6],[0,-18],[0,-34],[0,-47],[4,-58],[-3,-70],[0,-84],[0,-96],[0,-106]];
    for(let i=0;i<PATH.length-1;i++)pathSeg(PATH[i][0],PATH[i][1],PATH[i+1][0],PATH[i+1][1]);
    const sq=new T.Mesh(new T.CircleGeometry(8,48),(()=>{const m=pathMat.clone();m.map=pathMat.map.clone();m.normalMap=pathMat.normalMap.clone();[m.map,m.normalMap].forEach(t=>{t.repeat.set(6,6);t.needsUpdate=true});return m})());sq.rotation.x=-Math.PI/2;sq.position.set(-1,.385,-8);sq.receiveShadow=true;scene.add(sq);

    // houses with pitched roofs, doors and framed windows
    const wallStone=mat('stone',2,1.2),wallWood=mat('wood',2,1.6),roofM=mat('roof',3,2,{roughness:.8}),doorM=mat('wood',1,1.4,{color:'#a0765a'});
    const glassM=new T.MeshStandardMaterial({color:'#9fd0f0',roughness:.05,metalness:.3,emissive:'#33475a',emissiveIntensity:.25});const frameM=new T.MeshStandardMaterial({color:'#f4efe6',roughness:.6});
    function house(x,z,w,d,h,rot,stone){const g=new T.Group();const walls=new T.Mesh(new T.BoxGeometry(w,h,d),stone?wallStone:wallWood);walls.position.y=h/2+.36;walls.castShadow=walls.receiveShadow=true;g.add(walls);occ(walls);
      const tri=new T.Shape();tri.moveTo(-w/2-.5,0);tri.lineTo(w/2+.5,0);tri.lineTo(0,h*.75);tri.closePath();const rg=new T.ExtrudeGeometry(tri,{depth:d+1,bevelEnabled:false});rg.translate(0,0,-(d+1)/2);
      const roof=new T.Mesh(rg,roofM);roof.position.y=h+.36;roof.castShadow=true;g.add(roof);occ(roof);
      const ch=new T.Mesh(new T.BoxGeometry(.9,1.8,.9),wallStone);ch.position.set(w*.25,h+h*.5+.36,-d*.2);ch.castShadow=true;g.add(ch);
      const door=new T.Mesh(new T.BoxGeometry(1.2,2.1,.15),doorM);door.position.set(0,1.05+.36,d/2+.06);g.add(door);
      const knob=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshStandardMaterial({color:'#d4a94e',metalness:.8,roughness:.3}));knob.position.set(.4,1.1+.36,d/2+.16);g.add(knob);
      [-1,1].forEach(s=>{const fr=new T.Mesh(new T.BoxGeometry(1.15,1.05,.12),frameM);fr.position.set(s*w*.3,h*.6+.36,d/2+.04);g.add(fr);const gl=new T.Mesh(new T.BoxGeometry(.9,.8,.14),glassM);gl.position.copy(fr.position);gl.position.z+=.02;g.add(gl);
        const bar=new T.Mesh(new T.BoxGeometry(.06,.8,.16),frameM);bar.position.copy(gl.position);g.add(bar);const sill=new T.Mesh(new T.BoxGeometry(1.3,.1,.3),frameM);sill.position.set(fr.position.x,fr.position.y-.58,d/2+.12);g.add(sill)});
      g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);g.traverse(m=>{if(m.isMesh){if(!OCC.includes(m))occ(m);m.userData.grp=g}});
      const c=Math.cos(rot),s=Math.sin(rot);const ww=Math.abs(w*c)+Math.abs(d*s),dd=Math.abs(w*s)+Math.abs(d*c);addBox(x,z,ww+.4,dd+.4)}
    house(-12,-2,6,5,3.4,Math.PI/2,true);house(-13,-15,5,6,3.2,Math.PI/2,false);house(11,-3,6,5,3.6,-Math.PI/2,false);house(12,-16,5.5,5.5,3.3,-Math.PI/2,true);house(-6,6,5,4.5,3,0.2,false);
    // well in the square
    const well=new T.Group();const ring=new T.Mesh(new T.CylinderGeometry(1.3,1.4,1,24,1,true),mat('stone',3,.6));ring.position.y=.86;ring.castShadow=true;well.add(ring);
    const wtop=new T.Mesh(new T.TorusGeometry(1.33,.14,8,32),mat('stone',4,.3));wtop.rotation.x=Math.PI/2;wtop.position.y=1.36;well.add(wtop);
    const wwater=new T.Mesh(new T.CircleGeometry(1.2,24),new T.MeshStandardMaterial({color:'#2a6f9a',roughness:.1}));wwater.rotation.x=-Math.PI/2;wwater.position.y=.7;well.add(wwater);
    [-1,1].forEach(s=>{const p=new T.Mesh(new T.BoxGeometry(.18,2.2,.18),doorM);p.position.set(s*1.2,2,0);p.castShadow=true;well.add(p)});
    const wr=new T.Mesh(new T.ConeGeometry(1.9,1,4),roofM);wr.position.y=3.5;wr.rotation.y=Math.PI/4;wr.castShadow=true;well.add(wr);
    well.position.set(-1,0,-8);scene.add(well);addCirc(-1,-8,1.6);

    // trees: textured trunks, chunky foliage (round and pine)
    const barkM=mat('bark',1,2);const leafCols=['#5e9b4b','#6eab52','#4f8d47','#7cb35c'].map(c=>new T.MeshStandardMaterial({color:c,roughness:.85,flatShading:true}));const pineM=new T.MeshStandardMaterial({color:'#3f7a4a',roughness:.9,flatShading:true});
    const rand=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
    function tree(x,z,sc=1,pine=false){const g=new T.Group();const tr=new T.Mesh(new T.CylinderGeometry(.22*sc,.36*sc,2.6*sc,10),barkM);tr.position.y=1.3*sc+.36;tr.castShadow=true;g.add(tr);
      if(pine){for(let k=0;k<3;k++){const c=new T.Mesh(new T.ConeGeometry((1.9-k*.5)*sc,2.2*sc,8),pineM);c.position.y=(2.6+k*1.2)*sc+.36;c.castShadow=true;g.add(c);occ(c);c.userData.grp=g}}
      else{for(let k=0;k<4;k++){const b=new T.Mesh(new T.IcosahedronGeometry((1.1+rand()*.5)*sc,1),leafCols[Math.floor(rand()*4)]);b.position.set((rand()-.5)*1.4*sc,(3+rand()*1.1)*sc+.36,(rand()-.5)*1.4*sc);b.castShadow=true;g.add(b);occ(b);b.userData.grp=g}}
      g.position.set(x,0,z);g.rotation.y=rand()*6;scene.add(g);addCirc(x,z,.5*sc)}
    const freeOfPath=(x,z)=>!PATH.some(([px,pz])=>Math.hypot(px-x,pz-z)<5)&&Math.hypot(x+1,z+8)>10;
    let n=0;while(n<70){const x=CX+(rand()*2-1)*RX*.95,z=CZ+(rand()*2-1)*RZ*.95;if(!inside(x,z,6)||!freeOfPath(x,z))continue;if(z>-28&&Math.abs(x)<18)continue;if(Math.abs(z+40)<4)continue;if(z<-90&&Math.abs(x)<12)continue;tree(x,z,.8+rand()*.6,z<-44&&rand()<.6);n++}
    [[-16,10],[16,9],[-18,-24],[17,-26],[7,14]].forEach(([x,z])=>tree(x,z,1.1));
    // rocks
    const rockM=mat('stone',1,1,{color:'#d8d8d8',flatShading:true});for(let i=0;i<22;i++){const x=CX+(rand()*2-1)*RX*.9,z=CZ+(rand()*2-1)*RZ*.9;if(!inside(x,z,4)||!freeOfPath(x,z))continue;const r=new T.Mesh(new T.DodecahedronGeometry(.6+rand()*.9,0),rockM);r.position.set(x,.5,z);r.rotation.set(rand(),rand(),rand());r.scale.y=.6;r.castShadow=r.receiveShadow=true;scene.add(r);addCirc(x,z,.8)}
    // fences along the village
    const postG=new T.BoxGeometry(.18,1.1,.18),railG=new T.BoxGeometry(.08,.12,2.4);for(let i=0;i<9;i++)[-1,1].forEach(s=>{const z=18-i*2.4;const p=new T.Mesh(postG,doorM);p.position.set(s*4.2,.9,z);p.castShadow=true;scene.add(p);if(i<8)[.75,1.2].forEach(y=>{const r=new T.Mesh(railG,doorM);r.position.set(s*4.2,y,z-1.2);scene.add(r)})});

    // river with a wooden bridge and gate 1
    const river=new T.Mesh(new T.PlaneGeometry(RX*2+20,7),new T.MeshStandardMaterial({color:'#3b9bd1',roughness:.1,metalness:.1}));river.rotation.x=-Math.PI/2;river.position.set(0,.4,-40);scene.add(river);
    addBox(-27,-40,46,6.6,'river');addBox(27,-40,46,6.6,'river');
    const plankM=mat('wood',1,.4);for(let i=0;i<10;i++){const p=new T.Mesh(new T.BoxGeometry(4,.18,.78),plankM);p.position.set(0,.62+Math.sin(i/9*Math.PI)*.35,-36.4-i*.8);p.castShadow=p.receiveShadow=true;scene.add(p)}
    [-1,1].forEach(s=>{for(let i=0;i<6;i++){const p=new T.Mesh(new T.BoxGeometry(.16,1.2,.16),doorM);p.position.set(s*2,1.2+Math.sin(i/5*Math.PI)*.35,-36.4-i*1.44);scene.add(p)}const r=new T.Mesh(new T.BoxGeometry(.12,.12,7.6),doorM);r.position.set(s*2,1.85,-40);scene.add(r);addBox(s*2.2,-40,.4,7.6)});
    function gate(z,w){const g=new T.Group();const doors=[];[-1,1].forEach(s=>{const pivot=new T.Group();pivot.position.x=s*w/2;const d=new T.Mesh(new T.BoxGeometry(w/2,2.6,.2),plankM);d.position.set(-s*w/4,1.7,0);d.castShadow=true;pivot.add(d);
      [.9,2.3].forEach(y=>{const b=new T.Mesh(new T.BoxGeometry(w/2,.18,.26),doorM);b.position.set(-s*w/4,y,0);pivot.add(b)});g.add(pivot);doors.push({pivot,s})});
      g.position.set(0,0,z);scene.add(g);const col=addBox(0,z,w,.6,'gate');return{doors,col,open:false,t:0}}
    const gate1=gate(-35.6,4);
    // stone wall across the island with gate 2
    const wallM=mat('stone',8,1);[-1,1].forEach(s=>{const len=RX;const wl=new T.Mesh(new T.BoxGeometry(len,3.2,1.2),wallM);wl.position.set(s*(len/2+2.5),1.9,-86);wl.castShadow=wl.receiveShadow=true;scene.add(wl);addBox(s*(len/2+2.5),-86,len,1.4)});
    [-1,1].forEach(s=>{const t=new T.Mesh(new T.CylinderGeometry(1.1,1.2,4.6,12),wallM);t.position.set(s*2.8,2.6,-86);t.castShadow=true;scene.add(t);addCirc(s*2.8,-86,1.2)});
    const gate2=gate(-86,4.4);
    // cliff plateau and lighthouse
    const plat=new T.Mesh(new T.CylinderGeometry(9,10.5,1.4,40),mat('stone',10,.6));plat.position.set(0,.9,-108);plat.receiveShadow=plat.castShadow=true;scene.add(plat);
    const stripe=document.createElement('canvas');stripe.width=64;stripe.height=256;const sx=stripe.getContext('2d');for(let i=0;i<8;i++){sx.fillStyle=i%2?'#d9443a':'#f7f4ee';sx.fillRect(0,i*32,64,32)}const stT=new T.CanvasTexture(stripe);stT.colorSpace=T.SRGBColorSpace;
    const tower=new T.Mesh(new T.CylinderGeometry(1.5,2.3,11,28),new T.MeshStandardMaterial({map:stT,roughness:.6}));tower.position.set(0,7.1,-110);tower.castShadow=true;scene.add(tower);addCirc(0,-110,2.4);
    const balc=new T.Mesh(new T.CylinderGeometry(2.3,2.3,.3,28),frameM);balc.position.set(0,12.7,-110);scene.add(balc);
    const lampGlass=new T.Mesh(new T.CylinderGeometry(1.2,1.2,1.8,20),new T.MeshStandardMaterial({color:'#bfe3ff',roughness:.05,transparent:true,opacity:.55,emissive:'#000000'}));lampGlass.position.set(0,13.8,-110);scene.add(lampGlass);
    const cap=new T.Mesh(new T.ConeGeometry(1.6,1.6,20),new T.MeshStandardMaterial({color:'#2f2f33',roughness:.4,metalness:.4}));cap.position.set(0,15.5,-110);scene.add(cap);
    const beam=new T.PointLight('#ffe9a8',0,90,1.2);beam.position.set(0,13.8,-110);scene.add(beam);

    // word stones with floating crystals
    const STONES=[[ -6,12,0],[9,-9,0],[-8,-24,0],[ -14,-50,1],[14,-62,1],[-10,-76,1],[ -7,-98,2],[7,-100,2]];
    const runeM=new T.MeshStandardMaterial({color:'#fff3b0',emissive:'#ffd60a',emissiveIntensity:1.4});const cryM=()=>new T.MeshStandardMaterial({color:'#7fe0ff',emissive:'#2bb7ff',emissiveIntensity:1.2,roughness:.15,metalness:.2,transparent:true,opacity:.92});
    const stones=STONES.map(([x,z,area],i)=>{const g=new T.Group();const sG=new T.BoxGeometry(1.3,2.6,.7,1,1,1);const sp=sG.attributes.position;for(let k=0;k<sp.count;k++){if(sp.getY(k)>0)sp.setX(k,sp.getX(k)*.78)}sG.computeVertexNormals();
      const st=new T.Mesh(sG,mat('stone',.8,1.4));st.position.y=1.66;st.castShadow=true;g.add(st);
      const rune=new T.Mesh(new T.PlaneGeometry(.6,.9),runeM.clone());rune.position.set(0,1.9,.36);g.add(rune);
      const cry=new T.Mesh(new T.OctahedronGeometry(.42,0),cryM());cry.position.y=3.6;cry.castShadow=true;g.add(cry);
      const glow=new T.PointLight('#5fd0ff',1.2,7,2);glow.position.y=3.4;g.add(glow);
      g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-z+(z>-40?0:0))*0+Math.PI*(i%2?0.15:-0.15);scene.add(g);addCirc(x,z,.9);return{g,x,z,area,cry,rune,glow,done:false,i}});

    // the player
    const P=new T.Group();const skin=new T.MeshStandardMaterial({color:'#f2c9a0',roughness:.7}),jacket=new T.MeshStandardMaterial({color:'#ffcc00',roughness:.55}),pants=new T.MeshStandardMaterial({color:'#2f3e5c',roughness:.8}),packM=new T.MeshStandardMaterial({color:'#0a84ff',roughness:.5}),hairM=new T.MeshStandardMaterial({color:'#4a3426',roughness:.8});
    const body=new T.Mesh(new T.CapsuleGeometry(.42,.7,6,14),jacket);body.position.y=1.45;body.castShadow=true;P.add(body);
    const head=new T.Mesh(new T.SphereGeometry(.36,20,16),skin);head.position.y=2.3;head.castShadow=true;P.add(head);
    const hair=new T.Mesh(new T.SphereGeometry(.38,20,16,0,Math.PI*2,0,Math.PI/2),hairM);hair.position.y=2.36;hair.rotation.x=-.45;P.add(hair);
    [-.13,.13].forEach(x=>{const e=new T.Mesh(new T.SphereGeometry(.06,10,8),new T.MeshStandardMaterial({color:'#1b1b1f'}));e.position.set(x,2.29,.32);P.add(e)});
    const smile=new T.Mesh(new T.TorusGeometry(.1,.025,6,12,Math.PI),new T.MeshStandardMaterial({color:'#7a3b2a'}));smile.position.set(0,2.17,.33);smile.rotation.z=Math.PI;P.add(smile);
    const pack=new T.Mesh(new T.BoxGeometry(.6,.7,.3),packM);pack.position.set(0,1.55,-.42);pack.castShadow=true;P.add(pack);
    const legs=[-.18,.18].map(x=>{const l=new T.Mesh(new T.CapsuleGeometry(.14,.55,4,8),pants);l.position.set(x,.72,0);l.castShadow=true;P.add(l);return l});
    const arms=[-.55,.55].map(x=>{const a=new T.Mesh(new T.CapsuleGeometry(.11,.5,4,8),jacket);a.position.set(x,1.5,0);a.castShadow=true;P.add(a);return a});
    const shoeM=new T.MeshStandardMaterial({color:'#f5f5f7',roughness:.5}),soleM=new T.MeshStandardMaterial({color:'#ff453a',roughness:.6});
    legs.forEach(l=>{const sh=new T.Mesh(new T.BoxGeometry(.24,.16,.42),shoeM);sh.position.set(0,-.42,.07);sh.castShadow=true;l.add(sh);const so=new T.Mesh(new T.BoxGeometry(.25,.05,.43),soleM);so.position.set(0,-.5,.07);l.add(so)});
    arms.forEach(a=>{const hd=new T.Mesh(new T.SphereGeometry(.12,12,10),skin);hd.position.y=-.4;a.add(hd)});
    const collar=new T.Mesh(new T.TorusGeometry(.26,.07,8,20),new T.MeshStandardMaterial({color:'#f5f5f7',roughness:.6}));collar.rotation.x=Math.PI/2;collar.position.y=1.98;P.add(collar);
    const zip=new T.Mesh(new T.BoxGeometry(.04,.75,.02),new T.MeshStandardMaterial({color:'#c99a00'}));zip.position.set(0,1.5,.43);P.add(zip);
    [-1,1].forEach(s=>{const st2=new T.Mesh(new T.BoxGeometry(.07,.75,.06),packM);st2.position.set(s*.22,1.6,.36);P.add(st2)});
    P.position.set(0,0,20);scene.add(P);

    // state
    const st={on:false,over:false,x:0,z:20,yaw:Math.PI,camYaw:0,camPitch:.38,vx:0,vz:0,walk:0,crystals:0,q:null,near:null,t:0,start:0,area:0,won:false,keys:{},joy:{x:0,y:0},msgAt:0};
    const AREAS=['The Village','Whispering Forest','Lighthouse Cliff'];
    const goal=()=>st.won?'You lit the lighthouse!':st.crystals<3?`Find the word stones in the village (${st.crystals}/3)`:st.crystals<6?`Cross the bridge. Find the forest stones (${st.crystals-3}/3)`:st.crystals<8?`Through the gate. Find the cliff stones (${st.crystals-6}/2)`:'Climb to the lighthouse';
    const hud=()=>{$('#ciCry').innerHTML=stones.map((s,i)=>`<i class="${i<st.crystals?'on':''}"></i>`).join('');$('#ciGoal').textContent=goal();$('#ciArea').textContent=AREAS[st.z>-40?0:st.z>-86?1:2]};
    const msg=(t,c)=>gmsg(t,c);
    function interact(){if(st.q||!st.near||!st.on)return;ask(st.near)}
    function ask(S){const W=pickWord(st.lastW?[st.lastW]:[]);st.lastW=W;const flip=S.i%3===1;let opts;
      if(flip){const ch=W.w[W.v];opts=[{t:'Short '+SHORT[ch],ok:W.s==='short'},{t:'Long '+LONG[ch],ok:W.s==='long'}]}
      else{const o=chunkOptions(W);opts=[{t:o.right.join(' | '),ok:true},...o.wrong.map(p=>({t:p.join(' | '),ok:false}))].sort(()=>Math.random()-.5)}
      st.q={S,W,flip,opts,at:performance.now()};const s0=chunkStarts(W),ch=W.w[W.v];const q=$('#ciQ');q.hidden=false;$('#ciPrompt').hidden=true;
      q.innerHTML=`<div class="fr-qcard ci-card"><span class="eyebrow">Word stone · ${flip?'Flip it: is the purple vowel short or long?':'Chunk it: which way is right?'}</span>
        <div class="gw2">${flip?W.c.map((c,k)=>k===W.c.length-1?`<span class="s">${c}</span>`:markV(W,c,s0[k])).join('<span class="c">|</span>'):shunHL(W.w)}</div>
        <div class="fr-opts">${opts.map((o,i)=>`<button class="fr-opt" data-i="${i}"><kbd>${i+1}</kbd>${o.t}</button>`).join('')}</div><button class="btn link ci-hear" id="ciHear">🔊 Hear it</button></div>`;
      q.querySelectorAll('.fr-opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));$('#ciHear').onclick=()=>say(W.w);try{COACH.ask(W)}catch(e){}}
    function answer(i){if(!st.q)return;const Q=st.q,o=Q.opts[i];const fast=performance.now()-Q.at<600&&!DEMO;st.q=null;$('#ciQ').hidden=true;const ok=!!(o&&o.ok)&&!fast;
      adaptRecord(Q.W,ok,Q.flip?'sl':'chunk',{game:'island',choice:o?o.t:'none'});
      if(ok){const S=Q.S;S.done=true;st.crystals++;S.fly=0;S.rune.material.emissiveIntensity=.15;S.glow.intensity=0;say(Q.W.w);sfx.good();addXP(3);
        msg(Q.flip?`<b>Crystal!</b> ${Q.W.w}: the ${Q.W.w[Q.W.v]} is ${Q.W.s}.`:`<b>Crystal!</b> ${Q.W.c.join(' | ')}`,'good');
        if(st.crystals===3){gate1.open=true;setTimeout(()=>{toast('<b>The bridge gate is open.</b> Head north into the forest.');tone(523,.2);tone(784,.3,'sine',.1,.15)},700)}
        if(st.crystals===6){gate2.open=true;setTimeout(()=>{toast('<b>The cliff gate is open.</b> The lighthouse is waiting.');tone(523,.2);tone(784,.3,'sine',.1,.15)},700)}
        if(st.crystals===8)setTimeout(win,1200)}
      else{sfx.bad();msg(fast?'<b>That\'s a guess.</b> Read the word first, then pick.':`<b>Not quite.</b> It's ${Q.flip?`a ${Q.W.s} ${Q.W.w[Q.W.v]}`:Q.W.c.join(' | ')}. Try this stone again.`,'bad')}
      hud()}
    function win(){if(st.won)return;st.won=true;beam.intensity=60;lampGlass.material.emissive.set('#ffd86b');lampGlass.material.emissiveIntensity=2.2;sfx.good();tone(523,.3);tone(659,.3,'sine',.1,.2);tone(784,.5,'sine',.1,.4);
      const secs=Math.round((performance.now()-st.start)/1000);const b=store.get('best_island',0);const nb=!b||secs<b;if(nb)store.set('best_island',secs);try{checkBadges()}catch(e){}hud();
      setTimeout(()=>{st.over=true;$('#ciov').hidden=false;$('#ciov').innerHTML=`<div class="ovcard"><span class="eyebrow">Lighthouse lit</span><h2>You did it!</h2><p>8 crystals in ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')} · ${nb?'New best time.':'Best: '+Math.floor(b/60)+':'+String(b%60).padStart(2,'0')}</p><p class="sub">Every crystal was a word you read without guessing.</p><div class="row center" style="margin-top:18px"><button class="btn pri lg" id="ciag">Play again</button><a class="btn lg" href="#arcade">Games</a></div></div>`;$('#ciag').onclick=chunkIsland},2600)}

    // input
    const onKey=e=>{if(window.WB_OPEN)return;const k=e.key.toLowerCase();if(st.q&&/^[1-3]$/.test(k)){const i=+k-1;if(i<st.q.opts.length){e.preventDefault();answer(i)}return}
      if(['e','enter',' '].includes(k)){if(st.near&&!st.q){e.preventDefault();interact()}return}
      if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','q'].includes(k)){st.keys[k]=e.type==='keydown';if(k.startsWith('arrow'))e.preventDefault()}};
    addEventListener('keydown',onKey);addEventListener('keyup',onKey);
    let drag=null;cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:st.camYaw,p:st.camPitch};cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{if(!drag)return;st.camYaw=drag.yaw-(e.clientX-drag.x)*.006;st.camPitch=Math.max(.12,Math.min(.95,drag.p+(e.clientY-drag.y)*.004))});
    cv.addEventListener('pointerup',()=>drag=null);
    const stick=$('#ciStick'),knob=stick.querySelector('i');let sid=null,sc={x:0,y:0};
    stick.addEventListener('pointerdown',e=>{sid=e.pointerId;const r=stick.getBoundingClientRect();sc={x:r.left+r.width/2,y:r.top+r.height/2};stick.setPointerCapture(sid);e.preventDefault()});
    stick.addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;let dx=e.clientX-sc.x,dy=e.clientY-sc.y;const m=Math.hypot(dx,dy),R=40;if(m>R){dx*=R/m;dy*=R/m}st.joy={x:dx/R,y:dy/R};knob.style.transform=`translate(${dx}px,${dy}px)`});
    const endStick=()=>{sid=null;st.joy={x:0,y:0};knob.style.transform=''};stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
    $('#ciAct').onclick=interact;

    // collision
    function blocked(x,z){if(!inside(x,z,1.5))return true;for(const c of colliders){if(c.r!=null){if(Math.hypot(x-c.x,z-c.z)<c.r+.45)return true}else if(x>c.x1-.45&&x<c.x2+.45&&z>c.z1-.45&&z<c.z2+.45){if(c.tag==='gate'&&((c===gate1.col&&gate1.open)||(c===gate2.col&&gate2.open)))continue;return true}}return false}

    let raf=0,prev=performance.now();
    function frame(now){raf=requestAnimationFrame(frame);if(!cv.isConnected){stop();return}const dt=window.WB_OPEN?0:Math.min(.05,(now-prev)/1000);prev=now;step(dt)}
    function step(dt){st.t+=dt;const K=st.keys;
      // movement relative to the camera
      let ix=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0)+st.joy.x,iz=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0)+st.joy.y;if(st.q||!st.on||st.over){ix=0;iz=0}
      const m=Math.min(1,Math.hypot(ix,iz));const sp=(K.shift?10:6.5)*m;let mx=0,mz=0;
      if(m>.05){const a=Math.atan2(ix,iz)+st.camYaw;mx=Math.sin(a);mz=Math.cos(a);st.yaw=Math.atan2(mx,mz)}
      st.vx+=(mx*sp-st.vx)*Math.min(1,dt*10);st.vz+=(mz*sp-st.vz)*Math.min(1,dt*10);
      const nx=st.x+st.vx*dt,nz=st.z+st.vz*dt;if(!blocked(nx,st.z))st.x=nx;if(!blocked(st.x,nz))st.z=nz;
      const moving=Math.hypot(st.vx,st.vz);st.walk+=moving*dt*2.2;const sw=Math.sin(st.walk)*Math.min(1,moving/4);
      const onBridge=Math.abs(st.z+40)<4&&Math.abs(st.x)<2;const onPlat=Math.hypot(st.x,st.z+108)<9;const y=onBridge?Math.sin(Math.max(0,Math.min(1,(-36.4-st.z)/7.2))*Math.PI)*.35+.25:onPlat?1.25:0;
      P.position.set(st.x,y+Math.abs(sw)*.06,st.z);let dy=st.yaw-P.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));P.rotation.y+=dy*Math.min(1,dt*10);
      legs[0].rotation.x=sw*.7;legs[1].rotation.x=-sw*.7;arms[0].rotation.x=-sw*.6;arms[1].rotation.x=sw*.6;
      // camera follows, easing behind the player when walking
      if(!drag&&moving>1){let d=(st.yaw+Math.PI)-st.camYaw;d=Math.atan2(Math.sin(d),Math.cos(d));st.camYaw+=d*Math.min(1,dt*1.2)}
      const dist=9,ch=Math.sin(st.camPitch)*dist+1.5,cd=Math.cos(st.camPitch)*dist;v3.set(st.x,y+1.8,st.z);v4.set(Math.sin(st.camYaw)*cd,ch-.3,Math.cos(st.camYaw)*cd);const full=v4.length();v4.normalize();ray.set(v3,v4);ray.far=full;
      const near=OCC.filter(o=>{o.getWorldPosition(TMPV);return Math.abs(TMPV.x-st.x)<16&&Math.abs(TMPV.z-st.z)<16});const hits=new Set(ray.intersectObjects(near,false).map(h=>h.object.userData.grp||h.object));
      OCC.forEach(o=>{const tgt=hits.has(o.userData.grp||o)?.15:1;if(o.userData.op===tgt&&tgt===1)return;o.userData.op+=(tgt-o.userData.op)*Math.min(1,dt*10);if(Math.abs(o.userData.op-tgt)<.01)o.userData.op=tgt;const m=o.material;m.opacity=o.userData.op;const tr=o.userData.op<.99;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true}m.depthWrite=o.userData.op>.6});
      cam.position.copy(v3).addScaledVector(v4,full);cam.lookAt(st.x,y+1.6,st.z);
      sun.position.set(st.x-25,45,st.z+18);sun.target.position.set(st.x,0,st.z);
      // stones, crystals, gates, water
      st.near=null;let best=1e9,target=null;
      stones.forEach(S=>{if(S.done){if(S.fly!=null&&S.fly<1){S.fly+=dt*1.4;const k=S.fly;S.cry.position.set((st.x-S.x)*k,3.6+Math.sin(k*Math.PI)*2-(k*1.5),(st.z-S.z)*k);S.cry.scale.setScalar(1-k*.8);if(S.fly>=1)S.cry.visible=false}return}
        S.cry.rotation.y+=dt*1.6;S.cry.position.y=3.6+Math.sin(st.t*2+S.i)*.18;S.rune.material.emissiveIntensity=1.1+Math.sin(st.t*3+S.i)*.4;
        const d=Math.hypot(st.x-S.x,st.z-S.z);const reach=S.area===0||(S.area===1&&gate1.open)||(S.area===2&&gate2.open);if(d<2.8&&reach)st.near=S;if(reach&&d<best){best=d;target=S}});
      $('#ciPrompt').hidden=!(st.near&&!st.q&&st.on&&!st.over);$('#ciAct').classList.toggle('on',!!(st.near&&!st.q));
      const comp=$('#ciComp');const tgt=target||(st.crystals>=8?{x:0,z:-110}:null);if(comp&&tgt){const a=Math.atan2(tgt.x-st.x,tgt.z-st.z)-st.camYaw+Math.PI;comp.querySelector('i').style.transform=`rotate(${-a}rad)`;comp.style.opacity=st.on&&!st.over?1:0}
      [gate1,gate2].forEach(G=>{if(G.open&&G.t<1){G.t=Math.min(1,G.t+dt*.6);G.doors.forEach(({pivot,s})=>pivot.rotation.y=s*G.t*1.9)}});
      const tt=st.t;for(let i=0;i<wpos.count;i++){const x=wbase[i*3],y0=wbase[i*3+1];wpos.setZ(i,Math.sin(x*.12+tt*1.3)*.12+Math.cos(y0*.15+tt)*.1)}wpos.needsUpdate=true;
      if(st.won)beam.intensity=50+Math.sin(st.t*4)*15;
      if(Math.floor(st.t*4)!==Math.floor((st.t-dt)*4))hud();
      renderer.render(scene,cam)}
    if(!DEMO)raf=requestAnimationFrame(frame);
    function stop(){cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',onKey);removeEventListener('keyup',onKey);try{renderer.dispose();renderer.forceContextLoss()}catch(e){}}
    stopFn=stop;hud();
    if(/gtdebug|demo/.test(location.search))window.__CI={st,step,answer,interact,stones,cam,renderer,cv,gate1,gate2,teleport:(x,z)=>{st.x=x;st.z=z}};
    $('#ciov').innerHTML=`<div class="ovcard guide"><span class="g-skill">Explore · chunking and vowels</span><h2>Chunk Island</h2><ol class="g-steps"><li><span>1</span>Walk with WASD or the arrows. Drag to look around.</li><li><span>2</span>Find a glowing word stone and press E to read it</li><li><span>3</span>Each right answer is a crystal. 8 crystals light the lighthouse.</li></ol><p class="g-tip">The arrow at the top points to the next stone. Crystals open the bridge and the cliff gate.</p><div class="row center g-act"><button class="btn pri lg" id="cigo">Explore</button></div></div>`;
    $('#cigo').onclick=()=>{ac();$('#ciov').hidden=true;st.on=true;st.start=performance.now();msg('Find the glowing word stones. The arrow shows the way.','ready')};
  }
}
