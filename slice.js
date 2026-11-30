// CHUNK SLICE: words fly up in real time. Swipe through the gaps where the word breaks into chunks.
function slice(){
  stopGames();const best=store.get('best_slice',0);let D=gd('slice').d;
  view.innerHTML=`<div class="enter"><div class="gamehead"><a class="back" href="#arcade">‹ Arcade</a><h2>Chunk Slice</h2><span class="count">Swipe to cut at the chunk lines</span></div>
  <div class="arena" id="arena">
    <div class="arena-hud"><div class="hudbox"><span>Score</span><b id="sS">0</b></div><div class="hudbox"><span>Lives</span><b><span class="lives" id="sL" style="display:inline-flex"><i></i><i></i><i></i></span></b></div><div class="hudbox"><span>Combo</span><b id="sC">×1</b></div><div class="hudbox"><span>Difficulty</span><b id="sD">${diffName(D)}</b></div><div class="hudbox hide-s"><span>Best</span><b>${best}</b></div></div>
    <div class="shotmsg" id="shotmsg"></div>
    <div class="overlay" id="sov"><div class="ovcard"><span class="eyebrow">Arcade · real time</span><h2>Chunk Slice</h2>
      <p>Words fly up the screen. <b>Swipe through the gaps</b> where the word breaks into chunks, like con | str | uc | tion. Cut every chunk line before the word falls.</p>
      <p class="sub">A wrong cut costs a life. Wild swiping counts as guessing. Orange letters show the shun chunk until you get good.</p>
      <div class="row center" style="margin-top:20px"><button class="btn pri lg" id="sgo">Play</button></div></div></div>
  </div></div>`;
  const arena=$('#arena'),cv=document.createElement('canvas');cv.className='arena-canvas';arena.prepend(cv);const g=cv.getContext('2d');
  let W=0,H=0,dpr=1;const fit=()=>{W=arena.clientWidth;H=arena.clientHeight;dpr=Math.min(devicePixelRatio,2);cv.width=W*dpr;cv.height=H*dpr};const ro=new ResizeObserver(fit);ro.observe(arena);fit();
  let bg=null;loadImg('img/hero.jpg').then(i=>bg=i).catch(()=>{});
  const st={on:false,over:false,score:0,lives:3,combo:1,t:0,next:1,words:[],pieces:[],sparks:[],swipe:null,trail:[],shake:0,
    bokeh:Array.from({length:46},()=>({x:Math.random(),y:Math.random(),r:1.5+Math.random()*5,s:.015+Math.random()*.04,a:.15+Math.random()*.4}))};
  const tw=()=>Math.max(18,Math.min(42,W/16)),gw=()=>tw()*.34;
  const grav=()=>H*(.30+D*.38);
  const hud=()=>{$('#sS').textContent=st.score;$('#sC').textContent='×'+st.combo;$('#sL').querySelectorAll('i').forEach((d,k)=>d.classList.toggle('off',k>=st.lives));$('#sD').textContent=diffName(D)};
  const msg=(t,c)=>gmsg(t,c);
  function spawn(){const Wd=pickWord(st.words.map(x=>x.W));const n=Wd.w.length,width=n*tw()+(n-1)*gw();
    const x=width/2+24+Math.random()*Math.max(1,W-width-48);const h=H*(.5+Math.random()*.22);
    st.words.push({W:Wd,x,y:H+tw()*1.2,vx:(W/2-x)*(.05+Math.random()*.08),vy:-Math.sqrt(2*grav()*h),cuts:new Set(),bad:new Set(),flash:0,width,born:st.t,hint:D<.55,gold:Math.random()<.08});COACH.ask(Wd)}
  const layout=w=>{const t=tw(),G=gw(),left=w.x-w.width/2;return{t,G,left,top:w.y-t*.68,bot:w.y+t*.68}};
  const gapX=(w,i)=>{const L=layout(w);return L.left+i*(L.t+L.G)-L.G/2};
  // any sensible chunking clears the word; only a cut inside shun is wrong
  function cut(w,i){if(w.cuts.has(i)||w.bad.has(i))return 0;const ok=i<=shunStart(w.W);const gx=gapX(w,i);
    if(ok){w.cuts.add(i);swish();for(let k=0;k<14;k++)st.sparks.push({x:gx,y:w.y,vx:(Math.random()-.5)*420,vy:(Math.random()-.5)*420,life:1,c:'#5ac8fa'});
      if(chunkValid(w.W,w.cuts).ok)clear(w);return 1}
    w.bad.add(i);w.flash=1;st.lives--;st.combo=1;st.shake=10;sfx.bad();adaptRecord(w.W,false,'chunk',{ms:(st.t-w.born)*1000});gdResult('slice',false);
    msg(`Don't cut inside <b>${w.W.c[w.W.c.length-1]}</b>. Shun stays together.`,'bad');hud();if(st.lives<=0)end();return -1}
  function clear(w){const v=chunkValid(w.W,w.cuts),parts=v.parts.concat([w.W.c[w.W.c.length-1]]);const pts=10*parts.length*st.combo*(w.gold?3:1);st.score+=pts;st.combo=Math.min(6,st.combo+1);
    const L=layout(w);let i0=0;parts.forEach((c,k)=>{const cx=L.left+(i0+c.length/2)*(L.t+L.G)-L.G/2;st.pieces.push({text:c,shun:k===parts.length-1,x:cx,y:w.y,vx:(cx-w.x)*2.4+(Math.random()-.5)*80,vy:w.vy*.4-120-Math.random()*120,rot:0,vr:(Math.random()-.5)*5,life:1.4});i0+=c.length});
    for(let k=0;k<40;k++)st.sparks.push({x:w.x,y:w.y,vx:(Math.random()-.5)*620,vy:(Math.random()-.5)*620,life:1,c:w.gold?'#ffd60a':['#0a84ff','#bf5af2','#ff9f0a','#30d158'][k%4]});
    say(w.W.w);sfx.good();adaptRecord(w.W,true,'chunk',{ms:(st.t-w.born)*1000});const before=D;D=gdResult('slice',true);if(D>before+.01)toast(`<b>Getting harder.</b> ${diffName(D)} mode: faster words, no orange hints soon.`);
    msg(`<b>+${pts}</b> ${parts.join(' | ')}${st.combo>2?` · combo ×${st.combo}`:''}`,'good');st.words=st.words.filter(x=>x!==w);hud()}
  function end(){if(st.over)return;stopGameClock();st.over=true;st.on=false;hsfx.buzzer();const b=store.get('best_slice',0),nb=st.score>b;if(nb)store.set('best_slice',st.score);checkBadges();
    $('#sov').hidden=false;$('#sov').innerHTML=`<div class="ovcard"><span class="eyebrow">Game over</span><h2>${st.score} points</h2><p>${nb?'New personal best.':`Best: ${Math.max(b,st.score)}`} · Difficulty: ${diffName(D)}</p><div class="row center" style="margin-top:18px"><button class="btn pri lg" id="sag">Play again</button><a class="btn lg" href="#arcade">Arcade</a></div></div>`;$('#sag').onclick=slice}
  // swipe input
  const P=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()}};
  cv.addEventListener('pointerdown',e=>{if(!st.on)return;try{cv.setPointerCapture(e.pointerId)}catch(_){};const p=P(e);st.swipe={last:p,good:0,bad:0,n:0};st.trail.push(p)});
  cv.addEventListener('pointermove',e=>{const s=st.swipe;if(!s||!st.on)return;const p=P(e),a=s.last;st.trail.push(p);
    for(const w of st.words.slice()){const L=layout(w);for(let i=1;i<w.W.w.length;i++){const gx=gapX(w,i);if((a.x-gx)*(p.x-gx)<=0&&a.x!==p.x){const t=(gx-a.x)/(p.x-a.x),yy=a.y+t*(p.y-a.y);if(yy>L.top-10&&yy<L.bot+10){const r=cut(w,i);if(r){s.n++;r>0?s.good++:s.bad++}}}}}
    s.last=p});
  const up=()=>{const s=st.swipe;st.swipe=null;if(!s)return;if(s.n>=4&&s.bad>=2){BOT_STAMP('WILD SWIPING');coachFlag('random');msg('GuardBot: wild swiping is guessing. Read the word, then cut where it breaks.','bad')}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  // loop
  let raf=0,prev=performance.now();
  function frame(now){raf=requestAnimationFrame(frame);if(!cv.isConnected){stop();return}const dt=window.WB_OPEN?0:Math.min(.05,(now-prev)/1000);prev=now;
    if(st.on){st.t+=dt;st.next-=dt;const maxW=1+Math.min(2,Math.floor(D*2+st.t/70));if(st.next<=0&&st.words.length<maxW){spawn();st.next=Math.max(1.1,3.1-D*1.4-st.t*.008)}
      for(const w of st.words.slice()){w.vy+=grav()*dt*(Math.abs(w.vy)<H*.12?.45:1);w.x+=w.vx*dt;w.y+=w.vy*dt;w.flash=Math.max(0,w.flash-dt*2.5);
        if(w.vy>0&&w.y>H+tw()*2){st.words=st.words.filter(x=>x!==w);st.lives--;st.combo=1;sfx.bad();adaptRecord(w.W,false,'chunk',{ms:9999});gdResult('slice',false);msg(`Missed <b>${w.W.c.join(' | ')}</b>.`,'bad');hud();if(st.lives<=0)end()}}}
    st.pieces.forEach(p=>{p.vy+=H*.9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.life-=dt});st.pieces=st.pieces.filter(p=>p.life>0);
    st.sparks.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92;p.life-=dt*1.8});st.sparks=st.sparks.filter(p=>p.life>0);
    st.trail=st.trail.filter(p=>now-p.t<220);st.shake*=.85;
    draw(now)}
  function draw(now){const sx=(Math.random()-.5)*st.shake,sy=(Math.random()-.5)*st.shake;g.setTransform(dpr,0,0,dpr,sx*dpr,sy*dpr);
    g.fillStyle='#04050a';g.fillRect(-20,-20,W+40,H+40);
    if(bg){const z=1.08+Math.sin(now/7000)*.04,sc=Math.max(W/bg.width,H/bg.height)*z;g.globalAlpha=.42;g.drawImage(bg,(W-bg.width*sc)/2+Math.sin(now/9000)*20,(H-bg.height*sc)/2,bg.width*sc,bg.height*sc);g.globalAlpha=1}
    const vg=g.createLinearGradient(0,0,0,H);vg.addColorStop(0,'rgba(4,5,12,.55)');vg.addColorStop(1,'rgba(4,5,12,.85)');g.fillStyle=vg;g.fillRect(0,0,W,H);
    g.save();g.globalCompositeOperation='lighter';st.bokeh.forEach(b=>{b.y-=b.s*.016;if(b.y<-.05)b.y=1.05;g.fillStyle=`rgba(90,160,255,${b.a*.35})`;g.beginPath();g.arc(b.x*W,b.y*H,b.r,0,7);g.fill()});g.restore();
    // words
    for(const w of st.words){const L=layout(w);const ss=shunStart(w.W);g.font=`600 ${L.t*.72}px -apple-system,BlinkMacSystemFont,Inter,sans-serif`;g.textAlign='center';g.textBaseline='middle';
      [...w.W.w].forEach((ch,i)=>{const x=L.left+i*(L.t+L.G);g.fillStyle=w.flash>0?`rgba(255,69,58,${.25+w.flash*.4})`:w.gold?'rgba(255,214,10,.22)':'rgba(255,255,255,.12)';rrPath(g,x,L.top,L.t,L.bot-L.top,L.t*.22);g.fill();g.strokeStyle=w.gold?'rgba(255,214,10,.7)':'rgba(255,255,255,.28)';g.lineWidth=1;g.stroke();
        g.fillStyle=w.hint&&i>=ss?'#ff9f0a':'aeiou'.includes(ch)?'#d9a6ff':'#fff';g.fillText(ch,x+L.t/2,w.y+1)});
      w.cuts.forEach(i=>{const gx=gapX(w,i);g.save();g.shadowColor='#0a84ff';g.shadowBlur=14;g.strokeStyle='#5ac8fa';g.lineWidth=3;g.beginPath();g.moveTo(gx,L.top-8);g.lineTo(gx,L.bot+8);g.stroke();g.restore()});
      w.bad.forEach(i=>{const gx=gapX(w,i);g.strokeStyle='#ff453a';g.lineWidth=3;g.beginPath();g.moveTo(gx,L.top-6);g.lineTo(gx,L.bot+6);g.stroke()})}
    // flying chunk pieces
    st.pieces.forEach(p=>{g.save();g.globalAlpha=Math.max(0,Math.min(1,p.life));g.translate(p.x,p.y);g.rotate(p.rot);const t=tw();g.font=`700 ${t*.8}px -apple-system,BlinkMacSystemFont,Inter,sans-serif`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(p.text).width+t*.6;
      g.fillStyle=p.shun?'rgba(255,159,10,.25)':'rgba(10,132,255,.3)';rrPath(g,-w/2,-t*.6,w,t*1.2,t*.3);g.fill();g.fillStyle=p.shun?'#ffb340':'#fff';g.fillText(p.text,0,1);g.restore()});
    g.save();g.globalCompositeOperation='lighter';st.sparks.forEach(p=>{g.globalAlpha=Math.max(0,p.life);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,2.2,0,7);g.fill()});g.restore();
    // blade trail
    if(st.trail.length>1){g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';for(let k=1;k<st.trail.length;k++){const a=st.trail[k-1],b=st.trail[k],f=k/st.trail.length;g.strokeStyle=`rgba(140,210,255,${f})`;g.lineWidth=1+f*7;g.shadowColor='#0a84ff';g.shadowBlur=16;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}g.restore()}}
  raf=requestAnimationFrame(frame);
  function stop(){cancelAnimationFrame(raf);ro.disconnect()}
  ACTIVE_GAME={stop};hud();
  $('#sgo').onclick=()=>{ac();startGameClock();$('#sov').hidden=true;st.on=true;st.next=.6;msg('Swipe through the gaps between chunks.','ready')}}
