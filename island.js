// CHUNK ISLAND (v2): a bigger 3D island to explore. Talk to the villagers and read their words (chunk it or flip
// it) to earn stars. Dodge the traffic on the road, rebuild the broken bridge plank by plank with Bo the builder,
// help the forest folk, and light the lighthouse. Every star is a word read, so it is not on the one-minute clock.
function chunkIsland(){
  stopGames();
  view.innerHTML=`<div class="enter"><div class="gamehead"><a class="back" href="#arcade">‹ Games</a><h2>Chunk Island</h2><span class="count">WASD or arrows · Shift to run · drag to look · E to talk</span></div>
  <div class="arena ci-arena" id="arena">
    <div class="ci-hud"><div class="ci-cry" id="ciCry"></div><div class="ci-obj"><b id="ciArea">The Village</b><span id="ciGoal"></span></div></div>
    <div class="ci-compass" id="ciComp" aria-hidden="true"><i></i></div>
    <div class="ci-prompt" id="ciPrompt" hidden></div>
    <div class="fr-q" id="ciQ" hidden></div>
    <div class="shotmsg" id="shotmsg"></div>
    <div class="ci-flash" id="ciFlash"></div>
    <div class="ci-stick" id="ciStick" aria-hidden="true"><i></i></div><button class="ci-act" id="ciAct" aria-label="Talk">Talk</button>
    <div class="overlay" id="ciov"><div class="ovcard"><span class="eyebrow">Explore · 3D</span><h2>Chunk Island</h2><p>Loading the island…</p>
      <div class="row center" style="margin-top:20px"><button class="btn pri lg" id="cigo" disabled>Loading…</button></div></div></div>
  </div></div>`;
  let alive=true,stopFn=()=>{alive=false};ACTIVE_GAME={stop:()=>stopFn()};
  loadThree().then(T=>{if(!alive||!$('#arena'))return;build(T)}).catch(()=>{const b=$('#cigo');if(b)b.textContent='3D could not load'});

  function build(T){
    const arena=$('#arena');const DEMO=/[?&]demo/.test(location.search);
    let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:DEMO})}catch(e){$('#cigo').textContent='3D not supported here';return}
    const cv=renderer.domElement;cv.className='arena-canvas';arena.prepend(cv);
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene();const cam=new T.PerspectiveCamera(55,1,.1,900);
    const fit=()=>{const w=arena.clientWidth,h=arena.clientHeight;renderer.setSize(w,h,false);cv.style.width=w+'px';cv.style.height=h+'px';cam.aspect=w/h;cam.fov=w<h?70:55;cam.updateProjectionMatrix()};
    const ro=new ResizeObserver(fit);ro.observe(arena);fit();
    const FOG=new T.Color('#d8e9f6'),SKYTOP=new T.Color('#4f9ee8');
    const sky=new T.Mesh(new T.SphereGeometry(600,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:SKYTOP},bot:{value:FOG}},
      vertexShader:'varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
      fragmentShader:'uniform vec3 top;uniform vec3 bot;varying vec3 vP;void main(){float h=clamp(normalize(vP).y*1.5+.08,0.,1.);gl_FragColor=vec4(mix(bot,top,h),1.);}'}));scene.add(sky);
    scene.fog=new T.Fog(FOG,140,480);
    scene.add(new T.HemisphereLight('#eef6ff','#8a9a6a',1.0));
    const SUN=new T.Vector3(-.45,.8,.4).normalize();
    const sun=new T.DirectionalLight('#fff0d4',2.7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:140});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);

    // ---------- textures (shared images, cloned per repeat) ----------
    const TL=new T.TextureLoader();const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());const BASE={};
    const load=(url,list)=>TL.load(url,()=>list.forEach(t=>t.needsUpdate=true));
    const tex=(name,rx,ry)=>{if(!BASE[name]){const lm=[],ln=[];BASE[name]={lm,ln,map:load(`img/tex/${name}.jpg`,lm),nor:load(`img/tex/${name}_n.jpg`,ln)}}const B=BASE[name];
      const map=B.map.clone(),nor=B.nor.clone();B.lm.push(map);B.ln.push(nor);if(B.map.image&&B.map.image.complete)map.needsUpdate=true;if(B.nor.image&&B.nor.image.complete)nor.needsUpdate=true;
      [map,nor].forEach(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=aniso});map.colorSpace=T.SRGBColorSpace;return{map,normalMap:nor}};
    const mat=(name,rx,ry,o={})=>new T.MeshStandardMaterial({...tex(name,rx,ry),roughness:.9,...o});
    const flat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.7,...o});
    const rand=(()=>{let s=11;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();

    // ---------- island shape ----------
    const CZ=-40,RX=70,RZ=108;const inside=(x,z,m=0)=>(x/(RX-m))**2+((z-CZ)/(RZ-m))**2<1;
    const eShape=(rx,rz,seg=128)=>{const s=new T.Shape();for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;const x=Math.cos(a)*rx,y=Math.sin(a)*rz;i?s.lineTo(x,y):s.moveTo(x,y)}return s};
    const gG=new T.ShapeGeometry(eShape(RX,RZ),128);gG.rotateX(-Math.PI/2);const gu=gG.attributes.uv;for(let i=0;i<gu.count;i++)gu.setXY(i,gu.getX(i)/4,gu.getY(i)/4);
    const grass=new T.Mesh(gG,new T.MeshStandardMaterial({...tex('grass',1,1),roughness:1}));grass.position.set(0,.36,CZ);grass.receiveShadow=true;scene.add(grass);
    // beach: a sloping ring that runs under the water
    {const A=160,R=10,pos=[],uv=[],idx=[];for(let i=0;i<=A;i++){const a=i/A*Math.PI*2;for(let j=0;j<=R;j++){const t=j/R;const k=.985+t*.33;const x=Math.cos(a)*RX*k,z=Math.sin(a)*RZ*k+CZ;const y=.34-Math.pow(t,1.4)*2.6;pos.push(x,y,z);uv.push(x/5,z/5)}}
      for(let i=0;i<A;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+R+1;idx.push(a,a+1,b,b,a+1,b+1)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
      const m=new T.Mesh(g,mat('sand',1,1,{roughness:1,side:T.DoubleSide}));m.receiveShadow=true;scene.add(m)}

    // ---------- realistic water (shader) ----------
    const waterU={uT:{value:0},uSun:{value:SUN},uCam:{value:new T.Vector3()},uDeep:{value:new T.Color('#0b4f86')},uShal:{value:new T.Color('#36c2c9')},uSky:{value:new T.Color('#9fd0f2')},uFog:{value:FOG},uFogN:{value:140},uFogF:{value:480},uEll:{value:new T.Vector4(0,CZ,RX,RZ)},uRiver:{value:0},uAmp:{value:1}};
    const WV=`uniform float uT;uniform float uAmp;varying vec3 vW;
      float H(vec2 p,float t){return sin(p.x*.08+t*.9)*.18+sin(p.y*.11+t*1.1)*.14+sin((p.x+p.y)*.17+t*1.7)*.07;}
      void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;p.y+=H(p.xz,uT)*uAmp;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
    const WF=`uniform float uT;uniform vec3 uSun,uCam,uDeep,uShal,uSky,uFog;uniform float uFogN,uFogF,uRiver;uniform vec4 uEll;varying vec3 vW;
      vec2 hash(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(dot(hash(i),f),dot(hash(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(hash(i+vec2(0,1)),f-vec2(0,1)),dot(hash(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
      float hgt(vec2 p){float t=uT;vec2 flow=uRiver>.5?vec2(t*.8,0.):vec2(t*.25,t*.18);return noise(p*.35+flow)*.5+noise(p*.9-flow*1.3)*.25+noise(p*2.3+flow*2.)*.12;}
      void main(){vec2 p=vW.xz;float e=.15;float h=hgt(p);vec3 n=normalize(vec3(-(hgt(p+vec2(e,0))-h)/e*1.4,1.,-(hgt(p+vec2(0,e))-h)/e*1.4));
        vec3 v=normalize(uCam-vW);float fres=pow(1.-max(dot(n,v),0.),4.);
        float el=pow((p.x-uEll.x)/uEll.z,2.)+pow((p.y-uEll.y)/uEll.w,2.);float shallow=uRiver>.5?.75:smoothstep(1.55,1.0,el);
        vec3 base=mix(uDeep,uShal,shallow);vec3 col=mix(base,uSky,fres*.75);
        vec3 r=reflect(-uSun,n);float spec=pow(max(dot(r,v),0.),160.)*1.6+pow(max(dot(r,v),0.),20.)*.12;col+=vec3(1.,.95,.82)*spec;
        float foamBand=uRiver>.5?0.:smoothstep(1.12,1.0,el)*smoothstep(.9,1.0,el);float fn=noise(p*1.2+uT*.6)*.5+.5;col=mix(col,vec3(1.),clamp(foamBand*(.55+fn*.6),0.,.85));
        float d=length(uCam-vW);float f=smoothstep(uFogN,uFogF,d);col=mix(col,uFog,f);
        gl_FragColor=vec4(col,mix(.86,.97,1.-shallow*.5));}`;
    const waterMat=new T.ShaderMaterial({uniforms:waterU,vertexShader:WV,fragmentShader:WF,transparent:true});
    const ocean=new T.Mesh(new T.PlaneGeometry(1000,1000,160,160),waterMat);ocean.rotation.x=-Math.PI/2;ocean.position.y=-.45;scene.add(ocean);

    const colliders=[];const addBox=(x,z,w,d,tag)=>{const c={x1:x-w/2,z1:z-d/2,x2:x+w/2,z2:z+d/2,tag};colliders.push(c);return c};const addCirc=(x,z,r)=>colliders.push({x,z,r});
    const OCC=[];const occ=(m,g)=>{m.material=m.material.clone();m.userData.op=1;m.userData.grp=g;OCC.push(m)};

    // ---------- paths: smooth ribbons along curves ----------
    function ribbon(points,w,texName,y,tile=2.6,border=0){const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');const N=Math.max(24,Math.floor(curve.getLength()/1.2));
      const pos=[],uv=[],idx=[];let L=0,prev=null;for(let i=0;i<=N;i++){const t=i/N,p=curve.getPointAt(t),tg=curve.getTangentAt(t);const nx=-tg.z,nz=tg.x;if(prev)L+=p.distanceTo(prev);prev=p;
        pos.push(p.x+nx*w/2,y,p.z+nz*w/2,p.x-nx*w/2,y,p.z-nz*w/2);uv.push(0,L/tile,w/tile,L/tile)}
      for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
      const m=new T.Mesh(g,mat(texName,1,1,{roughness:.85,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1-border}));m.receiveShadow=true;scene.add(m);return curve}
    const MAINPATH=[[0,60],[0,46],[2,34],[0,30]];ribbon(MAINPATH,3.4,'path',.4);
    ribbon([[0,10],[0,6],[0,-12],[0,-24],[0,-33]],3.4,'path',.4);
    const FOREST=[[0,-43],[-4,-56],[6,-70],[-3,-84],[2,-98],[0,-107]];ribbon(FOREST,3.8,'dirt',.39);
    ribbon([[0,-109],[0,-112.5]],3.4,'path',.4);
    {const m=new T.Mesh(new T.CircleGeometry(11,64),mat('path',4.2,4.2,{roughness:.85,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.set(0,.41,20);m.receiveShadow=true;scene.add(m)}

    // ---------- road with traffic (crossing challenge) ----------
    const ROADZ=0,ROADW=11;{const r=new T.Mesh(new T.PlaneGeometry(RX*2.2,ROADW),mat('asphalt',RX*2.2/5,ROADW/5,{roughness:.8}));r.rotation.x=-Math.PI/2;r.position.set(0,.43,ROADZ);r.receiveShadow=true;scene.add(r);
      const lineM=flat('#f5f5f0',{emissive:'#555'});for(let x=-RX;x<RX;x+=6){[-ROADW/6,ROADW/6].forEach(z=>{const d=new T.Mesh(new T.BoxGeometry(3,.03,.18),lineM);d.position.set(x,.45,ROADZ+z);scene.add(d)})}
      [-1,1].forEach(s=>{const c=new T.Mesh(new T.BoxGeometry(RX*2.2,.22,.5),flat('#d9d6cf'));c.position.set(0,.47,ROADZ+s*(ROADW/2+.25));c.receiveShadow=true;scene.add(c)});
      for(let i=0;i<7;i++){const z=new T.Mesh(new T.BoxGeometry(.6,.03,ROADW-1),flat('#ffffff',{emissive:'#444'}));z.position.set(-3+i,.45,ROADZ);scene.add(z)}}
    const LANES=[{z:ROADZ+3.7,dir:1,speed:9},{z:ROADZ,dir:-1,speed:12},{z:ROADZ-3.7,dir:1,speed:15}];
    function carMesh(col){const g=new T.Group();const bm=flat(col,{roughness:.3,metalness:.25});const b=new T.Mesh(new T.BoxGeometry(4,.8,1.9),bm);b.position.y=.85;b.castShadow=true;g.add(b);
      const cab=new T.Mesh(new T.BoxGeometry(2.1,.7,1.7),flat('#1d2430',{roughness:.1,metalness:.5}));cab.position.set(-.2,1.55,0);g.add(cab);const rf=new T.Mesh(new T.BoxGeometry(2,.1,1.72),bm);rf.position.set(-.2,1.92,0);g.add(rf);
      [[-1.3,.95],[1.3,.95],[-1.3,-.95],[1.3,-.95]].forEach(([x,z])=>{const w=new T.Mesh(new T.CylinderGeometry(.42,.42,.3,16),flat('#1b1c20'));w.rotation.x=Math.PI/2;w.position.set(x,.45,z);g.add(w)});
      const hl=flat('#fff6d0',{emissive:'#fff1b0',emissiveIntensity:1});[-.55,.55].forEach(z=>{const l=new T.Mesh(new T.BoxGeometry(.06,.18,.4),hl);l.position.set(2.02,.95,z);g.add(l)});return g}
    const CARCOL=['#ff453a','#0a84ff','#ffd60a','#30d158','#ff9f0a','#bf5af2','#f2f2f7'];const cars=[];
    LANES.forEach((L,li)=>{for(let k=0;k<3;k++){const m=carMesh(CARCOL[(li*3+k)%CARCOL.length]);m.rotation.y=L.dir>0?0:Math.PI;const x=-RX+k*(RX*2/3)+li*9;m.position.set(x,0,L.z);scene.add(m);cars.push({m,L,x})}});

    // ---------- river with a broken bridge (build challenge) ----------
    const RIVERZ=-38;{const rv=new T.Mesh(new T.PlaneGeometry(RX*2.3,9,120,8),new T.ShaderMaterial({uniforms:{...waterU,uRiver:{value:1},uAmp:{value:.15}},vertexShader:WV,fragmentShader:WF,transparent:true}));rv.rotation.x=-Math.PI/2;rv.position.set(0,.46,RIVERZ);rv.renderOrder=1;scene.add(rv);
      const bed=new T.Mesh(new T.PlaneGeometry(RX*2.3,8.6),flat('#1f5e7a',{roughness:1}));bed.rotation.x=-Math.PI/2;bed.position.set(0,.37,RIVERZ);scene.add(bed);
      const bankM=mat('cliff',RX*2/6,.3);[-1,1].forEach(s=>{const b=new T.Mesh(new T.BoxGeometry(RX*2.3,1,1),bankM);b.position.set(0,.05,RIVERZ+s*4.7);b.receiveShadow=true;scene.add(b)})}
    addBox(-RX/2-2,RIVERZ,RX-1,9,'river');addBox(RX/2+2,RIVERZ,RX-1,9,'river');const riverGap=addBox(0,RIVERZ,5,9,'bridge');
    const plankM=mat('wood',1,.35);const PLANKS=[];
    [-1,1].forEach(s=>{[RIVERZ+4.6,RIVERZ-4.6].forEach(z=>{const p=new T.Mesh(new T.CylinderGeometry(.25,.3,2.4,10),mat('wood',1,1));p.position.set(s*2.1,.7,z);p.castShadow=true;scene.add(p)})});
    for(let i=0;i<9;i++){const p=new T.Mesh(new T.BoxGeometry(4.2,.22,.95),plankM);p.position.set(0,.75+Math.sin(i/8*Math.PI)*.45,RIVERZ+4-i*1);p.castShadow=p.receiveShadow=true;p.visible=false;p.userData.ty=p.position.y;scene.add(p);PLANKS.push(p)}
    const rails=[-1,1].map(s=>{const r=new T.Mesh(new T.BoxGeometry(.14,.14,9.4),mat('wood',.3,3));r.position.set(s*2.1,1.8,RIVERZ);r.visible=false;scene.add(r);return r});
    for(let i=0;i<5;i++){const p=new T.Mesh(new T.BoxGeometry(3.6,.22,.5),plankM);p.position.set(6.5,.55+i*.24,RIVERZ+7+(i%2)*.1);p.rotation.y=.1*(i%3);p.castShadow=true;scene.add(p)}addBox(6.5,RIVERZ+7,4,1.4);

    // ---------- houses: plinth, plaster, timber frame, gable roof, shutters, flower boxes ----------
    const plasterM=mat('plaster',1.5,1),stoneM=mat('stone',3,.5),roofM=mat('roof',2.2,2,{roughness:.8}),timberM=flat('#5b3b26',{roughness:.8}),doorM=mat('wood',1,1.5,{color:'#8a5a3c'});
    const glassM=flat('#9fd0f0',{roughness:.05,metalness:.3,emissive:'#2b3d50',emissiveIntensity:.3});const frameM=flat('#f4efe6');
    const SHUT=['#3c7a6b','#3a5f9c','#a8473b','#7a5c9c'];const FLOW=['#ff6b6b','#ffd166','#f78fb3','#c77dff'];
    function house(x,z,face,w,d,h,variant){const g=new T.Group();const pl=new T.Mesh(new T.BoxGeometry(w+.3,.7,d+.3),stoneM);pl.position.y=.7;pl.castShadow=pl.receiveShadow=true;g.add(pl);
      const wall=new T.Mesh(new T.BoxGeometry(w,h,d),plasterM);wall.position.y=1.05+h/2;wall.castShadow=wall.receiveShadow=true;g.add(wall);
      const top=1.05+h;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const p=new T.Mesh(new T.BoxGeometry(.22,h,.22),timberM);p.position.set(a*(w/2+.01),1.05+h/2,b*(d/2+.01));g.add(p)});
      [d/2+.06,-d/2-.06].forEach(zz=>{const bm=new T.Mesh(new T.BoxGeometry(w+.1,.2,.12),timberM);bm.position.set(0,top-.1,zz);g.add(bm);const bm2=bm.clone();bm2.position.y=1.15;g.add(bm2)});
      const rh=h*.62,half=w/2+.55,slope=Math.atan2(rh,half),len=Math.hypot(half,rh);
      [-1,1].forEach(s=>{const slab=new T.Mesh(new T.BoxGeometry(len+.2,.22,d+1.1),roofM);slab.position.set(s*half/2,top+rh/2,0);slab.rotation.z=-s*slope;slab.castShadow=true;g.add(slab)});
      const gab=new T.Shape();gab.moveTo(-w/2,0);gab.lineTo(w/2,0);gab.lineTo(0,rh*.98);gab.closePath();const gg=new T.ShapeGeometry(gab);[d/2,-d/2].forEach((zz,i)=>{const m=new T.Mesh(gg,plasterM);m.position.set(0,top,zz);if(i)m.rotation.y=Math.PI;g.add(m)});
      const ridge=new T.Mesh(new T.BoxGeometry(.3,.3,d+1.2),flat('#8f3d2a'));ridge.position.y=top+rh+.05;g.add(ridge);
      const ch=new T.Mesh(new T.BoxGeometry(.8,2,.8),stoneM);ch.position.set(w*.22,top+rh*.7,-d*.18);ch.castShadow=true;g.add(ch);
      const fz=d/2;const df=new T.Mesh(new T.BoxGeometry(1.5,2.5,.12),timberM);df.position.set(0,1.05+1.25,fz+.05);g.add(df);const dr=new T.Mesh(new T.BoxGeometry(1.2,2.25,.14),doorM);dr.position.set(0,1.05+1.12,fz+.08);g.add(dr);
      const kn=new T.Mesh(new T.SphereGeometry(.07,10,8),flat('#d4a94e',{metalness:.8,roughness:.3}));kn.position.set(.4,2.2,fz+.18);g.add(kn);
      const step=new T.Mesh(new T.BoxGeometry(1.8,.25,.8),stoneM);step.position.set(0,.5,fz+.5);g.add(step);
      [-1,1].forEach(s=>{const wx=s*w*.3,wy=1.05+h*.55;const fr=new T.Mesh(new T.BoxGeometry(1.1,1.1,.1),frameM);fr.position.set(wx,wy,fz+.05);g.add(fr);const gl=new T.Mesh(new T.BoxGeometry(.9,.9,.12),glassM);gl.position.set(wx,wy,fz+.07);g.add(gl);
        const c1=new T.Mesh(new T.BoxGeometry(.06,.9,.14),frameM);c1.position.set(wx,wy,fz+.08);g.add(c1);const c2=new T.Mesh(new T.BoxGeometry(.9,.06,.14),frameM);c2.position.set(wx,wy,fz+.08);g.add(c2);
        [-1,1].forEach(k=>{const sh=new T.Mesh(new T.BoxGeometry(.5,1.1,.08),flat(SHUT[variant%4]));sh.position.set(wx+k*.82,wy,fz+.06);g.add(sh)});
        const box=new T.Mesh(new T.BoxGeometry(1.2,.3,.35),timberM);box.position.set(wx,wy-.72,fz+.22);g.add(box);for(let f=0;f<5;f++){const fl=new T.Mesh(new T.SphereGeometry(.12,8,6),flat(FLOW[(f+variant)%4]));fl.position.set(wx-.45+f*.22,wy-.5,fz+.24);g.add(fl)}});
      g.position.set(x,0,z);g.rotation.y=face;scene.add(g);g.traverse(m=>{if(m.isMesh)occ(m,g)});
      const c=Math.abs(Math.cos(face)),s=Math.abs(Math.sin(face));addBox(x,z,w*c+d*s+.6,w*s+d*c+.6)}
    [[-15,20],[-13,8],[13,8],[15,20],[-10,32],[10,32]].forEach(([x,z],i)=>{const face=Math.atan2(0-x,20-z);house(x,z,face,6+(i%2),5.2,3.4+(i%3)*.4,i)});
    {const g=new T.Group();const ring=new T.Mesh(new T.CylinderGeometry(1.4,1.5,1.1,28,1,true),mat('stone',3.5,.6));ring.position.y=.95;ring.castShadow=true;g.add(ring);
      const lip=new T.Mesh(new T.TorusGeometry(1.43,.16,8,36),mat('stone',4,.3));lip.rotation.x=Math.PI/2;lip.position.y=1.5;g.add(lip);
      const wv=new T.Mesh(new T.CircleGeometry(1.3,28),flat('#245f86',{roughness:.05}));wv.rotation.x=-Math.PI/2;wv.position.y=.8;g.add(wv);
      [-1,1].forEach(s=>{const p=new T.Mesh(new T.BoxGeometry(.2,2.4,.2),timberM);p.position.set(s*1.3,2.2,0);p.castShadow=true;g.add(p)});
      const rf=new T.Mesh(new T.ConeGeometry(2.1,1.1,4),roofM);rf.position.y=3.9;rf.rotation.y=Math.PI/4;rf.castShadow=true;g.add(rf);
      const bk=new T.Mesh(new T.CylinderGeometry(.25,.2,.35,12),mat('wood',1,.3));bk.position.y=2.4;g.add(bk);g.position.set(0,0,20);scene.add(g);addCirc(0,20,1.8)}
    function stall(x,z,rot){const g=new T.Group();const top=new T.Mesh(new T.BoxGeometry(3.2,.15,1.6),mat('wood',1,.5));top.position.y=1.1;g.add(top);
      [[-1.5,-.7],[1.5,-.7],[-1.5,.7],[1.5,.7]].forEach(([a,b])=>{const p=new T.Mesh(new T.BoxGeometry(.12,2.6,.12),timberM);p.position.set(a,1.3,b);g.add(p)});
      const c=document.createElement('canvas');c.width=128;c.height=16;const x2=c.getContext('2d');for(let i=0;i<8;i++){x2.fillStyle=i%2?'#ffffff':'#e8493c';x2.fillRect(i*16,0,16,16)}const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
      const aw=new T.Mesh(new T.BoxGeometry(3.5,.08,2),new T.MeshStandardMaterial({map:tx,roughness:.8}));aw.position.y=2.65;aw.rotation.x=.18;aw.castShadow=true;g.add(aw);
      ['#ffcf56','#ff7a59','#7bd389','#f6a6b2'].forEach((col,i)=>{for(let k=0;k<3;k++){const f=new T.Mesh(new T.SphereGeometry(.16,10,8),flat(col));f.position.set(-1.2+i*.8+(k-1)*.18,1.3,(k-1)*.2);g.add(f)}});
      g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);addBox(x,z,3.4,2)}
    stall(-6,27,Math.atan2(6,-7));stall(6,12,Math.atan2(-6,8));
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;const x=Math.cos(a)*12.5,z=20+Math.sin(a)*12.5;if(Math.abs(x)<2.5)continue;const g=new T.Group();const p=new T.Mesh(new T.CylinderGeometry(.08,.12,3.6,8),flat('#2b2b2e',{metalness:.6,roughness:.4}));p.position.y=1.8;g.add(p);
      const l=new T.Mesh(new T.BoxGeometry(.4,.5,.4),flat('#fff4cf',{emissive:'#ffe8a3',emissiveIntensity:.6}));l.position.y=3.8;g.add(l);const cap=new T.Mesh(new T.ConeGeometry(.35,.3,4),flat('#2b2b2e'));cap.position.y=4.2;cap.rotation.y=Math.PI/4;g.add(cap);g.position.set(x,0,z);scene.add(g);addCirc(x,z,.3)}

    // ---------- nature ----------
    const barkM=mat('bark',1,2);const leafC=['#5c9a48','#6aa84f','#4f8c45','#7bb35a','#8fbf5f'];const pineM=flat('#3c7548',{roughness:.9,flatShading:true});
    function tree(x,z,sc,pine){const g=new T.Group();const tr=new T.Mesh(new T.CylinderGeometry(.2*sc,.4*sc,3*sc,10),barkM);tr.position.y=1.5*sc+.36;tr.castShadow=true;g.add(tr);
      if(pine)for(let k=0;k<4;k++){const c=new T.Mesh(new T.ConeGeometry((2-k*.42)*sc,2.1*sc,9),pineM);c.position.y=(2.7+k*1.05)*sc+.36;c.castShadow=true;g.add(c);occ(c,g)}
      else for(let k=0;k<6;k++){const b=new T.Mesh(new T.IcosahedronGeometry((.9+rand()*.6)*sc,1),flat(leafC[Math.floor(rand()*5)],{roughness:.85,flatShading:true}));b.position.set((rand()-.5)*1.8*sc,(3.3+rand()*1.3)*sc+.36,(rand()-.5)*1.8*sc);b.castShadow=true;g.add(b);occ(b,g)}
      g.position.set(x,0,z);g.rotation.y=rand()*6;scene.add(g);addCirc(x,z,.5*sc)}
    const near=(x,z,pts,d)=>pts.some(([px,pz])=>Math.hypot(px-x,pz-z)<d);const ALLPATH=[...MAINPATH,[0,10],[0,6],[0,-12],[0,-24],...FOREST,[0,-112]];
    const clearOf=(x,z,pad)=>!near(x,z,ALLPATH,pad)&&Math.hypot(x,z-20)>13+pad&&Math.abs(z-ROADZ)>ROADW/2+pad&&Math.abs(z-RIVERZ)>5+pad&&z>-110&&!(Math.abs(x)<6&&z<-100);
    let n=0,guard=0;while(n<150&&guard++<6000){const x=(rand()*2-1)*RX*.95,z=CZ+(rand()*2-1)*RZ*.95;if(!inside(x,z,7)||!clearOf(x,z,4))continue;if(Math.hypot(x,z-20)<22)continue;const forest=z<-44;if(!forest&&rand()<.55)continue;tree(x,z,.8+rand()*.7,forest&&rand()<.55);n++}
    const bushM=['#4f8f47','#5fa257','#6fae5f'].map(c=>flat(c,{flatShading:true,roughness:.9}));for(let i=0;i<110;i++){const x=(rand()*2-1)*RX*.92,z=CZ+(rand()*2-1)*RZ*.92;if(!inside(x,z,5)||!clearOf(x,z,1.5))continue;
      const b=new T.Mesh(new T.IcosahedronGeometry(.7+rand()*.5,1),bushM[i%3]);b.position.set(x,.6,z);b.scale.y=.75;b.castShadow=true;scene.add(b)}
    {const g=new T.SphereGeometry(.09,6,5);const cols=['#ff6b6b','#ffd166','#f7f7f7','#c77dff','#ff9f1c'];const per=cols.map(()=>[]);
      for(let i=0;i<1200;i++){const x=(rand()*2-1)*RX*.95,z=CZ+(rand()*2-1)*RZ*.95;if(!inside(x,z,3)||!clearOf(x,z,.8))continue;per[i%5].push([x,z])}
      const dm=new T.Object3D();per.forEach((pts,k)=>{const im=new T.InstancedMesh(g,flat(cols[k]),pts.length);pts.forEach(([x,z],i)=>{dm.position.set(x,.48,z);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});scene.add(im)})}
    const rockM=mat('cliff',1,1,{flatShading:true});for(let i=0;i<34;i++){const x=(rand()*2-1)*RX*.9,z=CZ+(rand()*2-1)*RZ*.9;if(!inside(x,z,4)||!clearOf(x,z,3))continue;
      const r=new T.Mesh(new T.DodecahedronGeometry(.7+rand()*1.1,0),rockM);r.position.set(x,.45,z);r.rotation.set(rand(),rand(),rand());r.scale.y=.6;r.castShadow=r.receiveShadow=true;scene.add(r);addCirc(x,z,.9)}

    // ---------- forest wall with gate, cliff and lighthouse ----------
    const wallM=mat('stone',10,1);const WALLZ=-108;[-1,1].forEach(s=>{const len=RX;const wl=new T.Mesh(new T.BoxGeometry(len,3.4,1.3),wallM);wl.position.set(s*(len/2+2.6),2,WALLZ);wl.castShadow=wl.receiveShadow=true;scene.add(wl);occ(wl,wl);addBox(s*(len/2+2.6),WALLZ,len,1.5)});
    [-1,1].forEach(s=>{const t=new T.Mesh(new T.CylinderGeometry(1.15,1.25,5,14),wallM);t.position.set(s*2.9,2.8,WALLZ);t.castShadow=true;scene.add(t);occ(t,t);addCirc(s*2.9,WALLZ,1.25);const cap=new T.Mesh(new T.ConeGeometry(1.4,1.4,14),roofM);cap.position.set(s*2.9,6,WALLZ);scene.add(cap);occ(cap,t)});
    const gateDoors=[-1,1].map(s=>{const pv=new T.Group();pv.position.set(s*2.2,0,WALLZ);const d=new T.Mesh(new T.BoxGeometry(2.2,3,.22),plankM);d.position.set(-s*1.1,1.9,0);d.castShadow=true;pv.add(d);[1,2.8].forEach(y=>{const b=new T.Mesh(new T.BoxGeometry(2.2,.2,.3),timberM);b.position.set(-s*1.1,y,0);pv.add(b)});scene.add(pv);return{pv,s}});
    const gateCol=addBox(0,WALLZ,4.4,.8,'gate');let gateT=0,gateOpen=false;
    const plat=new T.Mesh(new T.CylinderGeometry(11,13,2.4,48),mat('cliff',12,.8));plat.position.set(0,1.2,-128);plat.castShadow=plat.receiveShadow=true;scene.add(plat);
    const ramp=new T.Mesh(new T.BoxGeometry(3.4,.3,8.4),mat('path',1.3,3));ramp.position.set(0,1.3,-116.5);ramp.rotation.x=.25;ramp.receiveShadow=true;scene.add(ramp);
    const stripe=document.createElement('canvas');stripe.width=64;stripe.height=256;const sx=stripe.getContext('2d');for(let i=0;i<8;i++){sx.fillStyle=i%2?'#d9443a':'#f7f4ee';sx.fillRect(0,i*32,64,32)}const stT=new T.CanvasTexture(stripe);stT.colorSpace=T.SRGBColorSpace;
    const LHZ=-131;const tower=new T.Mesh(new T.CylinderGeometry(1.7,2.5,13,32),new T.MeshStandardMaterial({map:stT,roughness:.55}));tower.position.set(0,8.9,LHZ);tower.castShadow=true;scene.add(tower);occ(tower,tower);addCirc(0,LHZ,2.6);
    const balc=new T.Mesh(new T.CylinderGeometry(2.6,2.6,.3,32),frameM);balc.position.set(0,15.5,LHZ);scene.add(balc);
    const lampG=new T.Mesh(new T.CylinderGeometry(1.3,1.3,2,24),new T.MeshStandardMaterial({color:'#bfe3ff',roughness:.05,transparent:true,opacity:.5,emissive:'#000'}));lampG.position.set(0,16.7,LHZ);scene.add(lampG);
    const lcap=new T.Mesh(new T.ConeGeometry(1.8,1.8,24),flat('#2f2f33',{metalness:.4,roughness:.4}));lcap.position.set(0,18.6,LHZ);scene.add(lcap);
    const beam=new T.PointLight('#ffe9a8',0,120,1.1);beam.position.set(0,16.7,LHZ);scene.add(beam);
    const beamPivot=new T.Group();beamPivot.position.set(0,16.7,LHZ);scene.add(beamPivot);const beamCone=new T.Mesh(new T.ConeGeometry(4,40,24,1,true),new T.MeshBasicMaterial({color:'#fff2b3',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));beamCone.rotation.z=Math.PI/2;beamCone.position.x=20;beamPivot.add(beamCone);

    // ---------- people ----------
    const SKIN=['#f2c9a0','#d9a47c','#a86f4c','#7a4a32','#f5d6b8'];const HAIR=['#3b2a20','#1c1c1e','#a0522d','#e2c16b','#b9b9be'];
    function person(o){const g=new T.Group();const skin=flat(SKIN[o.skin]),shirt=flat(o.shirt,{roughness:.6}),pantsM=flat(o.pants||'#2f3e5c',{roughness:.8}),hairM=flat(HAIR[o.hair],{roughness:.8});
      const hips=new T.Mesh(new T.CylinderGeometry(.33,.36,.35,14),pantsM);hips.position.y=.95;g.add(hips);
      const torso=new T.Mesh(new T.CylinderGeometry(.36,.32,.85,16),shirt);torso.position.y=1.55;torso.castShadow=true;g.add(torso);
      const sh=new T.Mesh(new T.SphereGeometry(.37,16,10,0,Math.PI*2,0,Math.PI/2),shirt);sh.position.y=1.97;g.add(sh);
      const neck=new T.Mesh(new T.CylinderGeometry(.11,.12,.18,10),skin);neck.position.y=2.12;g.add(neck);
      const head=new T.Mesh(new T.SphereGeometry(.38,24,18),skin);head.position.y=2.52;head.scale.set(1,1.05,.98);head.castShadow=true;g.add(head);
      const eyeW=flat('#ffffff'),eyeP=flat('#1b1b1f');[-.13,.13].forEach(x=>{const w=new T.Mesh(new T.SphereGeometry(.075,12,10),eyeW);w.position.set(x,2.56,.32);w.scale.z=.5;g.add(w);const p=new T.Mesh(new T.SphereGeometry(.045,10,8),eyeP);p.position.set(x,2.56,.36);g.add(p);
        const br=new T.Mesh(new T.BoxGeometry(.13,.025,.03),hairM);br.position.set(x,2.68,.34);br.rotation.z=x>0?-.12:.12;g.add(br)});
      const nose=new T.Mesh(new T.SphereGeometry(.05,8,6),skin);nose.position.set(0,2.47,.38);g.add(nose);
      const mouth=new T.Mesh(new T.TorusGeometry(.08,.018,6,12,Math.PI),flat('#7a3b2a'));mouth.position.set(0,2.37,.35);mouth.rotation.z=Math.PI;g.add(mouth);
      [-1,1].forEach(s=>{const ear=new T.Mesh(new T.SphereGeometry(.08,8,6),skin);ear.position.set(s*.37,2.52,0);ear.scale.x=.5;g.add(ear)});
      if(o.style!=='cap'&&!o.hardhat){const cap=new T.Mesh(new T.SphereGeometry(.4,20,14,0,Math.PI*2,0,Math.PI*.55),hairM);cap.position.y=2.55;cap.rotation.x=-.32;g.add(cap)}
      if(o.style==='bun'){const b=new T.Mesh(new T.SphereGeometry(.17,12,10),hairM);b.position.set(0,2.92,-.2);g.add(b)}
      if(o.style==='long'){const l=new T.Mesh(new T.CylinderGeometry(.36,.3,.7,14,1,true,Math.PI*.5,Math.PI),hairM);l.position.set(0,2.3,-.05);g.add(l)}
      if(o.style==='cap'){const c=new T.Mesh(new T.SphereGeometry(.41,20,14,0,Math.PI*2,0,Math.PI*.5),flat(o.hat||'#0a84ff'));c.position.y=2.57;g.add(c);const br=new T.Mesh(new T.CylinderGeometry(.3,.3,.05,16,1,false,0,Math.PI),flat(o.hat||'#0a84ff'));br.position.set(0,2.6,.18);br.rotation.y=-Math.PI/2;g.add(br)}
      if(o.beard){const b=new T.Mesh(new T.SphereGeometry(.3,14,10,0,Math.PI*2,Math.PI*.5,Math.PI*.5),hairM);b.position.set(0,2.45,.06);g.add(b)}
      if(o.hardhat){const hh=new T.Mesh(new T.SphereGeometry(.43,18,12,0,Math.PI*2,0,Math.PI*.5),flat('#ffcc00',{roughness:.3}));hh.position.y=2.6;g.add(hh);const rim=new T.Mesh(new T.CylinderGeometry(.5,.5,.05,18),flat('#ffcc00'));rim.position.y=2.6;g.add(rim)}
      if(o.apron){const a=new T.Mesh(new T.BoxGeometry(.5,.8,.04),flat('#ffffff'));a.position.set(0,1.4,.34);g.add(a)}
      const arms=[-1,1].map(s=>{const pv=new T.Group();pv.position.set(s*.46,1.92,0);const up=new T.Mesh(new T.CapsuleGeometry(.1,.45,4,8),shirt);up.position.y=-.3;up.castShadow=true;pv.add(up);const hand=new T.Mesh(new T.SphereGeometry(.11,10,8),skin);hand.position.y=-.65;pv.add(hand);pv.rotation.z=s*.08;g.add(pv);return pv});
      const legs=[-1,1].map(s=>{const pv=new T.Group();pv.position.set(s*.17,.95,0);const l=new T.Mesh(new T.CapsuleGeometry(.12,.55,4,8),pantsM);l.position.y=-.4;l.castShadow=true;pv.add(l);
        const sh2=new T.Mesh(new T.BoxGeometry(.22,.16,.4),flat(o.shoes||'#f5f5f7'));sh2.position.set(0,-.82,.07);pv.add(sh2);g.add(pv);return pv});
      if(o.pack){const p=new T.Mesh(new T.BoxGeometry(.55,.65,.28),flat('#0a84ff',{roughness:.5}));p.position.set(0,1.6,-.42);p.castShadow=true;g.add(p)}
      g.userData={arms,legs,head};return g}
    function nameTag(text){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.font='700 50px -apple-system,Inter,sans-serif';const w=Math.min(500,x.measureText(text).width+60);
      x.fillStyle='rgba(22,22,22,.78)';const r=40,X=(512-w)/2;x.beginPath();x.moveTo(X+r,14);x.arcTo(X+w,14,X+w,114,r);x.arcTo(X+w,114,X,114,r);x.arcTo(X,114,X,14,r);x.arcTo(X,14,X+w,14,r);x.fill();
      x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,66);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
      const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(2.6,.65,1);s.renderOrder=10;return s}
    function bubble(){const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.fillStyle='#ffd60a';x.beginPath();x.arc(64,58,50,0,7);x.fill();x.beginPath();x.moveTo(50,100);x.lineTo(64,124);x.lineTo(78,100);x.fill();
      x.fillStyle='#161616';x.font='900 72px -apple-system,Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('!',64,62);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false}));s.scale.set(.8,.8,1);s.renderOrder=11;return s}

    const NPCS=[
      {id:'mia',name:'Mia the baker',x:-4.5,z:26,look:{skin:0,hair:3,style:'bun',shirt:'#f6a6b2',apron:true},needs:1,area:0,line:'My new recipe card has a tricky word on it. Can you help me read it?',thanks:'Perfect! Fresh bread for you later.'},
      {id:'tom',name:'Tom the fisherman',x:5,z:15,look:{skin:2,hair:1,style:'cap',hat:'#3a5f9c',shirt:'#e8e1cf',beard:true},needs:1,area:0,line:'The word on my boat is all smudged. What does it say?',thanks:'Ha! Now everyone knows my boat\'s name.'},
      {id:'rose',name:'Nan Rose',x:-6,z:14,look:{skin:4,hair:4,style:'bun',shirt:'#c77dff'},needs:1,area:0,line:'My glasses are at home, love. Can you read this letter for me?',thanks:'You\'re a star. Now mind the road!'},
      {id:'sam',name:'Sam the crossing guard',x:5,z:-8.5,look:{skin:3,hair:1,style:'cap',hat:'#ff9f0a',shirt:'#ff9f0a',pants:'#1c1c1e'},needs:1,area:1,line:'You made it across! Read my safety sign and I\'ll give you a star.',thanks:'Always look both ways!'},
      {id:'bo',name:'Bo the builder',x:4,z:-31,look:{skin:1,hair:0,style:'short',shirt:'#30d158',pants:'#4a4a4f',hardhat:true,beard:true},needs:3,area:1,line:'The bridge washed away! Read me a word for each plank and we\'ll build it back.',thanks:'Bridge built! Off you go into the forest.',builder:true},
      {id:'ava',name:'Ranger Ava',x:-6,z:-60,look:{skin:2,hair:2,style:'long',shirt:'#5c8a4a',pants:'#6b5a3e'},needs:1,area:2,line:'Can you read this trail map? The words are faded.',thanks:'Thanks! One more helper and the cliff gate opens.'},
      {id:'leo',name:'Leo the hiker',x:8,z:-84,look:{skin:0,hair:0,style:'short',shirt:'#0a84ff',pack:true},needs:1,area:2,line:'I\'m lost! Read this signpost and tell me which way to go.',thanks:'Found my way! I\'ll open the cliff gate for you.'},
      {id:'jo',name:'Keeper Jo',x:4,z:-126,look:{skin:3,hair:4,style:'cap',hat:'#1c1c1e',shirt:'#1c3f6b'},needs:1,area:3,line:'The lighthouse lamp needs its magic word. Read it and we\'ll light it up!',thanks:'Look at it shine! You did it!'}];
    const groundY=(x,z)=>Math.hypot(x,z+128)<11?2.4:.36;
    const people=NPCS.map((o,i)=>{const m=person(o.look);m.position.set(o.x,groundY(o.x,o.z),o.z);m.rotation.y=Math.atan2(-o.x,10);scene.add(m);addCirc(o.x,o.z,.6);
      const tag=nameTag(o.name);tag.position.set(0,3.5,0);m.add(tag);const bb=bubble();bb.position.set(0,4.2,0);m.add(bb);return{...o,m,tag,bb,left:o.needs,i,happy:0}});
    const builder=people.find(p=>p.builder);

    const P=person({skin:0,hair:0,style:'short',shirt:'#ffcc00',pants:'#2f3e5c',shoes:'#ffffff',pack:true});P.position.set(0,.36,58);scene.add(P);

    // ---------- state and story ----------
    const TOTAL=NPCS.reduce((a,o)=>a+o.needs,0);
    const st={on:false,over:false,x:0,z:58,yaw:Math.PI,camYaw:0,camPitch:.36,vx:0,vz:0,walk:0,stars:0,q:null,near:null,t:0,start:0,won:false,keys:{},joy:{x:0,y:0},bridge:0,hits:0,lastSafe:{x:0,z:8}};
    const AREAS=['The Village','The Meadow','Whispering Forest','Lighthouse Cliff'];const areaOf=z=>z>8?0:z>RIVERZ?1:z>WALLZ?2:3;
    const doneIn=a=>people.filter(p=>p.area===a).every(p=>p.left===0);
    const goal=()=>{if(st.won)return'You lit the lighthouse!';if(!doneIn(0))return'Help the villagers in the square';if(people.find(p=>p.id==='sam').left)return'Cross the road safely and find Sam';if(builder.left)return`Help Bo rebuild the bridge (${3-builder.left}/3 planks)`;if(!doneIn(2))return'Help Ava and Leo in the forest';return'Climb to the lighthouse and talk to Jo'};
    const hud=()=>{$('#ciCry').innerHTML=Array.from({length:TOTAL},(_,i)=>`<i class="${i<st.stars?'on':''}"></i>`).join('');$('#ciGoal').textContent=goal();$('#ciArea').textContent=AREAS[areaOf(st.z)]};
    const msg=(t,c)=>gmsg(t,c);
    function interact(){if(st.q||!st.near||!st.on)return;ask(st.near)}
    function ask(N){const W=pickWord(st.lastW?[st.lastW]:[]);st.lastW=W;const flip=(N.i+N.left)%3===1;let opts;
      if(flip){const ch=W.w[W.v];opts=[{t:'Short '+SHORT[ch],ok:W.s==='short'},{t:'Long '+LONG[ch],ok:W.s==='long'}]}
      else{const o=chunkOptions(W);opts=[{t:o.right.join(' | '),ok:true},...o.wrong.map(p=>({t:p.join(' | '),ok:false}))].sort(()=>Math.random()-.5)}
      st.q={N,W,flip,opts,at:performance.now()};const s0=chunkStarts(W);const q=$('#ciQ');q.hidden=false;$('#ciPrompt').hidden=true;
      const line=N.builder&&N.left<3?`Plank ${4-N.left} of 3. Next word!`:N.line;
      q.innerHTML=`<div class="fr-qcard ci-card"><div class="ci-who"><b>${esc(N.name)}</b><span>“${esc(line)}”</span></div><span class="eyebrow">${flip?'Flip it: is the purple vowel short or long?':'Chunk it: which way is right?'}</span>
        <div class="gw2">${flip?W.c.map((c,k)=>k===W.c.length-1?`<span class="s">${c}</span>`:markV(W,c,s0[k])).join('<span class="c">|</span>'):shunHL(W.w)}</div>
        <div class="fr-opts">${opts.map((o,i)=>`<button class="fr-opt" data-i="${i}"><kbd>${i+1}</kbd>${o.t}</button>`).join('')}</div><button class="btn link ci-hear" id="ciHear">🔊 Hear it</button></div>`;
      q.querySelectorAll('.fr-opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));$('#ciHear').onclick=()=>say(W.w);try{COACH.ask(W)}catch(e){}}
    function answer(i){if(!st.q)return;const Q=st.q,o=Q.opts[i];const fast=performance.now()-Q.at<600&&!DEMO;st.q=null;$('#ciQ').hidden=true;const ok=!!(o&&o.ok)&&!fast;const N=Q.N;
      adaptRecord(Q.W,ok,Q.flip?'sl':'chunk',{game:'island',choice:o?o.t:'none'});
      if(ok){N.left--;st.stars++;N.happy=1.2;say(Q.W.w);sfx.good();addXP(3);
        if(N.builder){st.bridge=3-N.left;buildPlanks()}
        msg(N.left?`<b>Star!</b> ${N.builder?'A plank goes on the bridge.':''} ${Q.flip?`${Q.W.w}: the ${Q.W.w[Q.W.v]} is ${Q.W.s}.`:Q.W.c.join(' | ')}`:`<b>${esc(N.name.split(' ')[0])}:</b> ${esc(N.thanks)}`,'good');
        if(!N.left)N.bb.visible=false;
        if(N.builder&&!N.left){riverGap.tag='open';setTimeout(()=>toast('<b>The bridge is rebuilt.</b> Head north into Whispering Forest.'),600)}
        if(doneIn(2)&&!gateOpen){gateOpen=true;setTimeout(()=>toast('<b>The cliff gate is open.</b> Keeper Jo is waiting at the lighthouse.'),900)}
        if(N.id==='jo')setTimeout(win,900)}
      else{sfx.bad();msg(fast?'<b>That\'s a guess.</b> Read the word first, then pick.':`<b>Not quite.</b> It's ${Q.flip?`a ${Q.W.s} ${Q.W.w[Q.W.v]}`:Q.W.c.join(' | ')}. Talk to ${esc(N.name.split(' ')[0])} again.`,'bad')}
      hud()}
    function buildPlanks(){const show=Math.round(st.bridge/3*PLANKS.length);PLANKS.forEach((p,i)=>{if(i<show&&!p.visible){p.visible=true;p.position.y=p.userData.ty+3}});if(st.bridge>=3)rails.forEach(r=>r.visible=true);tone(330,.08,'square',.05)}
    function win(){if(st.won)return;st.won=true;beam.intensity=70;beamCone.material.opacity=.22;lampG.material.emissive.set('#ffd86b');lampG.material.emissiveIntensity=2.4;tone(523,.3);tone(659,.3,'sine',.1,.2);tone(784,.5,'sine',.1,.4);
      const secs=Math.round((performance.now()-st.start)/1000);const b=store.get('best_island',0);const nb=!b||secs<b;if(nb)store.set('best_island',secs);try{checkBadges()}catch(e){}hud();
      setTimeout(()=>{st.over=true;$('#ciov').hidden=false;$('#ciov').innerHTML=`<div class="ovcard"><span class="eyebrow">Lighthouse lit</span><h2>You did it!</h2><p>${TOTAL} stars in ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')}${st.hits?` · ${st.hits} bump${st.hits===1?'':'s'} on the road`:''} · ${nb?'New best time.':'Best: '+Math.floor(b/60)+':'+String(b%60).padStart(2,'0')}</p><p class="sub">Every star was a word you read without guessing.</p><div class="row center" style="margin-top:18px"><button class="btn pri lg" id="ciag">Play again</button><a class="btn lg" href="#arcade">Games</a></div></div>`;$('#ciag').onclick=chunkIsland},3000)}
    function hitByCar(){st.hits++;const f=$('#ciFlash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');try{noiseBurst(.3,'lowpass',600,.4)}catch(e){}tone(140,.25,'sawtooth',.06);
      st.x=st.lastSafe.x;st.z=st.lastSafe.z;st.vx=st.vz=0;msg('<b>Beep beep!</b> Look both ways, then cross when it\'s clear.','bad')}

    // ---------- input ----------
    const onKey=e=>{if(window.WB_OPEN)return;const k=e.key.toLowerCase();if(st.q&&/^[1-3]$/.test(k)&&e.type==='keydown'){const i=+k-1;if(i<st.q.opts.length){e.preventDefault();answer(i)}return}
      if(['e','enter',' '].includes(k)){if(st.near&&!st.q&&e.type==='keydown'){e.preventDefault();interact()}return}
      if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){st.keys[k]=e.type==='keydown';if(k.startsWith('arrow'))e.preventDefault()}};
    addEventListener('keydown',onKey);addEventListener('keyup',onKey);
    let drag=null;cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:st.camYaw,p:st.camPitch};cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{if(!drag)return;st.camYaw=drag.yaw-(e.clientX-drag.x)*.006;st.camPitch=Math.max(.1,Math.min(1,drag.p+(e.clientY-drag.y)*.004))});cv.addEventListener('pointerup',()=>drag=null);
    const stick=$('#ciStick'),knob=stick.querySelector('i');let sid=null,sc={x:0,y:0};
    stick.addEventListener('pointerdown',e=>{sid=e.pointerId;const r=stick.getBoundingClientRect();sc={x:r.left+r.width/2,y:r.top+r.height/2};stick.setPointerCapture(sid);e.preventDefault()});
    stick.addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;let dx=e.clientX-sc.x,dy=e.clientY-sc.y;const m=Math.hypot(dx,dy),R=40;if(m>R){dx*=R/m;dy*=R/m}st.joy={x:dx/R,y:dy/R};knob.style.transform=`translate(${dx}px,${dy}px)`});
    const endStick=()=>{sid=null;st.joy={x:0,y:0};knob.style.transform=''};stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);$('#ciAct').onclick=interact;

    function blocked(x,z){if(!inside(x,z,1.5))return true;for(const c of colliders){if(c.r!=null){if(Math.hypot(x-c.x,z-c.z)<c.r+.45)return true}else if(x>c.x1-.45&&x<c.x2+.45&&z>c.z1-.45&&z<c.z2+.45){if(c.tag==='open'||(c===gateCol&&gateOpen))continue;return true}}
      if(Math.hypot(x,z+128)<13.2&&Math.hypot(x,z+128)>10.6&&!(Math.abs(x)<1.8&&z>-121))return true;return false}
    const ray=new T.Raycaster(),v3=new T.Vector3(),v4=new T.Vector3(),TMPV=new T.Vector3();

    // ---------- loop ----------
    let raf=0,prev=performance.now();
    function frame(now){raf=requestAnimationFrame(frame);if(!cv.isConnected){stop();return}const dt=window.WB_OPEN?0:Math.min(.05,(now-prev)/1000);prev=now;step(dt)}
    function step(dt){st.t+=dt;const K=st.keys;waterU.uT.value=st.t;waterU.uCam.value.copy(cam.position);
      let ix=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0)+st.joy.x,iz=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0)+st.joy.y;if(st.q||!st.on||st.over){ix=0;iz=0}
      const m=Math.min(1,Math.hypot(ix,iz));const sp=(K.shift?10.5:6.5)*m;let mx=0,mz=0;if(m>.05){const a=Math.atan2(ix,iz)+st.camYaw;mx=Math.sin(a);mz=Math.cos(a);st.yaw=Math.atan2(mx,mz)}
      st.vx+=(mx*sp-st.vx)*Math.min(1,dt*10);st.vz+=(mz*sp-st.vz)*Math.min(1,dt*10);const nx=st.x+st.vx*dt,nz=st.z+st.vz*dt;if(!blocked(nx,st.z))st.x=nx;if(!blocked(st.x,nz))st.z=nz;
      if(Math.abs(st.z-ROADZ)>ROADW/2+.8)st.lastSafe={x:st.x,z:st.z>ROADZ?ROADZ+ROADW/2+1.5:ROADZ-ROADW/2-1.5};
      cars.forEach(c=>{if(st.on&&!st.q)c.x+=c.L.dir*c.L.speed*dt;if(c.x>RX+10)c.x=-RX-10;if(c.x<-RX-10)c.x=RX+10;c.m.position.x=c.x;
        if(st.on&&!st.q&&Math.abs(st.z-c.L.z)<1.3&&Math.abs(st.x-c.x)<2.3)hitByCar()});
      const moving=Math.hypot(st.vx,st.vz);st.walk+=moving*dt*2.3;const sw=Math.sin(st.walk)*Math.min(1,moving/4);
      const onBridge=Math.abs(st.z-RIVERZ)<4.6&&Math.abs(st.x)<2.2;const onPlat=Math.hypot(st.x,st.z+128)<11;const onRamp=st.z<-112.4&&st.z>=-120.6&&Math.abs(st.x)<1.8;
      const y=onBridge?.75+Math.sin(Math.max(0,Math.min(1,(RIVERZ+4-st.z)/8))*Math.PI)*.45+.12:onPlat?2.4:onRamp?.4+((-112.4-st.z)/8.2)*2:.36;
      P.position.set(st.x,y+Math.abs(sw)*.06,st.z);let dy=st.yaw-P.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));P.rotation.y+=dy*Math.min(1,dt*10);
      const U=P.userData;U.legs[0].rotation.x=sw*.8;U.legs[1].rotation.x=-sw*.8;U.arms[0].rotation.x=-sw*.7;U.arms[1].rotation.x=sw*.7;
      if(!drag&&moving>1){let d=(st.yaw+Math.PI)-st.camYaw;d=Math.atan2(Math.sin(d),Math.cos(d));st.camYaw+=d*Math.min(1,dt*1.2)}
      const dist=10,ch=Math.sin(st.camPitch)*dist+1.6,cd=Math.cos(st.camPitch)*dist;v3.set(st.x,y+2,st.z);v4.set(Math.sin(st.camYaw)*cd,ch-.4,Math.cos(st.camYaw)*cd);const full=v4.length();v4.normalize();ray.set(v3,v4);ray.far=full;
      const nearO=OCC.filter(o=>{o.getWorldPosition(TMPV);return Math.abs(TMPV.x-st.x)<18&&Math.abs(TMPV.z-st.z)<18});const hits=new Set(ray.intersectObjects(nearO,false).map(h=>h.object.userData.grp||h.object));
      OCC.forEach(o=>{const tgt=hits.has(o.userData.grp||o)?.15:1;if(o.userData.op===tgt&&tgt===1)return;o.userData.op+=(tgt-o.userData.op)*Math.min(1,dt*10);if(Math.abs(o.userData.op-tgt)<.01)o.userData.op=tgt;const mm=o.material;mm.opacity=o.userData.op;const tr=o.userData.op<.99;if(mm.transparent!==tr){mm.transparent=tr;mm.needsUpdate=true}mm.depthWrite=o.userData.op>.6});
      cam.position.copy(v3).addScaledVector(v4,full);cam.lookAt(st.x,y+1.8,st.z);
      sun.position.set(st.x-30,52,st.z+24);sun.target.position.set(st.x,0,st.z);
      st.near=null;let tgtN=null,best=1e9;people.forEach(N=>{const U2=N.m.userData;const d=Math.hypot(st.x-N.x,st.z-N.z);const t=st.t+N.i;
        if(N.happy>0){N.happy-=dt;N.m.position.y=groundY(N.x,N.z)+Math.abs(Math.sin(N.happy*9))*.35;U2.arms.forEach(a=>{a.rotation.z=a.position.x>0?2.6:-2.6;a.rotation.x=0})}
        else{N.m.position.y=groundY(N.x,N.z);U2.arms.forEach((a,k)=>{a.rotation.z=a.position.x>0?.08:-.08;a.rotation.x=Math.sin(t*1.5+k)*.06})}
        if(d<9){const want=Math.atan2(st.x-N.x,st.z-N.z);let dd=want-N.m.rotation.y;dd=Math.atan2(Math.sin(dd),Math.cos(dd));N.m.rotation.y+=dd*Math.min(1,dt*4)}
        N.bb.position.y=4.2+Math.sin(st.t*3+N.i)*.12;
        const reach=N.area<=1||(N.area===2&&builder.left===0)||(N.area===3&&gateOpen);if(N.left>0&&reach){if(d<3.2)st.near=N;if(d<best){best=d;tgtN=N}}});
      $('#ciPrompt').hidden=!(st.near&&!st.q&&st.on&&!st.over);if(st.near)$('#ciPrompt').innerHTML=`Press <kbd>E</kbd> to talk to ${esc(st.near.name.split(' ')[0])}`;$('#ciAct').classList.toggle('on',!!(st.near&&!st.q));
      const comp=$('#ciComp');const tgt=tgtN||(st.won?null:{x:0,z:-126});if(comp&&tgt){const a=Math.atan2(tgt.x-st.x,tgt.z-st.z)-st.camYaw+Math.PI;comp.querySelector('i').style.transform=`rotate(${-a}rad)`;comp.style.opacity=st.on&&!st.over?1:0}
      PLANKS.forEach(p=>{if(p.visible&&p.position.y>p.userData.ty)p.position.y=Math.max(p.userData.ty,p.position.y-dt*9)});
      if(gateOpen&&gateT<1){gateT=Math.min(1,gateT+dt*.6);gateDoors.forEach(({pv,s})=>pv.rotation.y=s*gateT*1.9)}
      if(st.won){beamPivot.rotation.y+=dt*.9;beam.intensity=60+Math.sin(st.t*4)*15}
      if(Math.floor(st.t*4)!==Math.floor((st.t-dt)*4))hud();
      renderer.render(scene,cam)}
    if(!DEMO)raf=requestAnimationFrame(frame);
    function stop(){cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',onKey);removeEventListener('keyup',onKey);try{renderer.dispose();renderer.forceContextLoss()}catch(e){}}
    stopFn=stop;hud();
    if(/gtdebug|demo/.test(location.search))window.__CI={st,step,answer,interact,people,cars,cam,renderer,cv,teleport:(x,z)=>{st.x=x;st.z=z},isGate:()=>gateOpen};
    $('#ciov').innerHTML=`<div class="ovcard guide"><span class="g-skill">Explore · chunking and vowels</span><h2>Chunk Island</h2><ol class="g-steps"><li><span>1</span>Walk with WASD or the arrows. Drag to look around.</li><li><span>2</span>Find people with a yellow ! and press E to talk</li><li><span>3</span>Read their word to earn a star. Watch out for traffic!</li></ol><p class="g-tip">Help Bo rebuild the bridge, help the forest folk, then light the lighthouse. The arrow at the top shows the way.</p><div class="row center g-act"><button class="btn pri lg" id="cigo">Explore</button></div></div>`;
    $('#cigo').onclick=()=>{ac();$('#ciov').hidden=true;st.on=true;st.start=performance.now();msg('Find the villagers with a yellow ! above their heads.','ready')};
  }
}
