// EXPERIENCE (round 4): get-started page with an Ask Chunky demo, simpler sign-in, a modern home screen,
// accessibility panel, in-app news reader, Fuel Rush styles, and "keep going" flow between games.
// Loaded last; overrides routes from pages.js and premium.js.

// ---------- shared bits ----------
(function(){const pri=['island','fuel','guesstrain','hoops','slice','penalty','footy','rush'];ARCADE.sort((x,y)=>(pri.indexOf(x.h)+99)%99-(pri.indexOf(y.h)+99)%99)})();
const GAME_ORDER=()=>ARCADE.map(g=>g.h);
const coverOf=h=>(ARCADE.find(g=>g.h===h)||{}).pic||'hero';
const nameOf=h=>(ARCADE.find(g=>g.h===h)||{}).name||'Game';
FAQ.unshift(
 [/island|explore|walk|crystal|lighthouse|stone/i,'Chunk Island: walk around with WASD or the arrow keys (or the joystick on a tablet) and drag to look around. Find the glowing word stones, press E and read the word to earn a crystal. 3 crystals open the bridge, 6 open the cliff gate, and 8 light the lighthouse.'],
 [/fuel|racing|race|car|petrol|police/i,'Fuel Rush: drive the highway and dodge traffic. Your petrol runs down, so at each station you read the word and pick the right chunks or vowel sound to fill up. Wrong answers, an empty tank or a too-fast guess bring the police closer. Three strikes and you\'re busted.'],
 [/what is chunk|what.*about|how does (it|chunk it) work/i,'Chunk It helps you read big words without guessing. Chunk the word into pieces, flip the vowel short or long, then read it out loud. You earn game time by reading.'],
 [/why.*read|read first|game time|minute/i,'Games are the reward for reading. Each game runs for a minute, then you read three quick words to unlock the next one. That way you get better at reading while you play.'],
 [/which game|best game|favourite|favorite|games/i,'Try Chunk Island (explore a 3D island), Fuel Rush (racing) or Guess Train (3D trains) first. Hoops, Penalty Shootout and Set Shot are sports games, Chunk Slice is fast swiping, and Dice Times is maths.']);

// ---------- GET STARTED (logged out) ----------
function getStarted(){
  document.body.classList.remove('dark');
  view.innerHTML=`<div class="enter gs">
  <section class="gs-hero"><div class="gs-copy"><div class="lp-eyebrow">Transcend Learning <span>×</span> Raff HQ</div>
    <h1>Read big words.<br><span class="g">Play great games.</span></h1>
    <p>Chunk It teaches students to read long words without guessing: chunk it, flip it, say it. Every game is unlocked by reading.</p>
    <div class="lp-cta left"><a class="btn pri lg" href="#login">Get started</a><a class="btn lg ghost" href="#login" id="gsLogin">I have an account</a></div>
    <p class="gs-note">Free during the beta · Made with a real tutor · No ads</p></div>
    <div class="gs-vcol"><div class="gs-video"><video id="howvid" src="media/how-to-play.mp4" poster="img/shots/train.jpg" controls playsinline preload="metadata" aria-label="How to play, with music"></video></div><span class="gs-vtag">▶ How to play · 38 seconds · with music</span></div></section>
  <section class="gs-what"><div class="gs-3">
    <div><span class="gs-n">1</span><h3>Chunk it</h3><p>Cut the word into pieces. Always cut just before the shun.</p><div class="gs-demo">ac <b>|</b> <span class="shc tion">tion</span></div></div>
    <div><span class="gs-n">2</span><h3>Flip it</h3><p>Try the vowel short, then long. Pick the one that's a real word.</p><div class="gs-demo">m<span class="vv">ō</span> <b>|</b> <span class="shc tion">tion</span></div></div>
    <div><span class="gs-n">3</span><h3>Play it</h3><p>Every right answer earns your next move in the game.</p><div class="gs-demo">🏎️ ⛽ 🚆</div></div></div></section>
  <section class="gs-games"><div class="gs-head"><h2>The games.</h2><p>Racing, trains, sport and maths. Read to play.</p></div>
    <div class="gs-strip">${ARCADE.concat([{h:'maths',pic:'maths_dice',name:'Dice Times',tag:'Maths'}]).map(g=>`<a class="gs-card" href="#login"><img src="img/${g.pic}.jpg" alt="" loading="lazy" onerror="this.src='img/hero.jpg'"><div><span>${esc(g.tag.split('·')[0].trim())}</span><b>${esc(g.name)}</b></div></a>`).join('')}</div></section>
  <section class="gs-ask"><div class="gs-askcopy"><div class="lp-kicker">Ask Chunky</div><h2>Got a question?<br>Ask the helper.</h2><p>Chunky knows every game and every reading rule. Tap a question, or type your own.</p></div>
    <div class="gs-chat"><div class="gs-log" id="gsLog"><div class="hpmsg bot">Hi, I'm Chunky! Ask me about the games, or how to chunk a word.</div></div>
      <div class="hpchips">${['How do I play Fuel Rush?','What is Guess Train?','Why do I have to read first?','How do I chunk a word?','Is it free?'].map(q=>`<button type="button">${q}</button>`).join('')}</div>
      <form class="hpform" id="gsForm"><input id="gsQ" placeholder="Ask Chunky anything" autocomplete="off" aria-label="Ask Chunky"><button class="btn pri">Ask</button></form></div></section>
  <section class="lp-final"><h2>Ready? It takes a minute.</h2><p>Set up with a parent, guardian or tutor beside you.</p><div class="lp-cta"><a class="btn pri lg" href="#login">Create a free account</a></div></section></div>`;
  const log=$('#gsLog'),add=(c,t)=>{const d=document.createElement('div');d.className='hpmsg '+c;d.textContent=t;log.appendChild(d);log.scrollTop=log.scrollHeight};
  const ask=q=>{add('me',q);setTimeout(()=>add('bot',helpAnswerLocal(q)),350)};
  view.querySelectorAll('.gs-chat .hpchips button').forEach(b=>b.onclick=()=>ask(b.textContent));
  $('#gsForm').onsubmit=e=>{e.preventDefault();const q=$('#gsQ').value.trim();if(!q)return;$('#gsQ').value='';ask(q)}}

// ---------- SIGN IN (one simple column, test account at the bottom) ----------
function welcomePage(){
  document.body.classList.remove('dark');ACCOUNT.ensureTest();const profs=Object.values(ACCOUNT.all()).filter(p=>!p.test);
  const sec=SECTION_NAME[location.hash.slice(1)];
  view.innerHTML=`<div class="enter si">
   <div class="si-head"><img src="img/brand_mark.png" alt="" class="si-mark"><h1>${sec?`Sign up to open ${sec}`:'Welcome to Chunk It'}</h1><p class="sub">Free during the beta. Do this with a parent, guardian or tutor.</p></div>
   ${profs.length?`<section class="si-card"><h2>Welcome back</h2><div class="plist">${profs.map(p=>`<button class="pbtn" data-id="${esc(p.id)}"><span class="av">${esc(p.name[0]||'?').toUpperCase()}</span><span><b>${esc(p.name)}</b><small>${esc(p.year)}</small></span></button>`).join('')}</div><div id="pinbox" hidden><label>PIN<input id="li_pin" inputmode="numeric" maxlength="4"></label><button class="btn pri" id="li_go">Log in</button></div><p class="msg" id="li_msg"></p></section>`:''}
   <form class="si-card" id="signup" autocomplete="off"><h2>${profs.length?'New student':'Create an account'}</h2>
     <label>First name or nickname<input id="su_name" maxlength="24" required placeholder="e.g. Raff"></label>
     <div class="wl-2"><label>Year level<select id="su_year">${YEARS.map(y=>`<option ${y==='Year 8'?'selected':''}>${y}</option>`).join('')}</select></label><label>PIN<input id="su_pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="Optional"></label></div>
     <label class="chk" id="su_parent_row"><input type="checkbox" id="su_parent"> <span>I'm the student's <b>parent, guardian or tutor</b>, and I'm happy for them to use Chunk It.</span></label>
     <label class="chk"><input type="checkbox" id="su_ok" required> <span>I agree to the <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</span></label>
     <button class="btn pri lg wide" type="submit">Create account</button><p class="msg" id="su_msg"></p>
     <p class="si-small">We only keep a first name, year level and progress, on this device. No email, no surname, no ads.</p></form>
   <section class="si-test"><div><b>Just looking?</b><span>Open the demo account. Everything is unlocked.</span></div><button class="btn" id="testgo">Use demo account</button></section></div>`;
  const kid=()=>$('#su_year').value!=='Adult / tutor';const sync=()=>{$('#su_parent_row').hidden=!kid();$('#su_parent').required=kid()};$('#su_year').onchange=sync;sync();
  $('#signup').onsubmit=e=>{e.preventDefault();const name=$('#su_name').value.trim(),pin=$('#su_pin').value.trim();if(!name)return;
    if(kid()&&!$('#su_parent').checked){$('#su_msg').textContent='A parent, guardian or tutor needs to tick the box first.';return}
    if(pin&&!/^\d{4}$/.test(pin)){$('#su_msg').textContent='The PIN needs to be 4 numbers, or leave it empty.';return}
    const id='p'+Date.now().toString(36);ACCOUNT.save({id,name,year:$('#su_year').value,pin:pin||null,placed:false,created:Date.now(),consent:{terms:'2026-12-01',adult:kid()?'parent-guardian-tutor':'self',at:Date.now()}});ACCOUNT.use(id,'placement')};
  let pick=null;view.querySelectorAll('.pbtn').forEach(b=>b.onclick=()=>{const p=ACCOUNT.all()[b.dataset.id];pick=p;view.querySelectorAll('.pbtn').forEach(x=>x.classList.toggle('on',x===b));if(p.pin){$('#pinbox').hidden=false;$('#li_pin').focus()}else ACCOUNT.use(p.id,p.placed?'home':'placement')});
  const li=$('#li_go');if(li)li.onclick=()=>{if(!pick)return;if($('#li_pin').value===pick.pin)ACCOUNT.use(pick.id,pick.placed?'home':'placement');else $('#li_msg').textContent='That PIN doesn’t match. Try again.'};
  $('#testgo').onclick=()=>ACCOUNT.use('test','home')}

// ---------- HOME (logged in): modern and simple ----------
function homeV4(){
  const p=ACCOUNT.profile()||{name:''};const hr=new Date().getHours();const hi=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
  const A=adapt(),lv=levelOf(A.r);const nx=lv===1?36:lv===2?64:100,pv=lv===1?0:lv===2?36:64;const pct=Math.max(0,Math.min(100,Math.round((A.r-pv)/(nx-pv)*100)));const xp=store.get('xp',0);
  const st=STORIES.find(s=>s.lv===lv&&!s.ai)||STORIES[0];
  view.innerHTML=`<div class="enter h4">
  <header class="h4-top"><div><span class="h4-hi">${hi}</span><h1>${p.test?'Ready to read?':esc(p.name)}</h1></div><div class="h4-pills"><span>Level <b>${lv}</b></span><span><b>${xp}</b> XP</span></div></header>
  <button class="h4-hero" id="h4Go"><div><span class="h4-tag">Today</span><h2>Your reading mission</h2><p>Ten words, about five minutes. Then play.</p><div class="h4-prog"><i style="width:${Math.max(6,pct)}%"></i></div><span class="h4-small">${lv<3?`${pct}% of the way to level ${lv+1}`:'Top level. Keep it sharp.'}</span></div><span class="h4-play" aria-hidden="true">▶</span></button>
  <section class="h4-sec"><div class="h4-row"><h2>Play</h2><a href="#arcade">All games ›</a></div>
    <div class="h4-strip">${ARCADE.map(g=>`<a class="h4-game" href="#${g.h}"><img src="img/${g.pic}.jpg" alt="" loading="lazy" onerror="this.src='img/hero.jpg'"><div><b>${esc(g.name)}</b><span>${esc(g.tag.split('·')[0].trim())}</span></div></a>`).join('')}<a class="h4-game" href="#maths"><img src="img/maths_dice.jpg" alt="" loading="lazy"><div><b>Dice Times</b><span>Maths</span></div></a></div></section>
  <div class="h4-two">
    <a class="h4-card" href="#story-${st.id}"><img src="img/${st.pic}.jpg" alt="" loading="lazy"><div><span class="h4-tag">Story for you</span><h3>${esc(st.title)}</h3><p>${esc(st.topic)} · Level ${st.lv}</p></div></a>
    <a class="h4-card plain" href="#reading"><div><span class="h4-tag">Practise</span><h3>Units and missions</h3><p>Vowels, Magic E, Bossy R, suffixes and shun.</p></div><span class="h4-arrow">›</span></a></div>
  <section class="h4-sec"><div class="h4-row"><h2>News for you</h2><a href="#news">More ›</a></div><div class="db-news" id="dbNews"><p class="sub">Loading…</p></div></section></div>`;
  $('#h4Go').onclick=()=>{ac();go('train');setTimeout(()=>mission(),60)};
  loadNews().then(d=>{const box=$('#dbNews');if(!box)return;const t=myTopics();let items=d.items.filter(i=>!t.length||t.includes(i.topic)).slice(0,3);if(!items.length)items=d.items.slice(0,3);
    box.innerHTML=items.length?items.map(newsCardIn).join(''):'<p class="sub">News will appear here soon.</p>';bindNews(box,items)})}

// ---------- NEWS: read inside the app ----------
const newsCardIn=(i,k)=>`<button class="ncard" data-k="${k}"><div class="nmeta"><span class="nsrc">${esc(i.source)}</span><span>${esc(i.topic)} · ${ago(i.date)}</span></div><h3>${shunHL(esc(i.title))}</h3><span class="more">Read ›</span></button>`;
function bindNews(box,items){box.querySelectorAll('.ncard').forEach(b=>b.onclick=()=>openArticle(items[+b.dataset.k]))}
function openArticle(i){if(!i)return;const s=document.createElement('div');s.className='artsheet';const body=i.summary||'';
  s.innerHTML=`<article class="art"><button class="x" aria-label="Close">✕</button><div class="nmeta"><span class="nsrc">${esc(i.source)}</span><span>${esc(i.topic)} · ${ago(i.date)}</span></div>
   <h2>${shunHL(esc(i.title))}</h2>${body?`<p class="art-body">${shunHL(esc(body))}</p>`:''}
   <div class="art-tools"><button class="btn pri" id="artRead">🔊 Read it to me</button><span class="sub">Tap the button, then read along.</span></div>
   <div class="art-tip"><b>Chunk it:</b> words with a <span class="shc tion">tion</span> or <span class="shc ssion">ssion</span> ending are highlighted. Cut just before it.</div>
   <p class="art-src">Summary from ${esc(i.source)}, a news service for young readers. <a href="${safeLink(i.link)}" target="_blank" rel="noopener noreferrer">Full story at ${esc(i.source)}</a></p></article>`;
  document.body.appendChild(s);s.onclick=e=>{if(e.target===s||e.target.classList.contains('x')){if('speechSynthesis' in window)speechSynthesis.cancel();s.remove()}};
  $('#artRead').onclick=()=>{try{say(i.title+'. '+body)}catch(e){}}}
function newsV4(){const pick=new Set(myTopics());
  view.innerHTML=`<div class="enter">${heroBlock('Kids News','The news you care about.','Real stories from news made for kids and students. Pick your topics, tap a story, and read it right here.')}
  <div class="filters"><div class="chiprow wrap" id="nwT"><button class="chip ${pick.size?'':'on'}" data-t="">All topics</button>${NEWS_TOPICS.map(t=>`<button class="chip ${pick.has(t)?'on':''}" data-t="${t}">${t}</button>`).join('')}</div></div>
  <div class="news-grid" id="nwList"><p class="sub">Loading the latest news…</p></div><p class="sub center draftnote" id="nwFoot"></p></div>`;
  const render=()=>loadNews().then(d=>{const box=$('#nwList');if(!box)return;const items=d.items.filter(i=>!pick.size||pick.has(i.topic)).slice(0,24);
    box.innerHTML=items.length?items.map(newsCardIn).join(''):'<p class="sub">No stories on those topics today. Try another topic.</p>';bindNews(box,items);
    $('#nwFoot').textContent=d.updated?`Updated ${ago(d.updated).toLowerCase()}. Stories are filtered for younger readers, but a grown-up should still check anything that worries you.`:''});
  view.querySelectorAll('#nwT .chip').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(!t)pick.clear();else pick.has(t)?pick.delete(t):pick.add(t);try{localStorage.setItem('chunkit_news',JSON.stringify([...pick]))}catch(e){}
    view.querySelectorAll('#nwT .chip').forEach(c=>c.classList.toggle('on',c.dataset.t?pick.has(c.dataset.t):!pick.size));render()});render()}

// ---------- KEEP GOING: next game, and 3 quick words to unlock more time ----------
function nextGame(h){const o=GAME_ORDER();const i=o.indexOf(h);return o[(i+1)%o.length]}
function quickRead(card,then){const words=pool(3);let i=0,right=0;
  const show=()=>{if(i>=words.length){card.innerHTML=`<span class="g-skill">Quick read</span><h2>${right>=2?'Unlocked!':'Nearly.'}</h2><p>${right} of 3 right. ${right>=2?'Next game is ready.':'Get 2 of 3 to unlock the next game.'}</p><div class="row center" style="margin-top:14px"><button class="btn pri lg" id="qrGo">${right>=2?'Play '+nameOf(then):'Try 3 more'}</button><a class="btn lg ghost-d" href="#home">Home</a></div>`;
      $('#qrGo').onclick=()=>{if(right>=2)go(then);else quickRead(card,then)};return}
    const W=words[i],o=chunkOptions(W);const opts=[{p:o.right,ok:true},...o.wrong.map(p=>({p,ok:false}))].sort(()=>Math.random()-.5);const t0=performance.now();
    card.innerHTML=`<span class="g-skill">Quick read · ${i+1} of 3</span><h2>${shunHL(W.w)}</h2><p>Which way is chunked right?</p><div class="qr-opts">${opts.map((x,k)=>`<button class="fr-opt" data-k="${k}">${x.p.join(' | ')}</button>`).join('')}</div><p class="qr-fb" id="qrFb"></p>`;
    card.querySelectorAll('.fr-opt').forEach(b=>b.onclick=()=>{const x=opts[+b.dataset.k];const fast=performance.now()-t0<600;const ok=x.ok&&!fast;adaptRecord(W,ok,'chunk',{game:'quickread'});if(ok){right++;sfx.good()}else sfx.bad();
      card.querySelectorAll('.fr-opt').forEach((c,k)=>{c.disabled=true;if(opts[k].ok)c.classList.add('right');else if(c===b)c.classList.add('wrong')});
      $('#qrFb').textContent=ok?'Yes!':fast?'Too fast. Read it first.':`It's ${W.c.join(' | ')}.`;i++;setTimeout(show,900)})};show()}
const AGAIN=/again/i;
const gameObs=new MutationObserver(()=>{const h=location.hash.slice(1);if(!ARCADE.some(g=>g.h===h))return;
  document.querySelectorAll('#arena .overlay').forEach(ov=>{if(ov.hidden)return;const card=ov.querySelector('.ovcard');if(!card||card.dataset.flow||card.classList.contains('guide'))return;
    const txt=card.textContent;const nxt=nextGame(h);
    if(/that's your minute/i.test(txt)){card.dataset.flow='1';card.classList.add('guide');card.innerHTML=`<span class="g-skill">Time's up</span><h2>Keep going?</h2><p>Read 3 quick words to unlock <b>${esc(nameOf(nxt))}</b>.</p><div class="row center" style="margin-top:16px"><button class="btn pri lg" id="qrStart">Read 3 words</button><a class="btn lg ghost-d" href="#home">Home</a></div>`;$('#qrStart').onclick=()=>quickRead(card,nxt);return}
    const again=[...card.querySelectorAll('button,a')].find(b=>AGAIN.test(b.textContent));
    if(again){card.dataset.flow='1';const b=document.createElement('button');b.className='btn lg';b.textContent='Next game ›';b.onclick=()=>{const c=card;c.classList.add('guide');quickRead(c,nxt)};again.after(b)}})});
gameObs.observe(document.getElementById('view'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});

// ---------- ACCESSIBILITY ----------
const A11Y_KEY='chunkit_a11y';const a11y=()=>{try{return JSON.parse(localStorage.getItem(A11Y_KEY)||'{}')}catch(e){return{}}};
function applyA11y(){const s=a11y(),h=document.documentElement;h.classList.toggle('a-lg',s.size===1);h.classList.toggle('a-xl',s.size===2);h.classList.toggle('a-font',!!s.font);h.classList.toggle('a-hc',!!s.hc);h.classList.toggle('a-rm',!!s.rm);h.classList.toggle('a-ul',!!s.ul);
  if(s.font&&!document.getElementById('lexendFont')){const l=document.createElement('link');l.id='lexendFont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap';document.head.appendChild(l)}}
function openA11y(){let p=$('#a11yPanel');if(p){p.remove();return}const s=a11y();p=document.createElement('div');p.id='a11yPanel';p.className='a11y';p.setAttribute('role','dialog');p.setAttribute('aria-label','Accessibility');
  p.innerHTML=`<div class="a-head"><b>Make it easier</b><button class="x" aria-label="Close">✕</button></div>
   <div class="a-row"><span>Text size</span><div class="seg">${['A','A+','A++'].map((t,i)=>`<button data-size="${i}" aria-pressed="${(s.size||0)===i}">${t}</button>`).join('')}</div></div>
   ${[['font','Easy-read font','Rounder letters with more space'],['hc','High contrast','Stronger colours and borders'],['rm','Less motion','Turns off moving effects'],['ul','Underline links','Easier to spot what you can tap']].map(([k,t,d])=>`<label class="a-tog"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-k="${k}" ${s[k]?'checked':''}></label>`).join('')}
   <button class="btn wide" id="aRead">🔊 Read this page to me</button><button class="btn link" id="aReset">Reset</button>`;
  document.body.appendChild(p);const save=o=>{localStorage.setItem(A11Y_KEY,JSON.stringify(o));applyA11y()};
  p.querySelector('.x').onclick=()=>p.remove();
  p.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{const o=a11y();o.size=+b.dataset.size;save(o);p.querySelectorAll('[data-size]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  p.querySelectorAll('[data-k]').forEach(c=>c.onchange=()=>{const o=a11y();o[c.dataset.k]=c.checked;save(o)});
  $('#aRead').onclick=()=>{const t=(document.querySelector('#view h1')||{}).innerText+'. '+[...document.querySelectorAll('#view p')].slice(0,6).map(x=>x.innerText).join(' ');try{say(t.slice(0,900))}catch(e){}};
  $('#aReset').onclick=()=>{save({});p.remove();openA11y()}}
(function(){applyA11y();const help=$('#helpBtn');if(help&&!$('#a11yBtn')){const b=document.createElement('button');b.id='a11yBtn';b.className='navhelp a11ybtn';b.setAttribute('aria-label','Accessibility settings');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.5" r="2.2" fill="currentColor"/><path d="M4 8.5l8 1.6 8-1.6M12 10v5m0 0l-3.5 6M12 15l3.5 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';b.onclick=openA11y;help.before(b)}})();

// ---------- ROUTES ----------
PUBLIC_ROUTES.home=getStarted;PUBLIC_ROUTES.news=newsV4;EXTRA_ROUTES.home=homeV4;

// ---------- STYLES ----------
(function(){const css=`
.gs-hero{display:grid;grid-template-columns:1fr 1.15fr;gap:44px;align-items:center;padding:56px 0 30px}
.gs-hero h1{font-size:clamp(40px,5.6vw,72px);line-height:1.03;letter-spacing:-.035em;margin:12px 0 16px}.gs-copy p{font-size:19px;line-height:1.5;color:#515154;margin:0}
.lp-cta.left{justify-content:flex-start}.gs-note{font-size:14px!important;color:#86868b!important;margin-top:16px!important}
.gs-video{position:relative;border-radius:26px;overflow:hidden;background:#000;box-shadow:0 40px 80px -30px rgba(0,0,0,.5);aspect-ratio:16/9}.gs-video video{width:100%;height:100%;display:block;object-fit:cover}
.gs-vtag{display:block;margin-top:12px;text-align:center;color:#6e6e73;font:600 14px Inter,sans-serif}
.gs-what{padding:30px 0}.gs-3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.gs-3>div{background:#fff;border-radius:24px;padding:24px}
.gs-n{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#161616;color:#fff;font-weight:700;font-size:14px}.gs-3 h3{margin:12px 0 4px;font-size:22px}.gs-3 p{margin:0;color:#6e6e73}
.gs-demo{margin-top:14px;font:700 26px -apple-system,Inter,sans-serif}.gs-demo b{color:#ff3b30;font-weight:400}.gs-demo .vv{color:#bf5af2}
.gs-games{padding:50px 0 20px}.gs-head h2,.gs-askcopy h2{font-size:clamp(32px,4.4vw,52px);letter-spacing:-.03em;margin:0}.gs-head p{color:#6e6e73;margin:6px 0 18px;font-size:18px}
.gs-strip,.h4-strip{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(220px,260px);gap:14px;overflow-x:auto;padding:4px 2px 16px;scroll-snap-type:x mandatory}
.gs-card,.h4-game{scroll-snap-align:start;display:block;border-radius:22px;overflow:hidden;background:#111;color:#fff;text-decoration:none;position:relative;aspect-ratio:4/5;box-shadow:0 14px 30px -18px rgba(0,0,0,.5)}
.gs-card img,.h4-game img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .4s}.gs-card:hover img,.h4-game:hover img{transform:scale(1.04)}
.gs-card div,.h4-game div{position:absolute;left:0;right:0;bottom:0;padding:16px;background:linear-gradient(transparent,rgba(0,0,0,.78))}.gs-card span,.h4-game span{display:block;font-size:12px;opacity:.75;text-transform:uppercase;letter-spacing:.04em}.gs-card b,.h4-game b{font-size:20px}
.gs-ask{display:grid;grid-template-columns:1fr 1.1fr;gap:40px;align-items:center;padding:60px 0}.gs-askcopy p{color:#515154;font-size:18px}
.gs-chat{background:#fff;border-radius:28px;padding:18px;box-shadow:0 30px 60px -36px rgba(0,0,0,.35)}.gs-log{height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:6px}
.gs-chat .hpchips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 0}.gs-chat .hpchips button{border:0;border-radius:999px;padding:7px 12px;font:500 13px Inter,sans-serif;background:rgba(120,120,128,.14);cursor:pointer}
@media(max-width:860px){.gs-hero,.gs-ask{grid-template-columns:1fr}.gs-3{grid-template-columns:1fr}}
.si{max-width:520px;margin:40px auto 0;display:grid;gap:16px}.si-head{text-align:center}.si-mark{width:58px;height:58px;border-radius:16px}.si-head h1{font-size:clamp(30px,5vw,42px);letter-spacing:-.03em;margin:12px 0 6px}
.si-card{background:#fff;border-radius:26px;padding:26px;box-shadow:0 20px 50px -34px rgba(0,0,0,.35)}.si-card h2{margin:0 0 6px;font-size:22px}
.si-card label{display:grid;gap:6px;font-weight:600;font-size:14px;margin:12px 0}.si-card input:not([type=checkbox]),.si-card select{font:500 17px Inter,sans-serif;padding:13px 14px;border-radius:14px;border:1.5px solid rgba(0,0,0,.12);background:#fafafa}
.si-card input:focus,.si-card select:focus{outline:none;border-color:#0a84ff;box-shadow:0 0 0 4px rgba(10,132,255,.15)}.si-card label.chk{display:flex;font-weight:500;align-items:flex-start;gap:10px}
.si-card .msg:empty,#li_msg:empty{display:none}.si-card .plist{margin:6px 0 0}.si-test .btn{white-space:nowrap}.si .wl-2{align-items:end}.si-small{font-size:13px;color:#86868b;margin:12px 0 0;text-align:center}
.si-test{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:18px 22px;border-radius:20px;border:1.5px dashed rgba(0,0,0,.15)}.si-test b{display:block}.si-test span{font-size:14px;color:#6e6e73}
.h4{max-width:1100px;margin:0 auto}.h4-top{display:flex;justify-content:space-between;align-items:flex-end;padding:40px 0 18px;gap:14px;flex-wrap:wrap}.h4-hi{color:#86868b;font-weight:600}
.h4-top h1{font-size:clamp(34px,5vw,52px);letter-spacing:-.03em;margin:2px 0 0}.h4-pills{display:flex;gap:8px}.h4-pills span{background:#fff;border-radius:999px;padding:8px 14px;font-size:14px}
.h4-hero{width:100%;text-align:left;border:0;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:30px;border-radius:30px;color:#fff;background:linear-gradient(135deg,#161616 0%,#2c2c2e 100%);box-shadow:0 30px 60px -34px rgba(0,0,0,.6);font:inherit}
.h4-hero h2{font-size:clamp(26px,3.4vw,38px);margin:6px 0 4px;letter-spacing:-.02em;color:#fff}.h4-hero p{margin:0 0 16px;color:rgba(255,255,255,.7)}
.h4-tag{font:700 12px Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#ffd60a}.h4-prog{height:8px;width:min(360px,60vw);background:rgba(255,255,255,.15);border-radius:8px;overflow:hidden}.h4-prog i{display:block;height:100%;background:#ffd60a;border-radius:8px}
.h4-small{display:block;margin-top:8px;font-size:13px;color:rgba(255,255,255,.6)}.h4-play{flex:none;display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:#ffd60a;color:#161616;font-size:24px}
.h4-sec{margin-top:34px}.h4-row{display:flex;justify-content:space-between;align-items:baseline}.h4-row h2{margin:0 0 12px;font-size:26px}.h4-row a{color:#0066cc;font-weight:600;text-decoration:none}
.h4-strip{grid-auto-columns:minmax(180px,210px)}.h4-game{aspect-ratio:3/4}
.h4-two{display:grid;grid-template-columns:1.3fr 1fr;gap:14px;margin-top:26px}@media(max-width:760px){.h4-two{grid-template-columns:1fr}}
.h4-card{display:flex;gap:16px;align-items:center;background:#fff;border-radius:24px;padding:14px;color:#161616;text-decoration:none}.h4-card img{width:120px;height:90px;object-fit:cover;border-radius:16px}.h4-card h3{margin:4px 0 2px}.h4-card p{margin:0;color:#6e6e73;font-size:14px}
.h4-card.plain{justify-content:space-between;padding:22px}.h4-arrow{font-size:30px;color:#c7c7cc}
button.ncard{border:0;text-align:left;font:inherit;cursor:pointer}
.artsheet{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:18px;animation:fadein .2s}.art{position:relative;background:#fff;color:#161616;border-radius:28px;padding:30px;max-width:640px;width:100%;max-height:88vh;overflow:auto}
.art h2{font-size:clamp(24px,3.4vw,32px);line-height:1.2;margin:10px 0 12px}.art-body{font-size:20px;line-height:1.6}.art-tools{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:16px 0}
.art-tip{background:#faf6e3;border-radius:16px;padding:12px 14px;font-size:15px}.art-src{font-size:13px;color:#86868b;margin-top:16px}.art-src a{color:#86868b}
.art .x{position:absolute;top:14px;right:14px;border:0;background:rgba(120,120,128,.14);width:32px;height:32px;border-radius:50%;cursor:pointer}
@keyframes fadein{from{opacity:0}to{opacity:1}}
.fr-arena{background:#bcdcf8}.fr-hud{position:absolute;top:14px;left:14px;right:14px;z-index:5;display:flex;gap:8px;flex-wrap:wrap;pointer-events:none}
.fr-fuel{background:rgba(0,0,0,.5);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-radius:14px;padding:6px 12px;min-width:170px}.fr-fuel span{font-size:12px;opacity:.8}
.fr-fuel .bar{height:10px;border-radius:6px;background:rgba(255,255,255,.2);overflow:hidden;margin-top:5px}.fr-fuel .bar i{display:block;height:100%;width:100%;background:#30d158;transition:width .2s}.fr-fuel .bar i.mid{background:#ffd60a}.fr-fuel .bar i.low{background:#ff453a;animation:blink .6s infinite}
@keyframes blink{50%{opacity:.4}}
.fr-strikes b{display:flex;gap:5px;margin-top:3px}.fr-strikes i{width:14px;height:14px;border-radius:50%;background:rgba(255,255,255,.25)}.fr-strikes i.on{background:#ff453a;box-shadow:0 0 0 3px rgba(45,107,255,.6)}
.fr-siren{position:absolute;inset:0;z-index:3;pointer-events:none;opacity:0;box-shadow:inset 60px 0 80px -40px rgba(255,45,45,.9),inset -60px 0 80px -40px rgba(45,107,255,.9);transition:opacity .15s}
.fr-q{position:absolute;inset:0;z-index:7;display:grid;place-items:center;pointer-events:none;padding:16px}.fr-qcard{pointer-events:auto;width:min(560px,100%);background:rgba(255,255,255,.97);color:#161616;border-radius:26px;padding:22px;text-align:center;box-shadow:0 30px 60px -20px rgba(0,0,0,.5);animation:frIn .3s ease-out}@keyframes frIn{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:none}}
.fr-qcard .eyebrow{color:#0a8f4a}.fr-qcard .gw2{font:700 clamp(34px,6vw,52px) -apple-system,Inter,sans-serif;margin:8px 0 14px;color:#161616}
.fr-opts,.qr-opts{display:grid;gap:10px}.fr-opt{display:flex;align-items:center;gap:12px;border:0;border-radius:16px;padding:14px 16px;font:700 22px -apple-system,Inter,sans-serif;background:#f2f2f7;color:#161616;cursor:pointer;text-align:left}
.fr-opt:hover{background:#e5e5ea}.fr-opt kbd{font:600 13px Inter,sans-serif;background:#fff;border-radius:8px;padding:3px 8px;color:#86868b}.fr-opt.right{background:#30d158;color:#fff}.fr-opt.wrong{background:#ff453a;color:#fff}
.fr-timer{height:5px;border-radius:4px;background:#e5e5ea;margin-top:14px;overflow:hidden}.fr-timer i{display:block;height:100%;width:100%;background:#0a84ff}
.ovcard.guide .qr-opts .fr-opt{font-size:20px}.qr-fb{min-height:22px;margin:10px 0 0;font-weight:600}.ovcard.guide h2 .shc{color:#161616}
.a11ybtn{display:inline-grid;place-items:center;width:38px;padding:0!important}.a11ybtn svg{width:20px;height:20px}
.a11y{position:fixed;top:70px;right:16px;z-index:96;width:min(340px,92vw);background:#fff;color:#161616;border-radius:24px;padding:18px;box-shadow:0 30px 70px -20px rgba(0,0,0,.4);display:grid;gap:12px}
.a-head{display:flex;justify-content:space-between;align-items:center}.a-head .x{border:0;background:rgba(120,120,128,.14);width:30px;height:30px;border-radius:50%;cursor:pointer}
.a-row{display:flex;justify-content:space-between;align-items:center}.a-tog{display:flex;justify-content:space-between;align-items:center;gap:12px;cursor:pointer}.a-tog small{display:block;color:#86868b;font-size:13px}.a-tog input{width:22px;height:22px}
html.a-lg{font-size:112.5%}html.a-xl{font-size:125%}html.a-lg body,html.a-lg .story-text,html.a-lg p{font-size:1.06em}html.a-xl p{font-size:1.12em}
html.a-font body,html.a-font p,html.a-font button,html.a-font input,html.a-font h1,html.a-font h2,html.a-font h3{font-family:Lexend,Inter,-apple-system,sans-serif!important;letter-spacing:.01em}html.a-font p{line-height:1.7}
html.a-hc body{background:#fff!important;color:#000}html.a-hc .card,html.a-hc .si-card,html.a-hc .db-tile,html.a-hc .ncard,html.a-hc .h4-card{border:2px solid #000}html.a-hc .sub,html.a-hc p{color:#000!important}html.a-hc a{color:#0033cc}
html.a-rm *,html.a-rm *::before,html.a-rm *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
html.a-ul a{text-decoration:underline!important}
.ci-arena{background:#5aa7ee}.ci-hud{position:absolute;top:14px;left:14px;right:14px;z-index:5;display:flex;justify-content:space-between;gap:10px;pointer-events:none;flex-wrap:wrap}
.ci-cry{display:flex;gap:6px;background:rgba(0,0,0,.42);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:14px;padding:10px 12px}.ci-cry i{width:14px;height:18px;clip-path:polygon(50% 0,100% 40%,50% 100%,0 40%);background:rgba(255,255,255,.3)}.ci-cry i.on{background:#5fd0ff;box-shadow:0 0 10px #5fd0ff}
.ci-obj{background:rgba(0,0,0,.42);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:14px;padding:8px 14px;text-align:right;color:#fff}.ci-obj b{display:block;font-size:15px}.ci-obj span{font-size:13px;opacity:.85}
.ci-compass{position:absolute;top:74px;left:50%;transform:translateX(-50%);z-index:5;width:46px;height:46px;border-radius:50%;background:rgba(0,0,0,.42);backdrop-filter:blur(14px);display:grid;place-items:center;pointer-events:none;transition:opacity .3s}
.ci-compass i{width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-bottom:20px solid #ffd60a;transition:transform .1s}
.ci-prompt{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:6;background:rgba(255,255,255,.95);color:#161616;border-radius:999px;padding:10px 18px;font-weight:600;box-shadow:0 10px 30px -10px rgba(0,0,0,.4);pointer-events:none}.ci-prompt kbd{background:#161616;color:#fff;border-radius:6px;padding:2px 7px;font:700 13px Inter,sans-serif}
.ci-stick{position:absolute;left:20px;bottom:20px;z-index:6;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.4);display:none;place-items:center;touch-action:none}.ci-stick i{width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.85)}
.ci-act{position:absolute;right:22px;bottom:30px;z-index:6;width:84px;height:84px;border-radius:50%;border:0;background:rgba(255,255,255,.25);color:#fff;font:700 16px Inter,sans-serif;display:none}.ci-act.on{background:#ffd60a;color:#161616}
@media (pointer:coarse){.ci-stick{display:grid}.ci-act{display:block}.ci-prompt{bottom:130px}}
.ci-card .ci-hear{margin-top:8px}
.ci-flash{position:absolute;inset:0;z-index:4;pointer-events:none;background:rgba(255,59,48,.0)}.ci-flash.on{animation:ciflash .6s ease-out}@keyframes ciflash{0%{background:rgba(255,59,48,.45)}100%{background:rgba(255,59,48,0)}}
.ci-who{display:flex;flex-direction:column;gap:2px;text-align:left;background:#f2f2f7;border-radius:16px;padding:10px 14px;margin-bottom:10px}.ci-who b{font-size:14px}.ci-who span{font-size:15px;color:#3a3a3c}

`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();
