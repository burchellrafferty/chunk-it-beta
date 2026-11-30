// VOWEL RUN: a 3D-style night road. Steer into the SHORT or LONG gate for the vowel in each word. Dodge barriers, grab coins.
function runner(){
  stopGames();const best=store.get('best_runner',0);let D=gd('runner').d;
  view.innerHTML=`<div class="enter"><div class="gamehead"><a class="back" href="#arcade">‹ Arcade</a><h2>Vowel Run</h2><span class="count">← → · A D · swipe · tap a side</span></div>
  <div class="arena" id="arena">
    <div class="arena-hud"><div class="hudbox"><span>Distance</span><b id="rnD">0 m</b></div><div class="hudbox"><span>Lives</span><b><span class="lives" id="rnL" style="display:inline-flex"><i></i><i></i><i></i></span></b></div><div class="hudbox"><span>Gates</span><b id="rnG">0</b></div><div class="hudbox"><span>Difficulty</span><b id="rnX">${diffName(D)}</b></div><div class="hudbox hide-s"><span>Best</span><b>${best} m</b></div></div>
    <div class="gatecard" id="gatecard" hidden></div>
    <div class="shotmsg" id="shotmsg"></div>
    <div class="pad two" id="rpad"><button class="l" data-d="-1" aria-label="Steer left">◀</button><button class="r" data-d="1" aria-label="Steer right">▶</button></div>
    <div class="overlay" id="rnov"><div class="ovcard"><span class="eyebrow">Arcade · real time</span><h2>Vowel Run</h2>
      <p>Run the city at night. When a word gate comes, read the word and look at the <b class="v">purple vowel</b>. <b>Left lane = short</b>, <b>right lane = long</b>. Steer into the right one.</p>
      <p class="sub">Dodge the barriers and grab coins. Hopping between lanes at a gate counts as guessing.</p>
      <div class="row center" style="margin-top:20px"><button class="btn pri lg" id="rngo">Run</button></div></div></div>
  </div></div>`;
  const arena=$('#arena'),cv=document.createElement('canvas');cv.className='arena-canvas';arena.prepend(cv);const g=cv.getContext('2d');
  let W=0,H=0,dpr=1;const fit=()=>{W=arena.clientWidth;H=arena.clientHeight;dpr=Math.min(devicePixelRatio,2);cv.width=W*dpr;cv.height=H*dpr};const ro=new ResizeObserver(fit);ro.observe(arena);fit();
  // world
  const CAMH=2.2,ZC=4,LANE=3.2;const hor=()=>H*.4;const F=()=>(H-hor())*ZC/CAMH*.96;
  const proj=(x,z)=>{const s=F()/(z+ZC);return{x:W/2+(x-st.px*.55)*s,y:hor()+CAMH*s,s}};
  const city=Array.from({length:60},(_,i)=>({x:(i/60)*2-1+Math.random()*.02,w:.02+Math.random()*.045,h:.05+Math.random()*.22,lit:Math.random()}));
  const st={on:false,over:false,dist:0,speed:16,lives:3,gates:0,coins:0,lane:0,px:0,inv:0,objs:[],nextGate:70,nextObs:28,shake:0,switches:[],gate:null,bob:0,parts:[]};
  const hud=()=>{$('#rnD').textContent=Math.floor(st.dist)+' m';$('#rnG').textContent=st.gates;$('#rnL').querySelectorAll('i').forEach((d,k)=>d.classList.toggle('off',k>=st.lives));$('#rnX').textContent=diffName(D)};
  const msg=(t,c)=>gmsg(t,c);
  function addGate(z){const Wd=pickWord();st.objs.push({type:'gate',z,W:Wd,done:false});st.objs.push({type:'barrier',z,lane:0,gateBar:true})}
  function addObs(z){const lane=[-1,0,1][Math.random()*3|0];if(st.objs.some(o=>Math.abs(o.z-z)<10&&o.type==='gate'))return;
    if(Math.random()<.55)st.objs.push({type:'barrier',z,lane});else for(let k=0;k<5;k++)st.objs.push({type:'coin',z:z+k*2.2,lane})}
  function steer(d){if(!st.on)return;const nl=Math.max(-1,Math.min(1,st.lane+d));if(nl===st.lane)return;st.lane=nl;tone(700+d*80,.05,'sine',.05);
    const now=Date.now();st.switches=st.switches.filter(t=>now-t<1300);st.switches.push(now);const gNear=st.objs.find(o=>o.type==='gate'&&!o.done&&o.z<45);
    if(st.switches.length>=4&&gNear){st.switches=[];BOT_STAMP('LANE HOPPING');coachFlag('lanes');msg('GuardBot: hopping lanes at a gate is guessing. Read the vowel, then commit.','bad')}}
  const onKey=e=>{if(!st.on)return;if(['ArrowLeft','a','A'].includes(e.key)){e.preventDefault();steer(-1)}if(['ArrowRight','d','D'].includes(e.key)){e.preventDefault();steer(1)}};addEventListener('keydown',onKey);
  let sw=null;cv.addEventListener('pointerdown',e=>{sw={x:e.clientX,y:e.clientY}});
  cv.addEventListener('pointerup',e=>{if(!sw)return;const dx=e.clientX-sw.x;sw=null;if(Math.abs(dx)>24)steer(Math.sign(dx));else{const r=cv.getBoundingClientRect();steer(e.clientX-r.left<W/2?-1:1)}});
  $('#rpad').querySelectorAll('button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();steer(+b.dataset.d)});
  function showGate(o){const W2=o.W,s0=chunkStarts(W2),ch=W2.w[W2.v];const gc=$('#gatecard');gc.hidden=false;
    gc.innerHTML=`<span class="eyebrow">Gate coming · is the purple vowel short or long?</span><div class="gw2">${W2.c.map((c,k)=>k===W2.c.length-1?`<span class="s">${c}</span>`:markV(W2,c,s0[k])).join('<span class="c">|</span>')}</div><div class="lanes2"><span>◀ Short ${SHORT[ch]}</span><span>Long ${LONG[ch]} ▶</span></div>`;COACH.ask(W2)}
  function passGate(o){o.done=true;$('#gatecard').hidden=true;const pick=st.lane<0?'short':st.lane>0?'long':null;const ok=pick===o.W.s;
    adaptRecord(o.W,ok,'sl',{choice:pick||'none'});const before=D;D=gdResult('runner',ok);
    if(ok){st.gates++;st.speed+=.6;say(o.W.w);sfx.good();burst($('#rnG'));msg(`<b>${o.W.s==='long'?'Long':'Short'} ${(o.W.s==='long'?LONG:SHORT)[o.W.w[o.W.v]]}.</b> ${o.W.w}. Speed up.`,'good');if(D>before+.01)toast(`<b>Getting harder.</b> ${diffName(D)}: faster road, less time to read.`)}
    else{hit(pick?`Wrong lane. In <b>${o.W.c.join(' | ')}</b> the ${o.W.w[o.W.v]} is ${o.W.s}.`:`No lane picked. In <b>${o.W.c.join(' | ')}</b> the ${o.W.w[o.W.v]} is ${o.W.s}.`)}hud()}
  function hit(text){if(st.inv>0)return;st.lives--;st.inv=1.3;st.shake=16;noiseBurst(.25,'lowpass',500,.4);tone(110,.25,'sawtooth',.06);msg(text,'bad');hud();if(st.lives<=0)end()}
  function end(){if(st.over)return;stopGameClock();st.over=true;st.on=false;$('#gatecard').hidden=true;hsfx.buzzer();const d=Math.floor(st.dist),b=store.get('best_runner',0),nb=d>b;if(nb)store.set('best_runner',d);checkBadges();
    $('#rnov').hidden=false;$('#rnov').innerHTML=`<div class="ovcard"><span class="eyebrow">Run over</span><h2>${d} m</h2><p>${st.gates} gate${st.gates===1?'':'s'} right · ${st.coins} coins · ${nb?'New personal best.':`Best: ${Math.max(b,d)} m`}</p><div class="row center" style="margin-top:18px"><button class="btn pri lg" id="rnag">Run again</button><a class="btn lg" href="#arcade">Arcade</a></div></div>`;$('#rnag').onclick=runner}
  // draw
  function drawWorld(now){const h=hor();const sx=(Math.random()-.5)*st.shake,sy=(Math.random()-.5)*st.shake;g.setTransform(dpr,0,0,dpr,sx*dpr,sy*dpr);
    const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#02030a');sky.addColorStop(.7,'#0b1236');sky.addColorStop(1,'#3a1d5e');g.fillStyle=sky;g.fillRect(-20,-20,W+40,h+21);
    const glow=g.createRadialGradient(W/2,h,10,W/2,h,W*.6);glow.addColorStop(0,'rgba(255,90,170,.35)');glow.addColorStop(1,'rgba(255,90,170,0)');g.fillStyle=glow;g.fillRect(0,0,W,h);
    // skyline (parallax)
    const off=-st.px*6;city.forEach(b=>{const bx=W/2+b.x*W*.9+off,bw=b.w*W,bh=b.h*H;g.fillStyle='#070a18';g.fillRect(bx,h-bh,bw,bh);
      g.fillStyle=`rgba(255,214,140,${.25+b.lit*.35})`;for(let y=h-bh+6;y<h-6;y+=9)for(let x=bx+4;x<bx+bw-4;x+=8)if(((x*7+y*13)|0)%5===0)g.fillRect(x,y,2.5,3)});
    // road rows
    const dist=st.dist;for(let y=Math.ceil(h)+1;y<H+2;y+=2){const z=CAMH*F()/(y-h)-ZC;if(z<0)continue;const s=F()/(z+ZC),cx=W/2-st.px*.55*s,rw=LANE*1.5*s;
      const band=Math.floor((z+dist)/4)%2;const fog=Math.min(1,z/120);
      g.fillStyle=band?`rgb(${18+fog*10},${20+fog*12},${30+fog*30})`:`rgb(${22+fog*8},${24+fog*10},${36+fog*26})`;g.fillRect(cx-rw,y,rw*2,2);
      g.fillStyle=band?'#0c1410':'#0f1913';g.fillRect(0,y,cx-rw,2);g.fillRect(cx+rw,y,W-(cx+rw),2);
      g.fillStyle='rgba(255,255,255,.75)';g.fillRect(cx-rw,y,Math.max(1,s*.12),2);g.fillRect(cx+rw-Math.max(1,s*.12),y,Math.max(1,s*.12),2);
      if(Math.floor((z+dist)/3)%2===0){g.fillStyle='rgba(255,255,255,.55)';[-LANE/2,LANE/2].forEach(lx=>g.fillRect(cx+lx*s-s*.05,y,Math.max(1,s*.1),2))}}
    // streetlights
    for(let z=(-(dist%24)+24)%24;z<130;z+=24){[-1,1].forEach(side=>{const p=proj(side*LANE*1.9,z),top=proj(side*LANE*1.9,z);const ph=p.s*4.2;g.strokeStyle='#2a2f3a';g.lineWidth=Math.max(1,p.s*.12);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x,p.y-ph);g.stroke();
      g.save();g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(p.x,p.y-ph,1,p.x,p.y-ph,p.s*2.2);gl.addColorStop(0,'rgba(255,220,150,.9)');gl.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=gl;g.beginPath();g.arc(p.x,p.y-ph,p.s*2.2,0,7);g.fill();g.restore()})}
    // objects, far to near
    st.objs.slice().sort((a,b)=>b.z-a.z).forEach(o=>{if(o.z<-2||o.z>150)return;const p=proj((o.lane||0)*LANE,o.z),s=p.s;
      if(o.type==='barrier'){const w=LANE*.8*s,hh=s*.9;g.fillStyle=o.gateBar?'#3a3a44':'#e9e9ee';rrPath(g,p.x-w/2,p.y-hh,w,hh,s*.12);g.fill();g.save();g.beginPath();rrPath(g,p.x-w/2,p.y-hh,w,hh,s*.12);g.clip();g.fillStyle=o.gateBar?'#ffd60a':'#ff453a';for(let k=-4;k<8;k++){g.beginPath();g.moveTo(p.x-w/2+k*s*.5,p.y);g.lineTo(p.x-w/2+k*s*.5+s*.25,p.y);g.lineTo(p.x-w/2+k*s*.5+s*.25+hh,p.y-hh);g.lineTo(p.x-w/2+k*s*.5+hh,p.y-hh);g.fill()}g.restore();
        g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,80,60,.5)';[-1,1].forEach(k=>{g.beginPath();g.arc(p.x+k*w*.4,p.y-hh,s*.12,0,7);g.fill()});g.restore()}
      else if(o.type==='coin'){const r=s*.35,spin=Math.abs(Math.cos(now/180+o.z));g.save();g.translate(p.x,p.y-s*.9);g.scale(spin,1);const cg=g.createRadialGradient(-r*.3,-r*.3,1,0,0,r);cg.addColorStop(0,'#fff6c7');cg.addColorStop(.5,'#ffcc33');cg.addColorStop(1,'#b07800');g.fillStyle=cg;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore()}
      else if(o.type==='gate'){const ph=s*4.2,lw=LANE*s;[-1,1].forEach(side=>{const q=proj(side*LANE,o.z);const col=side<0?'10,132,255':'191,90,242';g.save();g.globalCompositeOperation='lighter';g.fillStyle=`rgba(${col},.18)`;g.fillRect(q.x-lw/2,q.y-ph,lw,ph);g.strokeStyle=`rgba(${col},.95)`;g.lineWidth=Math.max(1.5,s*.08);g.strokeRect(q.x-lw/2,q.y-ph,lw,ph);g.restore();
          g.fillStyle='#fff';g.font=`700 ${Math.max(9,s*.55)}px -apple-system,BlinkMacSystemFont,Inter,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(side<0?'SHORT':'LONG',q.x,q.y-ph*.82);g.font=`700 ${Math.max(10,s*.9)}px -apple-system,BlinkMacSystemFont,Inter,sans-serif`;const ch=o.W.w[o.W.v];g.fillText((side<0?SHORT:LONG)[ch],q.x,q.y-ph*.55)})}});
    // runner (hoverboard rider)
    const pp=proj(st.px,1.6),s=pp.s,bob=Math.sin(st.bob)*s*.06;if(!(st.inv>0&&Math.floor(now/90)%2)){
      g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(pp.x,pp.y,s*.9,s*.18,0,0,7);g.fill();
      g.save();g.globalCompositeOperation='lighter';const bg2=g.createRadialGradient(pp.x,pp.y-s*.12,1,pp.x,pp.y-s*.12,s*1.2);bg2.addColorStop(0,'rgba(90,200,250,.8)');bg2.addColorStop(1,'rgba(90,200,250,0)');g.fillStyle=bg2;g.beginPath();g.ellipse(pp.x,pp.y-s*.1,s*1.2,s*.35,0,0,7);g.fill();g.restore();
      g.fillStyle='#e9f6ff';rrPath(g,pp.x-s*.75,pp.y-s*.28+bob,s*1.5,s*.16,s*.08);g.fill();
      g.fillStyle='#1d1f2a';rrPath(g,pp.x-s*.22,pp.y-s*1.45+bob,s*.44,s*1.15,s*.2);g.fill();
      g.fillStyle='#0a84ff';rrPath(g,pp.x-s*.24,pp.y-s*1.4+bob,s*.48,s*.5,s*.18);g.fill();
      g.fillStyle='#2b2d38';g.beginPath();g.arc(pp.x,pp.y-s*1.62+bob,s*.2,0,7);g.fill();g.fillStyle='rgba(90,200,250,.9)';rrPath(g,pp.x-s*.15,pp.y-s*1.66+bob,s*.3,s*.08,s*.04);g.fill()}
    g.save();g.globalCompositeOperation='lighter';st.parts.forEach(p=>{g.globalAlpha=Math.max(0,p.l);g.fillStyle='#ffd60a';g.beginPath();g.arc(p.x,p.y,2.5,0,7);g.fill()});g.restore();
    const vg=g.createRadialGradient(W/2,H*.6,Math.min(W,H)*.35,W/2,H*.6,Math.max(W,H)*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,W,H)}
  // loop
  let raf=0,prev=performance.now();
  function frame(now){raf=requestAnimationFrame(frame);if(!cv.isConnected){stop();return}const dt=window.WB_OPEN?0:Math.min(.05,(now-prev)/1000);prev=now;
    if(st.on){const target=14+D*12+Math.min(14,st.dist/120);st.speed+=(target-st.speed)*dt*.5;const dz=st.speed*dt;st.dist+=dz;st.bob+=dt*12;st.inv=Math.max(0,st.inv-dt);
      st.objs.forEach(o=>o.z-=dz);
      st.nextGate-=dz;if(st.nextGate<=0){addGate(140);st.nextGate=95-D*20+Math.random()*25}
      st.nextObs-=dz;if(st.nextObs<=0){addObs(140);st.nextObs=18+Math.random()*16-D*6}
      const gNext=st.objs.find(o=>o.type==='gate'&&!o.done);if(gNext&&gNext.z<120&&$('#gatecard').hidden)showGate(gNext);
      for(const o of st.objs){if(o.z>.5||o.z<-1.5||o.hit)continue;
        if(o.type==='gate'&&!o.done){passGate(o)}
        else if(o.type==='barrier'&&o.lane===st.lane&&!o.gateBar){o.hit=true;hit('Crashed into a barrier.')}
        else if(o.type==='barrier'&&o.gateBar&&st.lane===0){o.hit=true}
        else if(o.type==='coin'&&o.lane===st.lane){o.hit=true;st.coins++;tone(1500,.06,'sine',.06);const p=proj(st.px,1.6);for(let k=0;k<6;k++)st.parts.push({x:p.x,y:p.y-p.s,vx:(Math.random()-.5)*160,vy:-Math.random()*160,l:.6})}}
      st.objs=st.objs.filter(o=>o.z>-3&&!(o.type==='coin'&&o.hit));if(Math.floor(st.dist/10)!==Math.floor((st.dist-dz)/10))hud()}
    st.px+=(st.lane*LANE-st.px)*Math.min(1,dt*10);st.shake*=.86;st.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt});st.parts=st.parts.filter(p=>p.l>0);
    drawWorld(now)}
  raf=requestAnimationFrame(frame);
  function stop(){cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',onKey)}
  ACTIVE_GAME={stop};hud();
  $('#rngo').onclick=()=>{ac();startGameClock();$('#rnov').hidden=true;st.on=true;msg('Left = short. Right = long. Read the purple vowel.','ready')}}
