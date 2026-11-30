// ARCADE ENGINE: photo-real scenes (made in ChatGPT) with simple two-tap controls.
// Every shot is earned with a word. Difficulty adapts to how the player is going.
let ACTIVE_GAME=null;
function stopGames(){if(ACTIVE_GAME){try{ACTIVE_GAME.stop()}catch(e){}ACTIVE_GAME=null}}
function noiseBurst(dur=.3,type='bandpass',freq=2000,gain=.25,q=1){if(S.muted)return;const a=ac();if(!a)return;const n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=a.createGain();const t=a.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+Math.min(.08,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(a.destination);s.start()}
const hsfx={swish(){noiseBurst(.35,'highpass',3500,.35)},rim(){tone(1750,.18,'triangle',.08);tone(2630,.12,'triangle',.05)},thud(){tone(85,.16,'sine',.25);noiseBurst(.08,'lowpass',500,.3)},cheer(){noiseBurst(1.8,'bandpass',1100,.25,.5)},groan(){noiseBurst(1,'lowpass',500,.18)},buzzer(){tone(196,.9,'square',.07);tone(207,.9,'square',.05)},kick(){noiseBurst(.1,'lowpass',600,.5);tone(95,.12,'sine',.3)}};
function BOT_STAMP(text){siren();const a=$('#alarm');a.classList.remove('on');void a.offsetWidth;a.classList.add('on');const s=document.createElement('div');s.className='stamp';s.textContent=text;document.body.appendChild(s);setTimeout(()=>s.remove(),1700)}
// distractors are always broken chunkings (cut inside shun, or all single letters), never another valid way
function splitsFor(W){const correct=W.c.join(' | '),end=W.c[W.c.length-1],front=W.c.slice(0,-1),pre=front.length?front.slice(0,-1).concat([front[front.length-1]]).join(' | '):'';
  const bad=[`${pre}${end[0]} | ${end.slice(1)}`,`${pre} | ${end.slice(0,2)} | ${end.slice(2)}`,`${W.w.slice(0,shunStart(W)).split('').join(' | ')} | ${end}`].filter(s=>s!==correct);
  return{correct,options:shuffle([correct,...shuffle([...new Set(bad)]).slice(0,2)])}}

// ---------- images ----------
const IMG_CACHE={};
function loadImg(src){return IMG_CACHE[src]||(IMG_CACHE[src]=new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src}))}
function keyMagenta(img){const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const d=g.getImageData(0,0,c.width,c.height),p=d.data;
  for(let i=0;i<p.length;i+=4){const r=p[i],gr=p[i+1],b=p[i+2];const m=Math.min(r,b)-gr;if(m>85&&r>150&&b>150){p[i+3]=0}else if(m>30&&r>120&&b>120){p[i+3]=Math.max(0,Math.min(255,Math.round(255*(85-m)/55)));p[i]=Math.min(r,gr+40);p[i+2]=Math.min(b,gr+40)}}
  g.putImageData(d,0,0);return c}
function bboxOf(c,x0,y0,w,h){const d=c.getContext('2d').getImageData(x0,y0,w,h).data;let a=w,b=h,e=0,f=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){if(d[(y*w+x)*4+3]>60){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}}return{x:x0+a,y:y0+b,w:Math.max(1,e-a+2),h:Math.max(1,f-b+2)}}
let SPRITES=null;
async function sprites(){if(SPRITES)return SPRITES;const[k,s]=await Promise.all([loadImg('game/keeper.png'),loadImg('game/sprites.png')]);
  const kc=keyMagenta(k),sc=keyMagenta(s);const KW=kc.width,KH=kc.height;
  const keeper={c:kc,stand:bboxOf(kc,0,0,Math.floor(KW*.36),KH),dive:bboxOf(kc,Math.floor(KW*.36),0,Math.floor(KW*.64),KH)};
  const SW=sc.width/3,SH=sc.height/2,ins=.05;const cell=(col,row)=>bboxOf(sc,Math.floor(col*SW+SW*ins),Math.floor(row*SH+SH*ins),Math.floor(SW*(1-2*ins)),Math.floor(SH*(1-2*ins)));
  SPRITES={keeper,sheet:sc,cars:[cell(0,0),cell(1,0),cell(2,0),cell(0,1),cell(1,1)],chicken:cell(2,1)};return SPRITES}

// ---------- the word challenge before every shot ----------
function readChallenge(el,done,{game}={}){
  const W=pickWord();const kinds=['chunk','sl','end','split'];if(SAY.d)kinds.push('say','say');const kind=kinds[Math.random()*kinds.length|0];
  el.hidden=false;el.className='chal in';let answered=false;const t0=Date.now();COACH.ask(W);
  const fin=(ok,why,choice)=>{if(answered)return;answered=true;adaptRecord(W,ok,kind==='say'?'read':kind,{choice,firstLetter:!!(why&&why.startsWith('guess:'))});
    setTimeout(()=>{el.className='chal out';setTimeout(()=>{el.hidden=true;done(ok,W,why)},260)},ok?380:1100)};
  const tooFast=()=>Date.now()-t0<900;
  const head=(t)=>`<div class="chhead"><span class="chstep">Step 1 of 3</span><span class="chtitle">${t}</span></div>`;
  if(kind==='chunk'){el.innerHTML=`${head('Chunk it to earn your shot')}<p class="chsub">Drop a line just before shun, then group the rest in 2s and 3s. Any sensible chunking works.</p><div class="word" id="kw"></div><div class="row center"><button class="btn pri" id="klock">Chunk it</button></div>`;
    const C=chopper($('#kw'),W);$('#klock').onclick=()=>{if(!C.cuts.size){toast('Drop some chunk lines first. Start just before shun.');return}const v=chunkValid(W,C.cuts);if(v.ok)C.solveMine();else{C.solve(true);toast(chunkNudge(W,v))}fin(v.ok)}}
  else if(kind==='sl'){const ch=W.w[W.v],s0=chunkStarts(W);el.innerHTML=`${head(`Is it a short ${SHORT[ch]} or a long ${LONG[ch]} in this word?`)}<p class="chsub">Flip it: read the word with a short ${ch}, then a long ${ch}. Which one is a real word?</p><div class="chword">${W.c.map((c,k)=>k===W.c.length-1?`<span class="s">${c}</span>`:markV(W,c,s0[k])).join('<span class="c">|</span>')}</div><div class="row center"><button class="btn ans" data-k="short">Short ${SHORT[ch]}</button><button class="btn ans" data-k="long">Long ${LONG[ch]}</button></div>`;
    el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{b.classList.add(b.dataset.k===W.s?'right':'wrong');fin(b.dataset.k===W.s,null,b.dataset.k)})}
  else if(kind==='end'){const end=W.c[W.c.length-1];el.innerHTML=`${head('Which "shun" ending?')}<p class="chsub">Listen to the word. Is it spelled -tion or -ssion?</p><div class="chword">${W.w.slice(0,shunStart(W))}<span class="s">_____</span></div><div class="row center"><button class="btn ans" data-e="tion">-tion</button><button class="btn ans" data-e="ssion">-ssion</button><button class="btn" id="khear">Hear it again</button></div>`;
    setTimeout(()=>say(W.w),250);$('#khear').onclick=()=>say(W.w);el.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{b.classList.add(b.dataset.e===end?'right':'wrong');fin(b.dataset.e===end)})}
  else if(kind==='split'){const{correct,options}=splitsFor(W);el.innerHTML=`${head('Which one is chunked right?')}<p class="chsub">Only one of these has the cuts in the right places.</p><div class="chword">${W.w}</div><div class="choices">${options.map(o=>`<button class="btn ans" data-o="${o}">${o}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{el.querySelectorAll('[data-o]').forEach(x=>{if(x.dataset.o===correct)x.classList.add('right')});if(b.dataset.o!==correct)b.classList.add('wrong');fin(b.dataset.o===correct)})}
  else{el.innerHTML=`${head('Read this word out loud')}<p class="chsub">Tap the mic and say the whole word. Chunk it in your head first. GuardBot is listening for guesses.</p><div class="chword">${shunHL(W.w)}</div><div class="row center">${micHTML('kmic')}</div><div class="heard" id="kheard"></div>`;
    bindMic($('#kmic'),W,$('#kheard'),res=>{if(res.kind==='ok')fin(true);else if(res.kind==='guess')fin(false,'guess:'+res.heard);else if(res.kind==='wrong')fin(false,'wrong:'+res.heard)})}}

// ---------- shared stage ----------
const DIFF_NAMES=['Rookie','Amateur','Pro','All-Star','Legend'];const diffName=d=>DIFF_NAMES[Math.min(4,Math.floor(d*5))];
function stageHTML(o){return `<div class="enter"><div class="gamehead"><a class="back" href="#arcade">‹ Arcade</a><h2>${o.title}</h2><span class="count">${o.sub}</span></div>
  <div class="arena" id="arena">
    <div class="arena-hud">${o.hud}<div class="hudbox"><span>Difficulty</span><b id="gDiff">Rookie</b></div><div class="hudbox hide-s"><span>Best</span><b>${store.get(o.bestKey,0)}</b></div></div>
    <div class="shotmsg" id="shotmsg"></div>
    <div class="pm" id="pm" hidden><div class="pmlab top" id="pmTop"></div><div class="pmtrack"><div class="pmzone" id="pmZone"></div><div class="pmbad" id="pmBad"></div><div class="pmfill" id="pmFill"></div></div><div class="pmlab" id="pmBot"></div></div>
    <div class="chal" id="chal" hidden></div>
    <div class="ctl" id="ctl" hidden><div class="steps"><span data-s="1">1 · Word</span><span data-s="2">2 · Aim</span><span data-s="3">3 · Power</span></div><div class="ctlrow"><p id="ctlText"></p><button class="btn pri lg" id="ctlBtn">Lock</button></div></div>
    <div class="overlay" id="gov"><div class="ovcard"><span class="eyebrow">${o.tag}</span><h2>${o.title}</h2>${o.howto}<div class="row center" style="margin-top:20px"><button class="btn pri lg" id="gstart">Play</button></div></div></div>
  </div></div>`}
function makeStage(arena,bg){const cv=document.createElement('canvas');cv.className='arena-canvas';arena.prepend(cv);const g=cv.getContext('2d');
  const S2={cv,g,W:0,H:0,dpr:1,img:null,zoom:1,bz:1,pan:0,shake:0,fl:[],
    fit(){S2.W=arena.clientWidth;S2.H=arena.clientHeight;S2.dpr=Math.min(devicePixelRatio,2);cv.width=S2.W*S2.dpr;cv.height=S2.H*S2.dpr},
    // map normalised image coords to the screen (photo is drawn "cover", centred, with zoom)
    map(nx,ny){const im=S2.img;if(!im)return[nx*S2.W,ny*S2.H];const sc=Math.max(S2.W/im.width,S2.H/im.height)*S2.zoom*S2.bz;const dw=im.width*sc,dh=im.height*sc;return[(S2.W-dw)/2+nx*dw+S2.pan,(S2.H-dh)*.5+ny*dh]},
    unit(){const im=S2.img;if(!im)return S2.H;return Math.max(S2.W/im.width,S2.H/im.height)*S2.zoom*S2.bz*im.height},
    // living camera: slow breathing zoom + drift, shake on big moments, crowd camera flashes
    drawBg(){const g2=S2.g,k=performance.now();S2.bz=1.02+.014*Math.sin(k/3300);S2.pan=Math.sin(k/4700)*S2.W*.007;const sx=(Math.random()-.5)*S2.shake,sy=(Math.random()-.5)*S2.shake;S2.shake*=.88;
      g2.setTransform(S2.dpr,0,0,S2.dpr,sx*S2.dpr,sy*S2.dpr);g2.fillStyle='#000';g2.fillRect(-20,-20,S2.W+40,S2.H+40);const im=S2.img;if(!im)return;const[a,b]=S2.map(0,0),[c,d]=S2.map(1,1);g2.drawImage(im,a,b,c-a,d-b);
      if(Math.random()<.05)S2.fl.push(crowdFlash(S2));g2.save();g2.globalCompositeOperation='lighter';S2.fl.forEach(f=>{f.l-=.06;const gr=g2.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);gr.addColorStop(0,`rgba(255,255,255,${Math.max(0,f.l)})`);gr.addColorStop(1,'rgba(255,255,255,0)');g2.fillStyle=gr;g2.beginPath();g2.arc(f.x,f.y,f.r,0,7);g2.fill()});g2.restore();S2.fl=S2.fl.filter(f=>f.l>0)}};
  const ro=new ResizeObserver(()=>S2.fit());ro.observe(arena);S2.fit();S2.ro=ro;loadImg(bg).then(i=>S2.img=i);return S2}
const crowdFlash=S2=>({x:Math.random()*S2.W,y:S2.H*(.12+Math.random()*.42),r:4+Math.random()*9,l:1});
// two-tap meter controller
function meters(st){return{
  aim(t,a0,a1,speed){const k=(Math.sin(t/1000*Math.PI*speed)+1)/2;return a0+(a1-a0)*k},
  power(t,speed){const ph=(t/1000*speed)%2;return ph<1?ph:2-ph}}}
function showCtl(step,text,btn){$('#ctl').hidden=false;$('#ctlText').innerHTML=text;$('#ctlBtn').textContent=btn;$('#ctl').querySelectorAll('[data-s]').forEach(s=>s.className=+s.dataset.s<step?'done':+s.dataset.s===step?'now':'')}
const hideCtl=()=>$('#ctl').hidden=true;
function gmsg(t,cls=''){const m=$('#shotmsg');if(!m)return;m.className='shotmsg '+cls;m.innerHTML=t;void m.offsetWidth;m.classList.add('show');clearTimeout(gmsg.t);gmsg.t=setTimeout(()=>m.classList.remove('show'),2600)}
function blockedMsg(why){if(why&&why.startsWith('guess:'))return `GuardBot: GUESS DETECTED. You said "${why.slice(6)}". No shot.`;if(why==='fast')return 'GuardBot: way too fast. That was a guess. No shot.';if(why&&why.startsWith('wrong:'))return `GuardBot: GUESS DETECTED. You said "${why.slice(6)}". No shot.`;return 'Not this time. No shot, but have another go.'}

// ---------- ball drawings ----------
function drawFooty(g,x,y,r,rot){g.save();g.translate(x,y);g.rotate(.25);const ry=Math.max(.32,Math.abs(Math.cos(rot)));g.scale(1,ry);
  g.fillStyle='rgba(0,0,0,.0)';const gr=g.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r*1.1);gr.addColorStop(0,'#e0463a');gr.addColorStop(.55,'#a51d16');gr.addColorStop(1,'#4c0907');g.fillStyle=gr;g.beginPath();g.ellipse(0,0,r,r*.62,0,0,7);g.fill();
  g.strokeStyle='rgba(40,0,0,.6)';g.lineWidth=Math.max(1,r*.05);g.beginPath();g.ellipse(0,0,r*.98,r*.6,0,0,7);g.stroke();g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.stroke();
  if(Math.cos(rot)>0){g.strokeStyle='#f6f1e6';g.lineWidth=Math.max(1,r*.06);for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*r*.1,-r*.32);g.lineTo(i*r*.1,-r*.18);g.stroke()}}
  g.restore()}
function drawSoccer(g,x,y,r,rot){g.save();g.translate(x,y);const gr=g.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05);gr.addColorStop(0,'#ffffff');gr.addColorStop(.7,'#e6e6e6');gr.addColorStop(1,'#8d8d8d');g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();
  g.save();g.beginPath();g.arc(0,0,r,0,7);g.clip();g.rotate(rot);g.fillStyle='#1d1d1f';const pent=(cx,cy,s)=>{g.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*s,cy+Math.sin(a)*s)}g.fill()};
  pent(0,0,r*.32);for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;pent(Math.cos(a)*r*.82,Math.sin(a)*r*.82,r*.26)}g.restore();
  const sh=g.createRadialGradient(r*.3,r*.35,r*.2,0,0,r);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=sh;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore()}
function drawBball(g,x,y,r,rot){g.save();g.translate(x,y);const gr=g.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05);gr.addColorStop(0,'#f6913e');gr.addColorStop(.6,'#d9621c');gr.addColorStop(1,'#7a2f0a');g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();
  g.save();g.beginPath();g.arc(0,0,r,0,7);g.clip();g.rotate(rot);g.strokeStyle='#1b0d05';g.lineWidth=Math.max(1,r*.07);g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();g.beginPath();g.arc(-r*1.15,0,r*.85,-.9,.9);g.stroke();g.beginPath();g.arc(r*1.15,0,r*.85,Math.PI-.9,Math.PI+.9);g.stroke();g.restore();g.restore()}
const shadowAt=(g,x,y,rx)=>{g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x,y,rx,rx*.28,0,0,7);g.fill()};
const bez=(a,b,c,t)=>(1-t)*(1-t)*a+2*(1-t)*t*b+t*t*c;


// ---------- one engine, three sports: REAL 3D ball physics, projected onto the ChatGPT photo ----------
// World in metres: X right, Y up, Z away from the camera. Each photo's camera is calibrated from real sizes
// (AFL goal posts 6.4 m apart, soccer goal 7.32 m wide, basketball rim 0.457 m across).
const SPORTS={
 footy:{title:'Set Shot',sub:'Through the big sticks',tag:'Aussie rules · real physics',bg:'game/footy_bg.jpg',bestKey:'best_footy',rounds:10,
  howto:`<p><b>1. Answer the word</b> to earn the kick. <b>2. Tap to lock your aim</b> as the marker sweeps across the posts. <b>3. Tap to lock your power</b> when the bar is in the green.</p><p class="sub">Real physics: too soft falls short, too hard hooks, and the wind pushes the ball. Between the tall posts is a goal (6). Between a tall and a short post is a behind (1).</p>`,
  cam:{D:30,sx:(.586-.414)/6.4,line:.778,h:1.7},ball:{X:0,Y:1.25,Z:6,R:.15},
  posts:[{x:-3.2,h:12.4,goal:1},{x:3.2,h:12.4,goal:1},{x:-8.19,h:7.25},{x:8.19,h:7.25}],line:.778,aim:[.22,.78]},
 penalty:{title:'Penalty Shootout',sub:'Beat the keeper',tag:'Soccer · real physics',bg:'game/soccer_bg.jpg',bestKey:'best_penalty',rounds:10,
  howto:`<p><b>1. Answer the word</b> to step up. <b>2. Tap to lock your aim</b> left to right. <b>3. Tap to lock your power.</b> More power is a higher shot. Hit the red and it sails over the bar.</p><p class="sub">Real physics: the ball can ping off the posts and the keeper actually gets a hand to it. Corners are hardest to save.</p>`,
  cam:{D:11,sx:.572/7.32,line:.662,h:1.6},ball:{X:0,Y:.11,Z:6.5,R:.11},goal:{l:.214,r:.786,bar:.324,line:.662,hw:3.66,h:2.44},aim:[.17,.83]},
 hoops:{title:'Hoops',sub:'Earn every shot',tag:'Basketball · real physics',bg:'game/hoops_bg.jpg',bestKey:'best_hoops',time:60,
  howto:`<p><b>1. Answer the word</b> to get the ball. <b>2. Tap to lock your aim</b> when the marker is on the rim. <b>3. Tap to lock your power</b> in the green.</p><p class="sub">Real physics: a proper arc that rattles on the rim and banks off the glass. Two in a row moves you to the three-point line.</p>`,
  cam:{D:4.2,sx:.064/.457,line:.949,h:1.9},ball:{X:0,Y:1.6,Z:1.5,R:.12},rim:{x:.5,y:.19,hw:.032,net:.285,Y:3.05,R:.2286,tube:.012,BZ:.38},aim:[.36,.64]}};

function sport(key){
  stopGames();const C=SPORTS[key];const gkey=key;
  const hud=C.time?`<div class="hudbox"><span>Score</span><b id="gS">0</b></div><div class="hudbox"><span>Clock</span><b id="gN">${C.time}</b></div>`:`<div class="hudbox"><span>${key==='penalty'?'Goals':'Points'}</span><b id="gS">0</b></div><div class="hudbox"><span>${key==='penalty'?'Penalty':'Kick'}</span><b id="gN">1/${C.rounds}</b></div>${key==='footy'?'<div class="hudbox"><span>Wind</span><b id="gW">0</b></div>':''}`;
  view.innerHTML=stageHTML({...C,hud});
  const arena=$('#arena'),S2=makeStage(arena,C.bg),M=meters();const g=S2.g;
  let SP=null;if(key==='penalty')sprites().then(s=>SP=s).catch(()=>{});
  const st={phase:'intro',n:0,score:0,streak:0,time:C.time||0,d:gd(gkey).d,aimX:.5,pow:0,wind:0,ball:null,keeper:{state:'stand',side:0,t:0,X:0},deep:false,running:false,red:.86};
  const hudUp=()=>{$('#gS').textContent=st.score;if(C.time){$('#gN').textContent=Math.max(0,Math.ceil(st.time))}else $('#gN').textContent=`${Math.min(st.n+1,C.rounds)}/${C.rounds}`;if($('#gW'))$('#gW').textContent=(st.wind>0?'→ ':st.wind<0?'← ':'')+Math.abs(st.wind).toFixed(1);$('#gDiff').textContent=diffName(st.d)};
  const speedAim=()=>.45+st.d*1.05+(st.deep?.15:0),speedPow=()=>.55+st.d*1.0;
  const zone=()=>{const w=.30-.17*st.d-(st.deep?.04:0);const c=key==='hoops'?.62:.68;return[c-w/2,c+w/2]};
  // camera projection: world metres -> screen pixels (k = pixels per metre at that depth)
  const AR=()=>S2.img?S2.img.width/S2.img.height:16/9;
  function P(X,Y,Z){const c=C.cam,s=c.sx*c.D/Math.max(.4,Z),yH=c.line-c.h*c.sx*AR();const[px,py]=S2.map(.5+X*s,yH+(c.h-Y)*s*AR());const[a]=S2.map(0,0),[b]=S2.map(1,0);return{x:px,y:py,k:s*(b-a)}}
  function setupPM(){const pm=$('#pm');pm.hidden=false;const z=zone();
    if(key==='penalty'){st.red=.86-.08*st.d;$('#pmZone').style.cssText='display:none';$('#pmBad').style.cssText=`bottom:${st.red*100}%;top:0`;$('#pmTop').textContent='Over';$('#pmBot').textContent='Low'}
    else{$('#pmBad').style.cssText='display:none';$('#pmZone').style.cssText=`bottom:${z[0]*100}%;height:${(z[1]-z[0])*100}%`;$('#pmTop').textContent='Too hard';$('#pmBot').textContent='Too soft'}}
  function next(){if(st.phase==='over')return;if(!C.time&&st.n>=C.rounds)return end();
    st.phase='chal';if(key==='footy')st.wind=+((Math.random()*2-1)*(.6+st.d*3)).toFixed(1);hudUp();$('#pm').hidden=true;$('#ctl').hidden=true;
    st.keeper={state:'stand',side:0,t:0,X:0};st.ball=null;
    readChallenge($('#chal'),(ok,W,why)=>{if(st.phase==='over')return;
      if(!ok){if(why&&why.startsWith('guess'))BOT_STAMP('GUESS DETECTED');gmsg(blockedMsg(why),'bad');if(!C.time)st.n++;st.streak=0;st.d=gdResult(gkey,false);hudUp();setTimeout(next,1500);return}
      sfx.good();st.phase='aim';st.t0=performance.now();$('#ctlBtn').disabled=false;showCtl(2,key==='footy'?`Tap when the marker is between the tall posts. Wind ${st.wind>0?'→':'←'} ${Math.abs(st.wind).toFixed(1)}`:key==='penalty'?'Tap to aim. Corners are hardest to save.':'Tap when the marker is on the rim.','Lock aim')})}
  function lock(){if(window.WB_OPEN)return;if(st.phase==='aim'){st.phase='power';st.t0=performance.now();setupPM();sfx.click();showCtl(3,key==='penalty'?'Tap to set the height. Stay out of the red.':'Tap when the bar is in the green.','Lock power')}
    else if(st.phase==='power'){sfx.click();hideCtl();shoot()}}
  $('#ctlBtn').onclick=lock;S2.cv.addEventListener('pointerdown',()=>{if(st.phase==='aim'||st.phase==='power')lock()});
  const onKey=e=>{if((e.code==='Space'||e.key==='Enter')&&(st.phase==='aim'||st.phase==='power')){e.preventDefault();lock()}};addEventListener('keydown',onKey);

  // ---------- launch: aim + power become a real velocity ----------
  function shoot(){st.phase='flight';hsfx.kick();$('#pm').hidden=true;const p=st.pow,c=C.cam,B=C.ball;const Xt=(st.aimX-.5)/c.sx;
    const b={X:B.X,Y:B.Y,Z:B.Z,R:B.R,vx:0,vy:0,vz:0,rot:0,spin:0,t:0,res:null,crossed:false,touchRim:false,touchBoard:false,trail:[]};
    if(key==='footy'){const[z0,z1]=zone(),zc=(z0+z1)/2,th=34*Math.PI/180,d=c.D-B.Z,yT=7.5-B.Y;const v0=Math.sqrt(9.81*d*d/(2*Math.cos(th)**2*(d*Math.tan(th)-yT)));
      const v=v0*(1+(p-zc)*.9),tf=d/(v*Math.cos(th));b.vz=v*Math.cos(th);b.vy=v*Math.sin(th);b.vx=Xt/tf;if(p>z1)b.vx+=(Math.random()<.5?-1:1)*(1.2+(p-z1)*14);b.spin=-14}
    else if(key==='penalty'){const T=.42,Yt=.15+p*2.75;b.vz=(c.D-B.Z)/T;b.vx=Xt/T+(Math.random()-.5)*.6;b.vy=(Yt-B.Y+.5*9.81*T*T)/T;b.spin=10;
      const side=st.aimX<.44?-1:st.aimX>.56?1:0,guessP=.28+.42*st.d;const ks=Math.random()<guessP?side:[-1,0,1].filter(s=>s!==side)[Math.random()*2|0];st.keeper={state:'dive',side:ks,t:0,X:0,reach:1.7+1.5*st.d}}
    else{const[z0,z1]=zone(),zc=(z0+z1)/2,R=C.rim,th=65*Math.PI/180,d=c.D-B.Z,h=R.Y-B.Y;const v0=Math.sqrt(9.81*d*d/(2*Math.cos(th)**2*(d*Math.tan(th)-h)));
      const dp=p-zc,zw=(z1-z0)/2,inz=Math.max(-zw,Math.min(zw,dp)),out=dp-inz;const v=v0*(1+inz*.09+out*.6),tf=d/(v*Math.cos(th));b.vz=v*Math.cos(th);b.vy=v*Math.sin(th);b.vx=Xt/tf;b.spin=-9}
    st.ball=b}
  // keeper hit circles (metres, on the plane just in front of the goal line)
  function keeperCircles(){const k=st.keeper;if(k.state==='stand')return[{x:k.X,y:1.05,r:.42},{x:k.X-.55,y:1.3,r:.2},{x:k.X+.55,y:1.3,r:.2}];
    const e=1-Math.pow(1-Math.min(1,Math.max(0,(k.t-.12)/.42)),3);if(k.side===0){const lift=.45*Math.sin(e*Math.PI);return[{x:0,y:1.1+lift,r:.45},{x:0,y:1.9+lift,r:.35}]}
    const X=k.side*k.reach*e,lift=.55*Math.sin(e*Math.PI*.85);return[-1,-.5,0,.5].map(j=>({x:X+k.side*j*.45,y:.75+lift+j*.05,r:.32})).concat([{x:X+k.side*1.05,y:1.0+lift,r:.3}])}
  function physics(b,dt){const pz=b.Z,py=b.Y;b.vy-=9.81*dt;if(key==='footy')b.vx+=st.wind*.8*dt;
    const sp=Math.hypot(b.vx,b.vy,b.vz),k=key==='footy'?.005:key==='penalty'?.007:0;b.vx-=k*sp*b.vx*dt;b.vy-=k*sp*b.vy*dt;b.vz-=k*sp*b.vz*dt;
    b.X+=b.vx*dt;b.Y+=b.vy*dt;b.Z+=b.vz*dt;b.rot+=b.spin*dt;b.t+=dt;b.maxZ=Math.max(b.maxZ||0,b.Z);
    if(b.Y<b.R){b.Y=b.R;if(b.vy<-1)hsfx.thud();b.vy=-b.vy*(key==='footy'?.45:key==='penalty'?.5:.62);b.vx*=.82;b.vz*=.82;if(key==='footy'&&Math.abs(b.vy)>1)b.vx+=(Math.random()-.5)*3;b.spin*=.6}
    const D=C.cam.D;
    if(key==='footy'){if(!b.crossed&&pz<D&&b.Z>=D){b.crossed=true;
        for(const ps of C.posts){if(Math.abs(b.X-ps.x)<.12+b.R&&b.Y<ps.h){b.Z=D-.01;b.vz=-Math.abs(b.vz)*.35;b.vx+=Math.sign(b.X-ps.x||1)*3;hsfx.rim();S2.shake=8;b.res={kind:'post',pts:1};return}}
        const ax=Math.abs(b.X);b.res=ax<3.2?{kind:'goal',pts:6}:ax<8.19?{kind:'behind',pts:1}:{kind:'out',pts:0}}}
    else if(key==='penalty'){const G=C.goal,Zk=D-.25;
      if(!b.kchk&&pz<Zk&&b.Z>=Zk){b.kchk=true;for(const c of keeperCircles()){const dd=Math.hypot(b.X-c.x,b.Y-c.y);if(dd<c.r+b.R){b.Z=Zk-.02;b.vz=-Math.abs(b.vz)*.3;b.vx+=(b.X-c.x)*6;b.vy=Math.abs(b.vy)*.5+2;hsfx.thud();b.res={kind:'save',pts:0};return}}}
      if(!b.crossed&&pz<D&&b.Z>=D){b.crossed=true;const nearPost=[-G.hw,G.hw].find(x=>Math.abs(b.X-x)<.06+b.R&&b.Y<G.h+b.R),nearBar=Math.abs(b.Y-G.h)<.06+b.R&&Math.abs(b.X)<G.hw;
        if(nearPost!==undefined||nearBar){b.Z=D-.01;b.vz=-Math.abs(b.vz)*.5;if(nearPost!==undefined)b.vx+=Math.sign(b.X-nearPost||1)*2.5;else b.vy=-Math.abs(b.vy)*.6;hsfx.rim();S2.shake=8;b.res={kind:'woodwork',pts:0};return}
        if(Math.abs(b.X)<G.hw-b.R&&b.Y<G.h-b.R){b.res={kind:'goal',pts:1};b.inNet=true}else b.res={kind:b.Y>=G.h?'over':'wide',pts:0}}
      if(b.inNet){const f=Math.pow(.02,dt);b.vz*=f;b.vx*=f;if(b.Z>D+1.8){b.Z=D+1.8;b.vz=0}}}
    else{const R=C.rim,BZ=D+R.BZ;
      const dx=b.X,dz=b.Z-D,L=Math.hypot(dx,dz)||1e-6,cx=dx/L*R.R,cz=D+dz/L*R.R;const nx=b.X-cx,ny=b.Y-R.Y,nz=b.Z-cz,dl=Math.hypot(nx,ny,nz);
      if(dl<b.R+R.tube){const ux=nx/dl,uy=ny/dl,uz=nz/dl;b.X=cx+ux*(b.R+R.tube+.001);b.Y=R.Y+uy*(b.R+R.tube+.001);b.Z=cz+uz*(b.R+R.tube+.001);const vn=b.vx*ux+b.vy*uy+b.vz*uz;if(vn<0){b.vx-=1.6*vn*ux;b.vy-=1.6*vn*uy;b.vz-=1.6*vn*uz;b.vx*=.82;b.vy*=.82;b.vz*=.82;if(Math.abs(vn)>.6){hsfx.rim();S2.shake=4}}b.touchRim=true}
      if(b.Z+b.R>BZ&&pz+b.R<=BZ&&Math.abs(b.X)<.915&&b.Y>2.9&&b.Y<3.97&&b.vz>0){b.Z=BZ-b.R;b.vz=-b.vz*.62;hsfx.thud();b.touchBoard=true}
      if(!b.res&&py>=R.Y&&b.Y<R.Y&&b.vy<0&&Math.hypot(b.X,b.Z-D)<R.R-b.R*.35){const pts=st.deep?3:2;b.res={kind:b.touchBoard?'bank':b.touchRim?'rattle':'swish',pts}}}}
  function settled(b){const sp=Math.hypot(b.vx,b.vy,b.vz);
    if(key==='footy')return(b.crossed&&b.Z>C.cam.D+8)||b.t>5.5||(sp<1.2&&b.Y<=b.R+.01);
    if(key==='penalty')return b.t>(b.crossed?2.2:1.6)||(sp<.5&&b.Y<=b.R+.01);
    return b.t>3.4||(sp<.6&&b.Y<=b.R+.01)||(b.res&&b.Y<1.4)}
  function finishBall(b){let res=b.res;if(!res){if(key==='footy')res={kind:'short',pts:0};else if(key==='penalty')res={kind:'short',pts:0};else res={kind:b.touchRim?'rimout':b.touchBoard?'boardmiss':(b.maxZ||0)<C.cam.D-.3?'short':'miss',pts:0}}finish(res)}
  function finish(res){const ok=res.pts>0;st.score+=res.pts;
    if(ok){S2.shake=12;for(let i=0;i<36;i++)S2.fl.push(crowdFlash(S2))}
    const T={goal:key==='footy'?'<b>GOAL.</b> Six points.':'<b>GOAL.</b> Top bins.',behind:'<b>Behind.</b> 1 point.',post:'<b>Hit the post.</b> Behind, 1 point.',out:'Out on the full.',short:key==='hoops'?'Air ball. Too soft.':'Fell short. More power next time.',save:'Saved. The keeper got a hand to it.',over:'Over the bar.',wide:'Wide of the post.',woodwork:'Off the woodwork!',swish:`<b>Swish.</b> +${res.pts}`,bank:`<b>Off the glass.</b> +${res.pts}`,rattle:`<b>Rattled in.</b> +${res.pts}`,rimout:'Rimmed out. So close.',boardmiss:'Off the glass and out. Aim for the rim.',miss:'Long. Too much power.'};
    gmsg(T[res.kind]||'',ok?'good':'bad');if(ok){hsfx.cheer();addXP(res.pts*(key==='penalty'?3:1));burst($('#gS'));st.streak++}else{hsfx.groan();st.streak=0}
    const before=st.d;st.d=gdResult(gkey,ok);if(st.d>before+.01)setTimeout(()=>toast(`<b>Getting harder.</b> You're on fire, so the difficulty just went up to ${diffName(st.d)}.`),900);
    if(key==='hoops'){const was=st.deep;st.deep=st.streak>=2;if(st.deep&&!was)setTimeout(()=>gmsg('<b>Deep range.</b> Three points a shot now.','good'),1200)}
    if(!C.time)st.n++;hudUp();st.phase='wait';setTimeout(next,1600)}
  function end(sorry){if(st.phase==='over')return;st.phase='over';hideCtl();$('#pm').hidden=true;hsfx.buzzer();if(typeof stopGameClock==='function')stopGameClock();const b=store.get(C.bestKey,0),nb=st.score>b;if(nb)store.set(C.bestKey,st.score);
    $('#gov').hidden=false;$('#gov').innerHTML=`<div class="ovcard"><span class="eyebrow">${C.time?"Time's up":'Full time'}</span><h2>${C.time?"Sorry, that's your minute.":`${st.score} ${key==='penalty'?(st.score===1?'goal':'goals'):'points'}`}</h2><p>${C.time?`You scored <b>${st.score}</b>. `:''}${nb?'New personal best.':`Best: ${Math.max(b,st.score)}`} · Difficulty now: ${diffName(st.d)}</p><div class="row center" style="margin-top:18px"><button class="btn pri lg" id="toRead">Back to reading</button><a class="btn lg" href="#arcade">Arcade</a></div></div>`;
    $('#toRead').onclick=()=>{go('train');setTimeout(()=>mission(),60)};if(nb)setTimeout(()=>burst($('#gov h2')),200)}

  // ---------- draw loop ----------
  let raf=0,prev=performance.now();
  function drawKeeper(t){if(key!=='penalty'||!SP)return;const K=SP.keeper,k=st.keeper,c=C.cam;const base=P(0,0,c.D-.25);
    if(k.state==='stand'){const p=P(Math.sin(t/420)*.12,0,c.D-.25),h=1.9*p.k,w=h*K.stand.w/K.stand.h;g.drawImage(K.c,K.stand.x,K.stand.y,K.stand.w,K.stand.h,p.x-w/2,p.y-h,w,h);return}
    const e=1-Math.pow(1-Math.min(1,Math.max(0,(k.t-.12)/.42)),3);
    if(k.side===0){const lift=.45*Math.sin(e*Math.PI),p=P(0,lift,c.D-.25),h=1.9*p.k,w=h*K.stand.w/K.stand.h;g.drawImage(K.c,K.stand.x,K.stand.y,K.stand.w,K.stand.h,p.x-w/2,p.y-h,w,h);return}
    const X=k.side*k.reach*e,lift=.55*Math.sin(e*Math.PI*.85),p=P(X,.85+lift,c.D-.25),w=2.3*p.k,h=w*K.dive.h/K.dive.w;g.save();g.translate(p.x,p.y);if(k.side<0)g.scale(-1,1);g.rotate(-.12*e);g.drawImage(K.c,K.dive.x,K.dive.y,K.dive.w,K.dive.h,-w*.5,-h*.5,w,h);g.restore()}
  function drawBallAt(b,t){const p=P(b.X,b.Y,b.Z),r=Math.max(2,b.R*p.k),sh=P(b.X,0,b.Z);
    g.fillStyle='rgba(0,0,0,.32)';g.beginPath();g.ellipse(sh.x,sh.y,r*1.15,r*.3,0,0,7);g.fill();
    if(b.trail){b.trail.push({x:p.x,y:p.y,r});if(b.trail.length>9)b.trail.shift();g.save();b.trail.forEach((q,i)=>{g.globalAlpha=(i+1)/b.trail.length*.2;g.fillStyle='#fff';g.beginPath();g.arc(q.x,q.y,q.r*.85,0,7);g.fill()});g.restore()}
    g.save();if(key==='hoops'&&b.res&&b.Y<C.rim.Y)g.globalAlpha=Math.max(.15,(b.Y-1.6)/1.45);
    if(key==='footy')drawFooty(g,p.x,p.y,r*1.25,b.rot);else if(key==='penalty')drawSoccer(g,p.x,p.y,r,b.rot);else drawBball(g,p.x,p.y,r,b.rot);g.restore()}
  function frame(t){raf=requestAnimationFrame(frame);if(!S2.cv.isConnected){stop();return}const dt=window.WB_OPEN?0:Math.min(.05,(t-prev)/1000);prev=t;
    if(C.time&&st.running&&st.phase!=='over'){st.time-=dt;if(st.time<=0){st.time=0;hudUp();end(true)}else if(Math.floor(st.time+dt)!==Math.floor(st.time))hudUp()}
    if(key==='hoops'){const tz=st.deep?.88:1;S2.zoom+=(tz-S2.zoom)*.05}
    S2.drawBg();
    if(key==='penalty'&&st.keeper.state==='dive')st.keeper.t+=dt;
    const ballBehindKeeper=key==='penalty'&&st.ball&&st.ball.Z>C.cam.D-.25;
    if(!ballBehindKeeper)drawKeeper(t);
    // aim marker
    if(st.phase==='aim'){const[b0,b1]=C.aim,mid=(b0+b1)/2,half=(b1-b0)/2*(.72+.28*st.d);st.aimX=M.aim(t-st.t0,mid-half,mid+half,speedAim());
      const yTop=key==='footy'?.20:key==='penalty'?C.goal.bar:C.rim.y-.06,yBot=key==='footy'?C.line:key==='penalty'?C.goal.line:C.rim.y+.1;const[x1,y1]=S2.map(st.aimX,yTop),[,y2]=S2.map(st.aimX,yBot);
      g.save();g.shadowColor='#f2ec7c';g.shadowBlur=18;g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=3;g.setLineDash([10,8]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x1,y2);g.stroke();g.setLineDash([]);
      const cy=key==='hoops'?S2.map(0,C.rim.y)[1]:(y1+y2)/2;g.beginPath();g.arc(x1,cy,15,0,7);g.stroke();g.fillStyle='#f2ec7c';g.beginPath();g.arc(x1,cy,4.5,0,7);g.fill();g.restore()}
    if(st.phase==='power'){st.pow=M.power(t-st.t0,speedPow());$('#pmFill').style.height=(st.pow*100)+'%'}
    // ball: idle on the tee/spot/hands, or flying with real physics
    if(st.ball){const b=st.ball;for(let i=0;i<8;i++)physics(b,dt/8);drawBallAt(b,t);if(!b.done&&settled(b)){b.done=true;finishBall(b)}}
    else if(st.phase!=='intro'&&st.phase!=='over'){const B=C.ball;drawBallAt({X:B.X,Y:B.Y+Math.sin(t/300)*.015,Z:B.Z,R:B.R,rot:key==='footy'?.3:0},t)}
    if(ballBehindKeeper)drawKeeper(t);
    const vg=g.createRadialGradient(S2.W/2,S2.H*.45,Math.min(S2.W,S2.H)*.4,S2.W/2,S2.H*.5,Math.max(S2.W,S2.H)*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,S2.W,S2.H)}
  raf=requestAnimationFrame(frame);
  function stop(){cancelAnimationFrame(raf);S2.ro.disconnect();removeEventListener('keydown',onKey)}
  ACTIVE_GAME={stop};hudUp();
  $('#gstart').onclick=()=>{ac();$('#gov').hidden=true;st.running=true;if(!C.time&&typeof startGameClock==='function')startGameClock();next()}}
function hoops(){sport('hoops')}
function kick(mode){sport(mode==='soccer'?'penalty':'footy')}
