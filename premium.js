// PREMIUM (Dec 2026, round 3): landing page, sign-up, dashboard, locked areas, real Kids News,
// one clean start card for every game, and the About page in Transcend Learning's own words.
// Loaded after pages.js and overrides some of its routes.

const CONTACT_EMAIL='kingraffy@outlook.com';
const TL_URL='https://www.transcendlearning.com.au/';
const LOCKED=new Set(['reading','stories','arcade','maths']);
const LOCK_SVG='<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="7" width="10" height="7.5" rx="2" fill="currentColor"/></svg>';
const SECTION_NAME={reading:'Reading',stories:'Stories',arcade:'Games',maths:'Maths',train:'Missions',units:'Units',progress:'Progress'};
const mac=(src,alt)=>`<div class="dev-mac"><div class="scr"><img src="${src}" alt="${alt}" loading="lazy"></div><div class="base"></div></div>`;
const pad=(src,alt)=>`<div class="dev-pad"><div class="scr"><img src="${src}" alt="${alt}" loading="lazy"></div></div>`;

// ---------- NEWS DATA ----------
let NEWS=null;
function loadNews(){if(NEWS)return Promise.resolve(NEWS);return fetch('news.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>NEWS=d&&Array.isArray(d.items)?d:{items:[]}).catch(()=>NEWS={items:[]})}
const myTopics=()=>{try{return JSON.parse(localStorage.getItem('chunkit_news')||'[]')}catch(e){return[]}};
const ago=iso=>{if(!iso)return'';const h=(Date.now()-Date.parse(iso))/36e5;return h<1?'Just now':h<24?Math.round(h)+'h ago':Math.round(h/24)+'d ago'};
const safeLink=u=>/^https:\/\//.test(u)?u.replace(/"/g,'%22'):'#';
const newsCard=(i,big)=>`<a class="ncard${big?' nbig':''}" href="${safeLink(i.link)}" target="_blank" rel="noopener noreferrer"><div class="nmeta"><span class="nsrc">${esc(i.source)}</span><span>${esc(i.topic)} · ${ago(i.date)}</span></div><h3>${shunHL(esc(i.title))}</h3>${big&&i.summary?`<p>${esc(i.summary)}</p>`:''}<span class="more">Read it at ${esc(i.source)} ›</span></a>`;

// ---------- LANDING (logged out) ----------
function landing(){
  document.body.classList.remove('dark');
  view.innerHTML=`<div class="enter lp">
  <section class="lp-hero"><div class="lp-eyebrow">Transcend Learning <span>×</span> Raff HQ</div>
    <h1>Confidence starts<br>with one word.</h1>
    <p class="lp-sub">Chunk It turns a real tutor's method into an app students actually want to open. <b>Don't guess. Chunk it. Flip it.</b></p>
    <div class="lp-cta"><a class="btn pri lg" href="#login">Get started free</a><a class="btn lg ghost" href="#watch" id="lpWatch">Watch how it works <span aria-hidden="true">▷</span></a></div>
    <div class="lp-devices">${mac('img/shots/read.jpg','Chunk It story page with highlighted shun words')}${pad('img/shots/train.jpg','Guess Train game')}</div></section>
  <section class="lp-values"><div class="lp-kicker">Built on Transcend Learning's values</div>
    <div class="lp-3"><div><h3>Safe.</h3><p>Emotional safety first. A space where students feel seen, heard and supported. No ads, no strangers, no pressure.</p></div>
    <div><h3>Secure.</h3><p>Clear progress you can see. Every answer shapes the next word, so students work right at their level.</p></div>
    <div><h3>Successful.</h3><p>Proud, independent readers. Mistakes are found and fixed in minutes, not at the end of term.</p></div></div></section>
  <section class="lp-row"><div class="lp-copy"><div class="lp-kicker">Reading</div><h2>Break it down.<br>Build it back up.</h2><p>Long words stop being scary. Students cut a word into chunks, flip the vowel short or long, then say it out loud. The mic listens, and GuardBot catches a guess.</p><ul class="lp-ticks"><li>Missions that adapt every answer</li><li>Lisa's units, in her teaching order</li><li>Colour-coded shun endings everywhere</li></ul></div>${mac('img/shots/read.jpg','A Chunk It story')}</section>
  <section class="lp-row rev"><div class="lp-copy"><div class="lp-kicker">Games</div><h2>Play, but<br>read first.</h2><p>No free shots. Every game asks a reading or maths question before you play on, and game time runs one minute at a go. Then it's back to reading.</p><a class="lp-link" href="#login">See the games ›</a></div>${pad('img/shots/train2.jpg','Guess Train in 3D')}</section>
  <section class="lp-row"><div class="lp-copy"><div class="lp-kicker">Maths</div><h2>Times tables,<br>the same way.</h2><p>Roll two dice and multiply. Stuck? Chunk it: 6 × 7 is 6 × 5 plus 6 × 2. Or flip it: 7 × 6 is the same as 6 × 7. More maths is on the way.</p></div>${mac('img/shots/maths.jpg','Dice Times maths game')}</section>
  <section class="lp-dark" id="watch"><div class="lp-kicker">How to play</div><h2>See it in 38 seconds.</h2>
    <div class="vidwrap"><video id="howvid" src="media/how-to-play.mp4" poster="img/shots/train.jpg" controls playsinline preload="metadata" aria-label="How to play Guess Train"></video></div></section>
  <section class="lp-founder"><div class="lp-kicker">From a real tutoring room</div>
    <blockquote>"Confidence is the foundation of all academic success."</blockquote><p class="lp-attr">Transcend Learning's approach, Torquay, Victoria</p>
    <div class="lp-2"><div class="card"><h3 class="tlh">Transcend Learning</h3><p>Founder Lisa Benson has guided 300+ students one-to-one, with 20+ years across mainstream and diverse-needs teaching. Every method in Chunk It comes from her sessions.</p><a class="lp-link" href="${TL_URL}" target="_blank" rel="noopener">Visit Transcend Learning ›</a></div>
      <div class="card"><h3>Raff HQ</h3><p>The student studio that builds the app. A student's eye for what's boring and what's actually fun, so practice feels like something you'd choose to do.</p><a class="lp-link" href="#about">Our story ›</a></div></div></section>
  <section class="lp-final"><h2>Start reading with confidence.</h2><p>Free during the beta. Set up with a parent, guardian or tutor in under a minute.</p><div class="lp-cta"><a class="btn pri lg" href="#login">Create a free account</a><button class="btn lg ghost" id="lpTry">Try the demo account</button></div></section></div>`;
  $('#lpTry').onclick=()=>{ACCOUNT.ensureTest();ACCOUNT.use('test','home')};
  $('#lpWatch').onclick=e=>{e.preventDefault();$('#watch').scrollIntoView({behavior:'smooth'})};
  const v=$('#howvid');if(v)v.onerror=()=>{const w=v.closest('section');if(w)w.remove()}}

// ---------- DASHBOARD (logged in) ----------
function dashboard(){
  const p=ACCOUNT.profile()||{name:'there'};const hr=new Date().getHours();const hi=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
  view.innerHTML=`<div class="enter db">
  <section class="db-head"><div><div class="lp-kicker">${hi}</div><h1>${esc(p.test?'Welcome back':p.name)}.</h1><p class="sub">Ready for today's words? A mission takes about five minutes.</p></div>
    <div class="db-cta"><button class="btn pri lg" id="dbGo">Start today's mission</button></div></section>
  <section class="section">${levelCard()}</section>
  <div class="db-grid">
    ${[['reading','Reading','Missions, units and progress','r'],['stories','Stories','Pick a topic and read','s'],['arcade','Games','Read to play','g'],['maths','Maths','Dice Times','m']].map(([h,t,d,c])=>`<a class="db-tile t-${c}" href="#${h}"><span class="ic"></span><h3>${t}</h3><p>${d}</p></a>`).join('')}
  </div>
  <section class="section" style="margin-top:26px">${planCard()}</section>
  <section class="section"><div class="db-row"><h2>News for you</h2><a class="lp-link" href="#news">All news ›</a></div><div class="db-news" id="dbNews"><p class="sub">Loading today's news…</p></div></section>
  <section class="section"><div class="vidrow card"><div><div class="lp-kicker">New to the games?</div><h3>Watch how to play.</h3><p class="sub">38 seconds, with sound.</p></div><div class="vidwrap sm"><video src="media/how-to-play.mp4" poster="img/shots/train.jpg" controls playsinline preload="none"></video></div></div></section></div>`;
  $('#dbGo').onclick=()=>{ac();go('train');setTimeout(()=>mission(),60)};
  try{bindPlan(view)}catch(e){}
  loadNews().then(d=>{const box=$('#dbNews');if(!box)return;const t=myTopics();let items=d.items.filter(i=>!t.length||t.includes(i.topic)).slice(0,3);if(!items.length)items=d.items.slice(0,3);
    box.innerHTML=items.length?items.map(i=>newsCard(i,false)).join(''):'<p class="sub">News will appear here soon.</p>'})}

// ---------- SIGN UP / LOG IN ----------
function welcomePage(){
  document.body.classList.remove('dark');ACCOUNT.ensureTest();const profs=Object.values(ACCOUNT.all()).filter(p=>!p.test);
  const want=location.hash.slice(1);const sec=SECTION_NAME[want];
  view.innerHTML=`<div class="enter wl">
   <aside class="wl-brand"><div class="lp-eyebrow light">Transcend Learning <span>×</span> Raff HQ</div><h1>${sec?`Sign up to open ${sec}.`:'Welcome to Chunk It.'}</h1>
     <p>The reading app built on a real tutor's method. Free during the beta.</p>
     <ul class="wl-list"><li><b>Safe.</b> No ads, no strangers, nothing to buy.</li><li><b>Secure.</b> Progress stays on this device.</li><li><b>Successful.</b> Every answer sets the next word.</li></ul>
     ${pad('img/shots/train.jpg','Guess Train')}</aside>
   <section class="wl-main"><div class="seg wl-tabs" role="tablist"><button data-t="new" aria-pressed="true">Create account</button><button data-t="in" aria-pressed="false">Log in</button><button data-t="try" aria-pressed="false">Just looking</button></div>
    <form class="wl-pane" id="signup" autocomplete="off" data-p="new"><h2>Create your account</h2><p class="sub">Do this with a parent, guardian or tutor beside you.</p>
      <label>First name or nickname<input id="su_name" maxlength="24" required placeholder="e.g. Raff"></label>
      <div class="wl-2"><label>Year level<select id="su_year">${YEARS.map(y=>`<option ${y==='Year 8'?'selected':''}>${y}</option>`).join('')}</select></label>
      <label>PIN <span class="sub">(optional)</span><input id="su_pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="••••"></label></div>
      <div class="su-safe"><b>What we keep:</b> a first name or nickname, a year level and reading progress, in this browser on this device. No email, no surname, no ads.</div>
      <label class="chk" id="su_parent_row"><input type="checkbox" id="su_parent"> <span>I'm the student's <b>parent, guardian or tutor</b>, and I'm happy for them to use Chunk It.</span></label>
      <label class="chk"><input type="checkbox" id="su_ok" required> <span>I agree to the <a href="#terms">Terms of Use</a> and <a href="#privacy">Privacy Policy</a>.</span></label>
      <button class="btn pri lg wide" type="submit">Create account</button><p class="msg" id="su_msg"></p></form>
    <div class="wl-pane" data-p="in" hidden><h2>Welcome back</h2>
      ${profs.length?`<div class="plist">${profs.map(p=>`<button class="pbtn" data-id="${esc(p.id)}"><span class="av">${esc(p.name[0]||'?').toUpperCase()}</span><span><b>${esc(p.name)}</b><small>${esc(p.year)}</small></span></button>`).join('')}</div><div id="pinbox" hidden><label>PIN<input id="li_pin" inputmode="numeric" maxlength="4"></label><button class="btn pri" id="li_go">Log in</button></div><p class="msg" id="li_msg"></p>`:'<p class="sub">No accounts on this device yet. Accounts are saved in the browser they were made in.</p>'}</div>
    <div class="wl-pane" data-p="try" hidden><h2>Have a look around</h2><p class="sub">The demo account has everything unlocked. Anyone using this device can open it, so don't use it for a real student.</p><button class="btn pri lg wide" id="testgo">Open the demo account</button></div>
    <p class="sub center wl-foot">Questions? <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> · <a href="#legal">Privacy and safety</a></p></section></div>`;
  const tab=t=>{view.querySelectorAll('.wl-tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));view.querySelectorAll('.wl-pane').forEach(p=>p.hidden=p.dataset.p!==t)};
  view.querySelectorAll('.wl-tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.t));if(profs.length&&!sec)tab('in');
  const kid=()=>$('#su_year').value!=='Adult / tutor';const sync=()=>{$('#su_parent_row').hidden=!kid();$('#su_parent').required=kid()};$('#su_year').onchange=sync;sync();
  $('#signup').onsubmit=e=>{e.preventDefault();const name=$('#su_name').value.trim(),pin=$('#su_pin').value.trim();if(!name)return;
    if(kid()&&!$('#su_parent').checked){$('#su_msg').textContent='A parent, guardian or tutor needs to tick the box first.';return}
    if(pin&&!/^\d{4}$/.test(pin)){$('#su_msg').textContent='The PIN needs to be 4 numbers, or leave it empty.';return}
    const id='p'+Date.now().toString(36);ACCOUNT.save({id,name,year:$('#su_year').value,pin:pin||null,placed:false,created:Date.now(),consent:{terms:'2026-12-01',adult:kid()?'parent-guardian-tutor':'self',at:Date.now()}});ACCOUNT.use(id,'placement')};
  let pick=null;view.querySelectorAll('.pbtn').forEach(b=>b.onclick=()=>{const p=ACCOUNT.all()[b.dataset.id];pick=p;view.querySelectorAll('.pbtn').forEach(x=>x.classList.toggle('on',x===b));if(p.pin){$('#pinbox').hidden=false;$('#li_pin').focus()}else ACCOUNT.use(p.id,p.placed?'home':'placement')});
  const li=$('#li_go');if(li)li.onclick=()=>{if(!pick)return;if($('#li_pin').value===pick.pin)ACCOUNT.use(pick.id,pick.placed?'home':'placement');else $('#li_msg').textContent='That PIN doesn’t match. Try again.'};
  $('#testgo').onclick=()=>ACCOUNT.use('test','home')}

// ---------- KIDS NEWS (live) ----------
function newsLive(){const pick=new Set(myTopics());
  view.innerHTML=`<div class="enter">${heroBlock('Kids News','The news you care about.','Real stories from news made for kids and students, picked by the topics you like. Tap a headline to read it at the source.')}
  <div class="filters"><div class="chiprow wrap" id="nwT"><button class="chip ${pick.size?'':'on'}" data-t="">All topics</button>${NEWS_TOPICS.map(t=>`<button class="chip ${pick.has(t)?'on':''}" data-t="${t}" aria-pressed="${pick.has(t)}">${t}</button>`).join('')}</div></div>
  <div class="news-grid" id="nwList"><p class="sub">Loading the latest news…</p></div>
  <p class="sub center draftnote" id="nwFoot"></p></div>`;
  const render=()=>loadNews().then(d=>{const box=$('#nwList');if(!box)return;const items=d.items.filter(i=>!pick.size||pick.has(i.topic));
    box.innerHTML=items.length?items.slice(0,24).map((i,k)=>newsCard(i,k<2)).join(''):'<p class="sub">No stories on those topics today. Try another topic.</p>';
    $('#nwFoot').innerHTML=d.updated?`Updated ${ago(d.updated).toLowerCase()} from ${(d.sources||[]).map(esc).join(', ')}. Headlines link to the original story. Stories are filtered for younger readers, but a grown-up should still check anything that worries you.`:''});
  view.querySelectorAll('#nwT .chip').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(!t)pick.clear();else pick.has(t)?pick.delete(t):pick.add(t);try{localStorage.setItem('chunkit_news',JSON.stringify([...pick]))}catch(e){}
    view.querySelectorAll('#nwT .chip').forEach(c=>c.classList.toggle('on',c.dataset.t?pick.has(c.dataset.t):!pick.size));render()});
  render()}

// ---------- ABOUT ----------
function aboutV3(){
  view.innerHTML=`<div class="enter">${heroBlock('About','Two teams. <span class="g">One way to read.</span>','Chunk It is made by Transcend Learning and Raff HQ: a tutor who knows how students learn to read, and a student who knows what makes an app worth opening.')}
  <section class="lp-row"><div class="lp-copy"><div class="lp-kicker">How it started</div><h2>It started<br>with one word.</h2><p>Raff kept guessing long words in his tutoring sessions. His tutor, Lisa, had a simple fix: <b>don't guess, chunk it, flip it.</b> Cut the word into pieces, find the vowel, try it short and long, then read it.</p><p>It worked. So Raff built an app around it, so he and other students could practise between sessions, with games that make you read before you play.</p></div>${mac('img/shots/read.jpg','Chunk It')}</section>
  <div class="about2">
    <div class="card"><span class="eyebrow">The teaching</span><h3 class="tlh">Transcend Learning</h3><p>One-to-one and small-group tutoring and homeschooling in Torquay, Victoria, for Prep to Year 10, face to face or online, aligned with the Victorian Curriculum. Programs in Maths, English, Diverse Abilities and High Flyers.</p><p>Founder Lisa Benson has guided 300+ students one-to-one, with 20+ years across mainstream and diverse-needs settings. Her approach is empathy-led and confidence-first.</p><a class="btn" href="${TL_URL}" target="_blank" rel="noopener">Visit Transcend Learning</a></div>
    <div class="card"><span class="eyebrow">The build</span><h3>Raff HQ</h3><p>Raff HQ is the student-run studio behind the app. It designs the screens, builds the games and tests every change, with a student's eye for what's boring and what's fun.</p><p>The aim: as calm and clear as the best apps, and much more fun than a worksheet.</p><a class="btn" href="mailto:${CONTACT_EMAIL}">Email Raff HQ</a></div></div>
  <section class="section"><div class="sechead"><h2>Safe. Secure. Successful.</h2><p>Transcend Learning's values, built into the app.</p></div><div class="steps3">
    <div class="card step"><span class="num">1</span><h3>Reading first.</h3><p>Games are the reward, never the shortcut. You read to play.</p></div>
    <div class="card step"><span class="num">2</span><h3>Mistakes are exploring.</h3><p>A wrong chunk costs nothing. Only guessing gets caught.</p></div>
    <div class="card step"><span class="num">3</span><h3>Grown-ups in charge.</h3><p>No ads, no tracking, no chat with strangers. Parents and tutors set up every account.</p></div></div></section>
  <section class="section"><div class="card contact"><div><span class="eyebrow">Get in touch</span><h3>Questions, ideas or a school trial?</h3><p class="sub">Email <b>${CONTACT_EMAIL}</b>. For tutoring with Lisa, contact <a href="${TL_URL}contact" target="_blank" rel="noopener">Transcend Learning</a>.</p></div><a class="btn pri lg" href="mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Chunk It')}">Email us</a></div></section></div>`}

// ---------- ONE CLEAN START CARD FOR EVERY GAME ----------
const GAME_GUIDE={
 hoops:{name:'Hoops',skill:'Reading big words',steps:['Read the word and answer it','Tap when the marker is on the rim','Tap again when power is in the green'],tip:'Two in a row moves you back to the three-point line.'},
 penalty:{name:'Penalty Shootout',skill:'Reading big words',steps:['Read the word and answer it','Tap to aim, left to right','Tap to set power: too much sails over'],tip:'Corners are hardest for the keeper.'},
 footy:{name:'Set Shot',skill:'Reading big words',steps:['Read the word and answer it','Tap to aim, allowing for the wind','Tap to set the power of the kick'],tip:'Goal is 6 points, a behind is 1.'},
 rush:{name:'Rush Hour',skill:'Chunking',steps:['Hop the chicken across the roads','Every 12 rows, pick the word chunked right','Right chunk earns a shield'],tip:'Arrow keys, WASD or swipe. Keep moving.'},
 slice:{name:'Chunk Slice',skill:'Chunking',steps:['Words fly up the screen','Swipe between the chunks: con | struc | tion','Cut every line before the word falls'],tip:'Wild swiping counts as guessing.'},
 fuel:{name:'Fuel Rush',skill:'Chunking and vowels',steps:['Dodge the traffic and watch your fuel','At each petrol station, read the word','Pick the right answer to fill your tank'],tip:'Wrong answers, empty tanks and too-fast guesses bring the police closer. Three strikes and you\'re busted.'},
 runner:{name:'Vowel Run',skill:'Short and long vowels',steps:['Look at the purple vowel','Left lane for short, right lane for long','Dodge barriers and grab coins'],tip:'Hopping lanes at the gate counts as a guess.'},
 guesstrain:{name:'Guess Train',skill:'Chunking and vowels',steps:['Read the word on the signal','Steer onto the track that chunks it right','At Flip junctions: left short, right long'],tip:'Hopping tracks at the last second lets the red Guess Train catch up.'}};
function applyGuide(){const h=location.hash.slice(1),G=GAME_GUIDE[h];if(!G)return;const card=document.querySelector('#arena .overlay .ovcard');if(!card||card.dataset.guided)return;
  const go=card.querySelector('.btn.pri');if(!go)return;card.dataset.guided='1';card.classList.add('guide');
  card.innerHTML=`<span class="g-skill">${G.skill}</span><h2>${G.name}</h2><ol class="g-steps">${G.steps.map((s,i)=>`<li><span>${i+1}</span>${s}</li>`).join('')}</ol><p class="g-tip">${G.tip}</p><div class="row center g-act"></div><p class="g-time">One minute of game time. Then it's back to reading.</p>`;
  card.querySelector('.g-act').appendChild(go);if(h==='guesstrain'){const w=document.createElement('a');w.className='btn lg ghost-d';w.href='#home';w.textContent='Watch how';w.onclick=e=>{e.preventDefault();showHowVideo()};card.querySelector('.g-act').appendChild(w)}}
function showHowVideo(){const s=document.createElement('div');s.className='vidsheet';s.innerHTML=`<div class="vs-card"><button class="x" aria-label="Close">✕</button><video src="media/how-to-play.mp4" controls autoplay playsinline></video></div>`;document.body.appendChild(s);s.onclick=e=>{if(e.target===s||e.target.classList.contains('x'))s.remove()}}

// ---------- LOCKED AREAS AND HEADER STATE ----------
function syncAuthUI(){const inn=loggedIn();
  document.querySelectorAll('.links a').forEach(a=>{const k=a.getAttribute('href').slice(1);const lock=!inn&&LOCKED.has(k);a.classList.toggle('locked',lock);const has=a.querySelector('.lk');if(lock&&!has)a.insertAdjacentHTML('beforeend',LOCK_SVG);if(!lock&&has)has.remove();a.title=lock?'Sign up to open '+(SECTION_NAME[k]||k):''});
  const st=document.querySelector('.navstat');if(st)st.style.display=inn?'':'none';
  const cta=$('#navGo');if(cta){cta.textContent=inn?'Start':'Sign up';cta.onclick=inn?()=>{ac();go('train');setTimeout(()=>mission(),50)}:()=>go('login')}}

// ---------- ROUTES ----------
PUBLIC_ROUTES.home=landing;PUBLIC_ROUTES.about=aboutV3;PUBLIC_ROUTES.news=newsLive;
EXTRA_ROUTES.home=dashboard;
addEventListener('hashchange',()=>{syncAuthUI();applyGuide();setTimeout(applyGuide,400)});
addEventListener('DOMContentLoaded',()=>{syncAuthUI();applyGuide();setTimeout(applyGuide,400)});

// footer contact
(function(){const f=document.querySelector('.fcols a[href^="mailto:"]');if(f)f.href='mailto:'+CONTACT_EMAIL})();

// ---------- STYLES ----------
(function(){const css=`
h1,h2{text-wrap:balance}.hero h1 .g{white-space:nowrap}
.links a.locked{opacity:.55}.links a .lk{width:11px;height:11px;margin-left:4px;vertical-align:-1px}
.lp{--ink:#161616}
.lp-eyebrow{font:600 15px Inter,-apple-system,sans-serif;letter-spacing:.01em;color:#6e6e73}.lp-eyebrow span{opacity:.5;margin:0 4px}.lp-eyebrow.light{color:rgba(255,255,255,.7)}
.lp-kicker{font:600 14px Inter,-apple-system,sans-serif;color:#b08900;letter-spacing:.02em;margin-bottom:10px}
.lp-hero{text-align:center;padding:72px 0 0}
.lp-hero h1{font-size:clamp(44px,7.4vw,96px);line-height:1.02;letter-spacing:-.035em;margin:14px auto 18px;max-width:14ch}
.lp-sub{font-size:clamp(18px,2vw,22px);line-height:1.45;color:#515154;max-width:34em;margin:0 auto}
.lp-cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:28px}
.btn.ghost{background:transparent;box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.18)}
.lp-devices{position:relative;margin:56px auto 0;max-width:1000px;padding-bottom:40px}
.lp-devices .dev-pad{position:absolute;right:-2%;bottom:0;width:40%}
.dev-mac .scr{background:#1d1d1f;border-radius:18px 18px 4px 4px;padding:10px;box-shadow:0 50px 90px -30px rgba(0,0,0,.45)}
.dev-mac .scr img,.dev-pad .scr img{display:block;width:100%;border-radius:8px}
.dev-mac .base{height:14px;margin:0 -5%;background:linear-gradient(#e3e3e6,#b9b9bf);border-radius:0 0 14px 14px;box-shadow:0 18px 30px -16px rgba(0,0,0,.4)}
.dev-pad .scr{background:#1d1d1f;border-radius:26px;padding:12px;box-shadow:0 40px 70px -24px rgba(0,0,0,.5)}.dev-pad .scr img{border-radius:14px}
.lp-values{padding:90px 0 30px;text-align:center}.lp-3{display:grid;grid-template-columns:repeat(3,1fr);gap:34px;text-align:left;margin-top:18px}
.lp-3 h3{font-size:34px;letter-spacing:-.02em;margin:0 0 8px}.lp-3 p{color:#515154;font-size:17px;line-height:1.5;margin:0}
.lp-row{display:grid;grid-template-columns:1fr 1.25fr;gap:56px;align-items:center;padding:80px 0}.lp-row.rev .lp-copy{order:2}
.lp-row h2,.lp-dark h2,.lp-final h2{font-size:clamp(36px,5vw,60px);line-height:1.04;letter-spacing:-.03em;margin:0 0 16px}
.lp-copy p{font-size:18px;line-height:1.55;color:#515154}.lp-ticks{list-style:none;padding:0;margin:18px 0 0;display:grid;gap:10px}
.lp-ticks li{padding-left:28px;position:relative;font-weight:500}.lp-ticks li::before{content:'';position:absolute;left:0;top:3px;width:18px;height:18px;border-radius:50%;background:#ffd60a}
.lp-link{font-weight:600;color:#0066cc;text-decoration:none}
.lp-dark{background:#0b0b0c;color:#f5f5f7;border-radius:36px;padding:70px 6% 60px;text-align:center;margin:40px 0}.lp-dark .lp-kicker{color:#ffd60a}.lp-dark .vidwrap{max-width:960px;margin:26px auto 0}
.lp-founder{text-align:center;padding:80px 0 20px}.lp-founder blockquote{font:600 clamp(28px,4vw,46px)/1.15 Fraunces,Georgia,serif;letter-spacing:-.02em;max-width:20ch;margin:0 auto}
.lp-attr{color:#6e6e73;margin:14px 0 34px}.lp-2{display:grid;grid-template-columns:1fr 1fr;gap:18px;text-align:left}.lp-2 .card{padding:28px}.lp-2 p{color:#515154;line-height:1.55}
.lp-final{text-align:center;padding:90px 0 60px}.lp-final p{color:#515154;font-size:19px}
@media(max-width:820px){.lp-3,.lp-2,.lp-row{grid-template-columns:1fr}.lp-row.rev .lp-copy{order:0}.lp-row{padding:44px 0;gap:26px}.lp-devices .dev-pad{position:relative;width:70%;margin:-12% auto 0;right:auto}}
.db-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;padding:54px 0 10px}.db-head h1{font-size:clamp(40px,6vw,68px);letter-spacing:-.03em;margin:0}
.db-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:22px}@media(max-width:820px){.db-grid{grid-template-columns:1fr 1fr}}
.db-tile{display:block;padding:22px;border-radius:24px;background:#fff;color:#161616;text-decoration:none;box-shadow:0 1px 2px rgba(0,0,0,.06);transition:transform .25s}.db-tile:hover{transform:translateY(-3px)}
.db-tile .ic{display:block;width:40px;height:40px;border-radius:12px;margin-bottom:26px}.db-tile h3{margin:0 0 2px;font-size:21px}.db-tile p{margin:0;color:#6e6e73;font-size:14px}
.t-r .ic{background:linear-gradient(135deg,#ffd60a,#ff9f0a)}.t-s .ic{background:linear-gradient(135deg,#64d2ff,#0a84ff)}.t-g .ic{background:linear-gradient(135deg,#30d158,#0a8f4a)}.t-m .ic{background:linear-gradient(135deg,#bf5af2,#7d3cff)}
.db-row{display:flex;justify-content:space-between;align-items:baseline}.db-row h2{margin:0 0 12px}
.db-news{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}@media(max-width:820px){.db-news{grid-template-columns:1fr}}
.vidrow{display:grid;grid-template-columns:1fr 1.3fr;gap:24px;align-items:center;padding:24px}.vidwrap.sm{border-radius:18px}@media(max-width:820px){.vidrow{grid-template-columns:1fr}}
.ncard{display:flex;flex-direction:column;gap:8px;padding:20px;border-radius:22px;background:#fff;color:#161616;text-decoration:none;box-shadow:0 1px 2px rgba(0,0,0,.06);transition:transform .25s}.ncard:hover{transform:translateY(-2px)}
.ncard h3{margin:0;font-size:19px;line-height:1.3}.ncard.nbig h3{font-size:24px}.ncard p{margin:0;color:#515154;font-size:16px;line-height:1.45}.ncard .more{margin-top:auto;font-size:14px;color:#0066cc;font-weight:600}
.nmeta{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#86868b}.nsrc{font-weight:700;color:#161616}
.news-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}.news-grid .ncard.nbig{grid-column:span 2}@media(max-width:700px){.news-grid .ncard.nbig{grid-column:auto}}
.wl{display:grid;grid-template-columns:1fr 1.05fr;gap:0;margin-top:28px;border-radius:32px;overflow:hidden;background:#fff;box-shadow:0 30px 80px -40px rgba(0,0,0,.35)}
.wl-brand{background:#0b0b0c;color:#f5f5f7;padding:48px 44px;display:flex;flex-direction:column;gap:14px}.wl-brand h1{font-size:clamp(34px,4vw,50px);line-height:1.05;letter-spacing:-.03em;margin:6px 0 0;color:#fff}
.wl-brand p{color:rgba(255,255,255,.72);font-size:17px;margin:0}.wl-list{list-style:none;padding:0;margin:8px 0 18px;display:grid;gap:10px;color:rgba(255,255,255,.85)}.wl-list b{color:#ffd60a}
.wl-brand .dev-pad{margin-top:auto}
.wl-main{padding:40px 44px;display:flex;flex-direction:column;gap:16px}.wl-tabs{align-self:flex-start}.wl-pane h2{margin:6px 0 4px;font-size:30px;letter-spacing:-.02em}
.wl-pane label{display:grid;gap:6px;font-weight:600;font-size:14px;margin:12px 0}.wl-pane input:not([type=checkbox]),.wl-pane select{font:500 17px Inter,-apple-system,sans-serif;padding:13px 14px;border-radius:14px;border:1.5px solid rgba(0,0,0,.12);background:#fafafa}
.wl-pane input:focus,.wl-pane select:focus{outline:none;border-color:#0a84ff;box-shadow:0 0 0 4px rgba(10,132,255,.15)}
.wl-pane label.chk{display:flex;font-weight:500;align-items:flex-start;gap:10px}.wl-2{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end}.btn.wide{width:100%;margin-top:8px}
.wl-foot{margin-top:auto;font-size:14px}
@media(max-width:860px){.wl{grid-template-columns:1fr}.wl-brand .dev-pad{display:none}.wl-brand,.wl-main{padding:30px 24px}}
.ovcard.guide{text-align:left;max-width:460px}.g-skill{display:inline-block;font:700 12px Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#ffd60a}
.ovcard.guide h2{margin:6px 0 14px;font-size:36px}.g-steps{list-style:none;padding:0;margin:0 0 14px;display:grid;gap:10px}
.g-steps li{display:flex;gap:12px;align-items:center;font-size:17px;line-height:1.3}.g-steps span{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#ffd60a;color:#161616;font-weight:700;font-size:14px}
.g-tip{color:rgba(255,255,255,.65);font-size:14px;margin:0 0 16px}.g-act{justify-content:flex-start!important;gap:10px}.g-time{font-size:12px;color:rgba(255,255,255,.45);margin:12px 0 0}
.btn.ghost-d{background:rgba(255,255,255,.12);color:#fff}
.vidsheet{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.7);display:grid;place-items:center;padding:20px}.vs-card{position:relative;width:min(960px,100%)}.vs-card video{width:100%;border-radius:20px;display:block}
.vs-card .x{position:absolute;top:-44px;right:0;border:0;background:rgba(255,255,255,.15);color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();
