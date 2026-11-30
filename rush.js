// RUSH HOUR: get the chicken across the city at night. Chunk checks every 12 rows.
function rrPath(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(amt>0?v+(255-v)*amt:v*(1+amt))));return `rgb(${f(r)},${f(g)},${f(b)})`}

function rush(){
  stopGames();
  const best=store.get('best_rush',0);
  view.innerHTML=`<div class="enter"><div class="gamehead"><a class="back" href="#arcade">‹ Arcade</a><h2>Rush Hour</h2><span class="count mono">Arrows · WASD · swipe</span></div>
  <div class="arena" id="arena">
    <div class="arena-hud"><div class="hudbox"><span class="mono">Score</span><b id="rS">0</b></div><div class="hudbox"><span class="mono">Lives</span><b><span class="lives" id="rL" style="display:inline-flex;vertical-align:middle"><i></i><i></i><i></i></span></b></div><div class="hudbox" id="rSh" hidden><span class="mono">Shield</span><b style="color:var(--blue)">On</b></div><div class="hudbox"><span>Difficulty</span><b id="rD">Rookie</b></div><div class="hudbox hide-s"><span class="mono">Best</span><b>${best}</b></div></div>
    <div class="shotmsg" id="shotmsg"></div>
    <div class="chal" id="chal" hidden></div>
    <div class="pad" id="pad"><button class="u" data-d="u" aria-label="Up">▲</button><button class="l" data-d="l" aria-label="Left">◀</button><button class="d" data-d="d" aria-label="Down">▼</button><button class="r" data-d="r" aria-label="Right">▶</button></div>
    <div class="overlay" id="rov"><div class="glass ovcard"><span class="mono" style="color:var(--orange)">2D · Endless</span><h2>Rush Hour</h2>
      <p>Get the chicken across the city. Dodge the traffic, hop around the trees, and keep moving: the camera won't wait for you.</p>
      <p class="sub">Every 12 rows there's a <b>chunk check</b>. Pick the word chunked the right way to earn a shield. Guess wrong and you lose a life.</p>
      <div class="row center" style="margin-top:18px"><button class="btn pri lg" id="rgo">Start</button></div></div></div>
  </div></div>`;
  const arena=$('#arena');const cv=document.createElement('canvas');cv.className='arena-canvas';arena.prepend(cv);const g=cv.getContext('2d');
  const COLS=9;let W=0,H=0,cell=40,ox=0,dpr=1;
  const fit=()=>{W=arena.clientWidth;H=arena.clientHeight;dpr=Math.min(devicePixelRatio,2);cv.width=W*dpr;cv.height=H*dpr;cell=Math.min(W/COLS,H/8.5);ox=(W-cell*COLS)/2};
  const ro=new ResizeObserver(fit);ro.observe(arena);fit();
  const CAR_COLORS=['#e5383b','#f2f2f4','#1f7aec','#f6c12d','#2a2b31','#8b3fd9','#11a38a','#ff7a1a'];
  // photo sprites + ground textures made in ChatGPT
  let SPR=null,TEX=null;sprites().then(s=>SPR=s).catch(()=>{});
  loadImg('game/ground.jpg').then(im=>{const mk=sx0=>{const c=document.createElement('canvas');c.width=640;c.height=640;c.getContext('2d').drawImage(im,sx0+im.width*.02,im.height*.02,im.width*.46,im.height*.96,0,0,640,640);return c};TEX={road:mk(0),grass:mk(im.width/2)}}).catch(()=>{});
  const RD=gd('rush').d;$('#rD').textContent=diffName(RD);

  // ---------- WORLD ----------
  const rows=new Map();let genTop=-1,blockType='grass',blockLeft=3;
  function makeRow(r){
    if(r>0&&r%12===0)return{type:'check',done:false};
    if(blockLeft<=0){blockType=blockType==='grass'?'road':'grass';blockLeft=blockType==='grass'?1+(Math.random()*2|0):2+(Math.random()*3|0)}
    blockLeft--;
    if(blockType==='grass'||r<2){const trees=new Set();if(r>=2){const n=Math.random()*3|0;for(let i=0;i<n;i++){const c=Math.random()*COLS|0;if(c!==4||r>4)trees.add(c)}}
      return{type:'grass',trees,lamp:Math.random()<.5?(Math.random()<.5?0:COLS-1):-1,seed:Math.random()}}
    const dir=Math.random()<.5?1:-1,lvl=Math.min(1,r/120);const speed=(1.2+Math.random()*1.4)*(1+lvl*1.1)*(.75+RD*.8);
    const cars=[];let x=-3+Math.random()*2;const L=COLS+6;
    while(x<COLS+3){const truck=Math.random()<.2;const len=truck?2.5:1.6;cars.push({x,len,truck,sprite:truck?4:Math.random()*4|0,color:CAR_COLORS[Math.random()*CAR_COLORS.length|0]});x+=len+2.8+Math.random()*(3.8-lvl*1.4)}
    return{type:'road',dir,speed,cars,L}}
  const row=r=>{while(genTop<r){genTop++;rows.set(genTop,makeRow(genTop))}return rows.get(r)};
  const blocked=(c,r)=>{const R=row(r);return R.type==='grass'&&R.trees.has(c)};

  // ---------- STATE ----------
  const P={c:4,r:0,fc:4,fr:0,t:1,face:0,inv:0,shield:false};
  const st={running:false,paused:false,over:false,score:0,maxR:0,bonus:0,lives:3,camR:-1.5,floor:-1.5,started:false,lastSafe:0,parts:[],buf:null};
  const hud=()=>{$('#rS').textContent=st.score;$('#rL').querySelectorAll('i').forEach((d,k)=>d.classList.toggle('off',k>=st.lives));$('#rSh').hidden=!P.shield};
  const msg=(t,cls='')=>{const m=$('#shotmsg');m.className='shotmsg '+cls;m.innerHTML=t;void m.offsetWidth;m.classList.add('show');clearTimeout(msg.t);msg.t=setTimeout(()=>m.classList.remove('show'),1800)};
  const hopSnd=()=>tone(520+Math.random()*80,.05,'sine',.06);

  function move(dc,dr){if(!st.running||st.paused||st.over)return;if(P.t<1){st.buf=[dc,dr];return}
    P.face=dr>0?0:dr<0?Math.PI:dc>0?Math.PI/2:-Math.PI/2;
    const nc=P.c+dc,nr=P.r+dr;if(nc<0||nc>=COLS||nr<0||nr<Math.floor(st.camR)-0)return;
    if(blocked(nc,nr)){tone(140,.06,'triangle',.06);return}
    P.fc=P.c;P.fr=P.r;P.c=nc;P.r=nr;P.t=0;st.started=true;hopSnd()}
  function landed(){const R=row(P.r);if(R.type!=='road')st.lastSafe=P.r;
    if(P.r>st.maxR){st.maxR=P.r;st.score=st.maxR*10+st.bonus;hud()}
    if(R.type==='check'&&!R.done){R.done=true;checkpoint()}
    if(st.buf){const b=st.buf;st.buf=null;move(...b)}}

  // ---------- CHUNK CHECK ----------
  function checkpoint(){st.paused=true;const Wd=pickWord();setCurWord(Wd);const{correct,options}=splitsFor(Wd);const tc=Date.now();
    const ch=$('#chal');ch.hidden=false;ch.className='chal glass in';
    ch.innerHTML=`<div class="mono chl">Chunk check · which one is chunked right?</div><div class="chword">${Wd.w}</div><div class="choices">${options.map(o=>`<button class="btn" data-o="${o}">${o}</button>`).join('')}</div><div class="row center" style="margin-top:10px"><button class="btn" id="rhear">Hear it</button></div>`;
    $('#rhear').onclick=()=>say(Wd.w);setTimeout(()=>say(Wd.w),200);
    ch.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ch.querySelectorAll('[data-o]').forEach(x=>{x.disabled=true;if(x.dataset.o===correct)x.classList.add('ok')});
      const fast=false;const ok=b.dataset.o===correct&&!fast;adaptRecord(Wd,ok,'split');gdResult('rush',ok);
      if(fast){b.classList.add('no');BOT_STAMP('TOO FAST');st.lives--;msg('GuardBot: you tapped before you could read it. That is a guess. Life lost.','bad')}
      else if(b.dataset.o===correct){sfx.good();burst(b);st.bonus+=120;P.shield=true;st.score=st.maxR*10+st.bonus;addXP(5);msg('<b>+120</b> Clean chunks. Shield on.','good')}
      else{b.classList.add('no');BOT_STAMP('GUESS DETECTED');st.lives--;msg(`It's <b>${correct}</b>. Life lost.`,'bad')}
      hud();setTimeout(()=>{ch.className='chal glass out';setTimeout(()=>{ch.hidden=true;st.paused=false;st.floor=Math.min(st.floor,P.r-3);if(st.lives<=0)gameOver()},300)},1300)})}

  // ---------- CRASH ----------
  function crash(why){if(P.inv>0||st.over)return;if(!P.shield)gdResult('rush',false);
    for(let i=0;i<26;i++)st.parts.push({x:P.c+.5,y:P.r+.5,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,life:1,rot:Math.random()*6,s:.6+Math.random()*.6});
    if(P.shield){P.shield=false;P.inv=1.4;tone(900,.1,'sine',.08);msg('Shield saved you.','ready');hud();return}
    st.lives--;noiseBurst(.25,'lowpass',600,.35);tone(110,.25,'sawtooth',.06);msg(why||'Splat.','bad');hud();
    if(st.lives<=0){setTimeout(gameOver,500);st.over=true;return}
    const back=Math.max(st.lastSafe,Math.ceil(st.camR+1));let rr=back;while(row(rr).type==='road')rr++;P.r=P.fr=rr;P.c=P.fc=Math.max(0,Math.min(COLS-1,P.c));if(blocked(P.c,P.r))P.c=P.fc=[4,3,5,2,6,1,7,0,8].find(c=>!blocked(c,rr));P.t=1;P.inv=1.8;st.floor=rr-2}
  function gameOver(){stopGameClock();st.over=true;st.running=false;const b=store.get('best_rush',0),nb=st.score>b;if(nb)store.set('best_rush',st.score);
    $('#rov').hidden=false;$('#rov').innerHTML=`<div class="glass ovcard"><span class="mono" style="color:var(--orange)">Game over</span><h2>${st.score} points</h2><p>${st.maxR} rows crossed. ${nb?'New personal best.':`Best: ${Math.max(b,st.score)}`}</p><div class="row center" style="margin-top:18px"><button class="btn pri lg" id="ragain">Go again</button><a class="btn lg" href="#arcade">Arcade</a></div></div>`;
    $('#ragain').onclick=rush;if(nb)setTimeout(()=>burst($('#rov h2')),200)}

  // ---------- INPUT ----------
  const KEYS={ArrowUp:[0,1],w:[0,1],W:[0,1],ArrowDown:[0,-1],s:[0,-1],S:[0,-1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0]};
  const onKey=e=>{const k=KEYS[e.key];if(!k||!st.running)return;if(/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;e.preventDefault();move(...k)};
  addEventListener('keydown',onKey);
  let sw=null;cv.addEventListener('pointerdown',e=>{sw={x:e.clientX,y:e.clientY}});
  cv.addEventListener('pointerup',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;if(Math.abs(dx)<22&&Math.abs(dy)<22)return move(0,1);Math.abs(dx)>Math.abs(dy)?move(Math.sign(dx),0):move(0,-Math.sign(dy))});
  $('#pad').querySelectorAll('button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();({u:()=>move(0,1),d:()=>move(0,-1),l:()=>move(-1,0),r:()=>move(1,0)})[b.dataset.d]()});

  // ---------- DRAW ----------
  const sy=r=>H-(r-st.camR)*cell-cell;const sx=c=>ox+c*cell;
  function texRow(tex,r,y,tint){const tw=cell*4,sy0=((r*137)%5)/5*(640-160);for(let x=-((r*53)%4)*cell;x<W;x+=tw)g.drawImage(tex,0,sy0,640,160,x,y,tw,cell);if(tint){g.fillStyle=tint;g.fillRect(0,y,W,cell)}}
  function drawGrass(r,R,y){if(TEX){texRow(TEX.grass,r,y,r%2?'rgba(0,0,0,.12)':null)}else{g.fillStyle=r%2?'#10261a':'#122b1d';g.fillRect(0,y,W,cell)}
    const rnd=R.seed;for(let i=0;i<14;i++){g.fillStyle='rgba(255,255,255,.035)';const px=((rnd*9301*(i+1))%1)*W,py=y+((rnd*49297*(i+3))%1)*cell;g.fillRect(px,py,2,2)}
    if(R.lamp>=0){const lx=sx(R.lamp)+cell*.5,ly=y+cell*.5;g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(lx,ly,2,lx,ly,cell*1.8);gr.addColorStop(0,'rgba(255,214,140,.35)');gr.addColorStop(1,'rgba(255,214,140,0)');g.fillStyle=gr;g.fillRect(lx-cell*2,ly-cell*2,cell*4,cell*4);g.restore();g.fillStyle='#3a3d44';g.beginPath();g.arc(lx,ly,cell*.08,0,7);g.fill();g.fillStyle='#ffe2a8';g.beginPath();g.arc(lx,ly,cell*.045,0,7);g.fill()}}
  function drawTree(c,y){const x=sx(c)+cell*.5,yy=y+cell*.5;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x+cell*.08,yy+cell*.12,cell*.42,cell*.3,0,0,7);g.fill();
    [[0,0,.4],[-.14,-.1,.26],[.15,-.08,.24],[0,.12,.26]].forEach(([dx,dy,rad])=>{const cx=x+dx*cell,cy=yy+dy*cell;const gr=g.createRadialGradient(cx-cell*.1,cy-cell*.12,cell*.03,cx,cy,rad*cell);gr.addColorStop(0,'#4f9c5c');gr.addColorStop(.6,'#24603a');gr.addColorStop(1,'#123722');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,rad*cell,0,7);g.fill()})}
  function drawRoad(r,R,y){if(TEX)texRow(TEX.road,r,y,'rgba(0,0,0,.15)');else{g.fillStyle='#17191e';g.fillRect(0,y,W,cell)}
    const above=row(r+1),below=r>0?row(r-1):null;
    if(above&&above.type==='road'){g.strokeStyle='rgba(255,255,255,.32)';g.lineWidth=Math.max(1.5,cell*.04);g.setLineDash([cell*.42,cell*.38]);g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();g.setLineDash([])}
    else{g.fillStyle='#2b2e35';g.fillRect(0,y-cell*.06,W,cell*.06)}
    if(!below||below.type!=='road'){g.fillStyle='#2b2e35';g.fillRect(0,y+cell-cell*.04,W,cell*.06)}}
  function drawCheck(r,R,y,t){g.fillStyle='#07122a';g.fillRect(0,y,W,cell);g.save();g.globalCompositeOperation='lighter';
    const sxp=((t/1600)%1)*W;const gr=g.createLinearGradient(sxp-120,0,sxp+120,0);gr.addColorStop(0,'rgba(10,132,255,0)');gr.addColorStop(.5,'rgba(10,132,255,.35)');gr.addColorStop(1,'rgba(10,132,255,0)');g.fillStyle=gr;g.fillRect(0,y,W,cell);g.restore();
    g.fillStyle=R.done?'#30d158':'#0a84ff';g.fillRect(0,y,W,2);g.fillRect(0,y+cell-2,W,2);
    g.fillStyle=R.done?'rgba(48,209,88,.8)':'rgba(255,255,255,.7)';g.font=`600 ${Math.max(10,cell*.26)}px "SF Mono",ui-monospace,Menlo,monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText(R.done?'CHECK CLEARED':'CHUNK CHECK',W/2,y+cell/2)}
  function drawCar(car,R,y){if(SPR){const bb=SPR.cars[car.sprite];const w=car.len*cell,h=Math.min(cell*.86,w*bb.h/bb.w),x=sx(car.x),cy=y+cell/2;g.save();g.translate(x+w/2,cy);if(R.dir<0)g.scale(-1,1);
      g.save();g.globalCompositeOperation='lighter';const bx=w/2,beam=g.createLinearGradient(bx,0,bx+cell*1.4,0);beam.addColorStop(0,'rgba(255,236,180,.18)');beam.addColorStop(1,'rgba(255,236,180,0)');g.fillStyle=beam;g.beginPath();g.moveTo(bx,-h*.3);g.lineTo(bx+cell*1.4,-h*.6);g.lineTo(bx+cell*1.4,h*.6);g.lineTo(bx,h*.3);g.fill();g.restore();
      g.fillStyle='rgba(0,0,0,.5)';rrPath(g,-w/2+3,-h/2+6,w,h,h*.3);g.fill();g.drawImage(SPR.sheet,bb.x,bb.y,bb.w,bb.h,-w/2,-h/2,w,h);g.restore();return}
    const x=sx(car.x),w=car.len*cell,h=cell*.66,cy=y+cell/2;g.save();g.translate(x+w/2,cy);if(R.dir<0)g.scale(-1,1);
    // headlight beam
    g.save();g.globalCompositeOperation='lighter';const bx=w/2,beam=g.createLinearGradient(bx,0,bx+cell*1.5,0);beam.addColorStop(0,'rgba(255,236,180,.20)');beam.addColorStop(1,'rgba(255,236,180,0)');g.fillStyle=beam;g.beginPath();g.moveTo(bx,-h*.32);g.lineTo(bx+cell*1.5,-h*.62);g.lineTo(bx+cell*1.5,h*.62);g.lineTo(bx,h*.32);g.fill();g.restore();
    g.fillStyle='rgba(0,0,0,.45)';rrPath(g,-w/2+3,-h/2+5,w,h,h*.3);g.fill();
    const body=g.createLinearGradient(0,-h/2,0,h/2);body.addColorStop(0,shade(car.color,.25));body.addColorStop(.5,car.color);body.addColorStop(1,shade(car.color,-.45));
    if(car.truck){g.fillStyle=body;rrPath(g,w/2-h*1.05,-h/2,h*1.05,h,h*.22);g.fill();g.fillStyle='#d9dce3';rrPath(g,-w/2,-h/2-1,w-h*1.15,h+2,h*.12);g.fill();
      g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=1;for(let i=1;i<6;i++){const lx=-w/2+(w-h*1.15)*i/6;g.beginPath();g.moveTo(lx,-h/2);g.lineTo(lx,h/2);g.stroke()}
      const gl=g.createLinearGradient(0,-h/2,0,h/2);gl.addColorStop(0,'#33475e');gl.addColorStop(1,'#0b1118');g.fillStyle=gl;rrPath(g,w/2-h*.55,-h*.38,h*.24,h*.76,h*.08);g.fill()}
    else{g.fillStyle=body;rrPath(g,-w/2,-h/2,w,h,h*.34);g.fill();
      const gl=g.createLinearGradient(0,-h/2,0,h/2);gl.addColorStop(0,'#3a5470');gl.addColorStop(1,'#0a1017');g.fillStyle=gl;
      rrPath(g,w*.06,-h*.36,w*.16,h*.72,h*.12);g.fill();rrPath(g,-w*.33,-h*.33,w*.1,h*.66,h*.1);g.fill();
      g.fillStyle=shade(car.color,.12);rrPath(g,-w*.22,-h*.34,w*.27,h*.68,h*.14);g.fill();
      g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1;g.beginPath();g.moveTo(w*.09,-h*.28);g.lineTo(w*.17,-h*.1);g.stroke()}
    g.fillStyle='#fff7d6';g.shadowColor='#fff3c4';g.shadowBlur=10;[-1,1].forEach(s=>{g.beginPath();g.ellipse(w/2-2,s*h*.3,2.2,h*.09,0,0,7);g.fill()});
    g.fillStyle='#ff2d2d';g.shadowColor='#ff2d2d';[-1,1].forEach(s=>{g.beginPath();g.ellipse(-w/2+2,s*h*.3,1.8,h*.08,0,0,7);g.fill()});g.restore()}
  function drawChicken(t){const k=Math.min(1,P.t),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;const c=P.fc+(P.c-P.fc)*e,r=P.fr+(P.r-P.fr)*e;const x=sx(c)+cell/2,y=sy(r)+cell/2;const lift=Math.sin(k*Math.PI)*cell*.22;
    if(P.inv>0&&Math.floor(t/90)%2)return;
    g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(x,y+cell*.18,cell*.26*(1-lift/cell),cell*.12,0,0,7);g.fill();
    if(P.shield){g.save();g.globalCompositeOperation='lighter';const sg=g.createRadialGradient(x,y-lift,cell*.2,x,y-lift,cell*.55);sg.addColorStop(0,'rgba(10,132,255,0)');sg.addColorStop(.8,'rgba(10,132,255,.35)');sg.addColorStop(1,'rgba(10,132,255,0)');g.fillStyle=sg;g.beginPath();g.arc(x,y-lift,cell*.55,0,7);g.fill();g.restore()}
    if(SPR){const bb=SPR.chicken;const h=cell*.86*(1+lift/cell*.6),w=h*bb.w/bb.h;g.save();g.translate(x,y-lift);g.rotate(P.face);g.drawImage(SPR.sheet,bb.x,bb.y,bb.w,bb.h,-w/2,-h/2,w,h);g.restore();return}
    g.save();g.translate(x,y-lift);g.rotate(P.face);const sq=1+Math.sin(k*Math.PI)*.08;g.scale(1/sq,sq);const u=cell;
    g.fillStyle='#e9e3da';g.beginPath();g.moveTo(-u*.08,u*.2);g.lineTo(0,u*.34);g.lineTo(u*.08,u*.2);g.fill();
    const bd=g.createRadialGradient(-u*.06,-u*.05,u*.03,0,0,u*.3);bd.addColorStop(0,'#ffffff');bd.addColorStop(.7,'#ece7df');bd.addColorStop(1,'#c9c1b5');g.fillStyle=bd;g.beginPath();g.ellipse(0,u*.04,u*.22,u*.26,0,0,7);g.fill();
    g.fillStyle='#ddd6cb';[-1,1].forEach(s=>{g.beginPath();g.ellipse(s*u*.2,u*.06,u*.06,u*.15,s*.25,0,7);g.fill()});
    const hd=g.createRadialGradient(-u*.03,-u*.22,u*.02,0,-u*.18,u*.15);hd.addColorStop(0,'#fff');hd.addColorStop(1,'#d8d1c6');g.fillStyle=hd;g.beginPath();g.arc(0,-u*.18,u*.13,0,7);g.fill();
    g.fillStyle='#e0262f';g.beginPath();g.ellipse(0,-u*.27,u*.05,u*.08,0,0,7);g.fill();g.beginPath();g.arc(-u*.04,-u*.25,u*.035,0,7);g.arc(u*.04,-u*.25,u*.035,0,7);g.fill();
    g.fillStyle='#ffa21a';g.beginPath();g.moveTo(-u*.045,-u*.3);g.lineTo(0,-u*.4);g.lineTo(u*.045,-u*.3);g.fill();
    g.fillStyle='#111';[-1,1].forEach(s=>{g.beginPath();g.arc(s*u*.06,-u*.22,u*.022,0,7);g.fill()});g.restore()}
  function draw(t){g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#07080c';g.fillRect(0,0,W,H);
    const r0=Math.floor(st.camR)-1,r1=Math.ceil(st.camR+H/cell)+1;
    for(let r=r0;r<=r1;r++){if(r<0){g.fillStyle='#0b1a12';g.fillRect(0,sy(r),W,cell);continue}const R=row(r),y=sy(r);
      if(R.type==='grass')drawGrass(r,R,y);else if(R.type==='road')drawRoad(r,R,y);else drawCheck(r,R,y,t)}
    if(ox>0){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,ox,H);g.fillRect(W-ox,0,ox,H)}
    for(let r=r0;r<=r1;r++){if(r<0)continue;const R=row(r),y=sy(r);if(R.type==='grass')R.trees.forEach(c=>drawTree(c,y));if(R.type==='road')R.cars.forEach(car=>drawCar(car,R,y))}
    drawChicken(t);
    st.parts.forEach(p=>{g.save();g.globalAlpha=Math.max(0,p.life);g.translate(sx(p.x),sy(p.y)+cell);g.rotate(p.rot);g.fillStyle='#f4efe8';g.beginPath();g.ellipse(0,0,cell*.07*p.s,cell*.03*p.s,0,0,7);g.fill();g.restore()});
    const vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=vg;g.fillRect(0,0,W,H)}

  // ---------- LOOP ----------
  let raf=0,prev=performance.now();
  function frame(t){raf=requestAnimationFrame(frame);if(!cv.isConnected){stop();return}const dt=window.WB_OPEN?0:Math.min(.05,(t-prev)/1000);prev=t;
    const live=st.running&&!st.paused&&!st.over;
    for(let r=Math.floor(st.camR)-2;r<=Math.ceil(st.camR+H/cell)+2;r++){if(r<0)continue;const R=row(r);if(R.type==='road'&&(live||!st.running))R.cars.forEach(c=>{c.x+=R.dir*R.speed*dt;if(R.dir>0&&c.x>COLS+3)c.x-=R.L;if(R.dir<0&&c.x+c.len<-3)c.x+=R.L})}
    if(live){if(P.t<1){P.t+=dt/.13;if(P.t>=1){P.t=1;landed()}}
      if(P.inv>0)P.inv-=dt;
      if(st.started){st.floor+=dt*(.18+Math.min(.5,st.maxR*.004))}
      const target=Math.max(P.r-2.2,st.floor);st.camR+=(target-st.camR)*Math.min(1,dt*4);
      if(P.r<st.camR-.4&&P.t>=1)crash('Too slow. The city kept moving.');
      const vr=Math.round(P.fr+(P.r-P.fr)*Math.min(1,P.t)),R=row(vr);
      if(R&&R.type==='road'){const pc=P.fc+(P.c-P.fc)*Math.min(1,P.t)+.5;for(const c of R.cars){if(pc>c.x+.12&&pc<c.x+c.len-.12){crash();break}}}}
    st.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.94;p.vy*=.94;p.rot+=dt*3;p.life-=dt*.8});st.parts=st.parts.filter(p=>p.life>0);
    draw(t)}
  raf=requestAnimationFrame(frame);
  function stop(){cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',onKey)}
  ACTIVE_GAME={stop};
  hud();
  $('#rgo').onclick=()=>{ac();startGameClock();$('#rov').hidden=true;st.running=true;msg('Go. Up arrow, W, or swipe up.','ready');cv.focus&&cv.focus()};
}
