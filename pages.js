// PAGES (Dec 2026): the new site shell around the trainer.
// Home, Reading hub, Games hub (20 slots), Stories library, Maths (Dice Times), Kids News (soon), Plans (soon),
// About, Legal centre (cookies, security, acceptable use, children, AI, accessibility), and the Ask Chunky chat bubble.
// Loaded after the main inline script; route() checks PUBLIC_ROUTES and EXTRA_ROUTES first.

const BRAND_LOCK='<span class="tl">Transcend Learning</span> <span class="x">×</span> <span class="rhq">Raff HQ</span>';
const loggedIn=()=>!!(ACCOUNT.current()&&ACCOUNT.profile());
const heroBlock=(kicker,h1,p,extra='')=>`<section class="hero pg-hero"><div class="kicker">${kicker}</div><h1>${h1}</h1>${p?`<p>${p}</p>`:''}${extra}</section>`;
const soonPill='<span class="soon-pill">Coming soon</span>';

// ---------- HOME ----------
function homeV2(){
  const inn=loggedIn();
  const cta=inn?`<button class="btn pri lg" id="hmStart">Start a mission</button><a class="btn lg" href="#arcade">Play games</a>`
               :`<a class="btn pri lg" href="#login">Create a free account</a><button class="btn lg" id="hmTry">Try it now</button>`;
  view.innerHTML=`<div class="enter home2">
  <section class="hero pg-hero home-hero"><div class="kicker">${BRAND_LOCK} · Beta</div>
    <h1>Don't guess. <span class="g">Chunk it. Flip it.</span></h1>
    <p>The reading app that started at a real tutoring table. Break big words into chunks, flip the vowel until it lands, then read it out loud. Games, stories and a helper that listens come with it.</p>
    <div class="row">${cta}</div></section>
  <div class="heroimg hero2"><img src="img/hero_home.jpg" alt="" onerror="this.src='img/hero.jpg'"><div class="cap">con <span style="color:#0a84ff">|</span> struc <span style="color:#0a84ff">|</span> <span class="shc tion">tion</span></div></div>
  ${inn?`<section class="section">${levelCard()}</section><section class="section" style="margin-top:22px">${planCard()}</section>`:''}
  <section class="section"><div class="sechead"><h2>Three steps. Every word.</h2><p>The same method Lisa uses at Transcend Learning, built into every page.</p></div>
    <div class="steps3">
      <div class="card step"><span class="num">1</span><h3>Chunk it.</h3><p>Draw a line just before the shun ending, then cut the rest into groups of 2 or 3 letters.</p><div class="demo">ac <b>|</b> <span class="shc tion">tion</span></div></div>
      <div class="card step"><span class="num">2</span><h3>Flip it.</h3><p>Find the vowel. Try it short, then long, with the whole word in view. Pick the one that makes a real word.</p><div class="demo">m<span class="vv">ō</span> <b>|</b> <span class="shc tion">tion</span></div></div>
      <div class="card step"><span class="num">3</span><h3>Read it.</h3><p>Say it out loud. The mic listens, and GuardBot catches a guess so you slow down and chunk it again.</p><div class="demo">🎙 "motion"</div></div>
    </div></section>
  <section class="section" id="howto"><div class="sechead"><h2>How to play.</h2><p>Every game asks a reading question before you can play on. Here's Guess Train in under a minute.</p></div>
    <div class="vidwrap"><video id="howvid" src="media/how-to-play.mp4" poster="img/cover_train.jpg" controls playsinline preload="metadata" aria-label="How to play Guess Train"></video></div></section>
  <section class="band"><div class="sechead"><h2>Everything in one place.</h2><p>Pick where you want to go.</p></div>
    <div class="explore">${[
      ['reading','Reading','Missions, units and your progress.','hero_home','Start here'],
      ['stories','Stories','Short reads on sport, space, animals and more.','stories_cover','Read'],
      ['arcade','Games','8 games now, 20 on the way.','cover_train','Play'],
      ['maths','Maths','Dice Times: roll, chunk it, flip it.','maths_dice','New'],
      ['news','Kids News','The news you care about, at your level.','news_cover','Soon'],
      ['plans','Plans','Family, tutor and school plans.','kids_reading','Soon']
    ].map(([h,t,d,pic,tag])=>`<a class="xcard" href="#${h}"><div class="ximg"><img src="img/${pic}.jpg" alt="" loading="lazy" onerror="this.src='img/hero.jpg'"></div><div class="xbody"><span class="eyebrow">${tag}</span><h3>${t}</h3><p>${d}</p></div></a>`).join('')}</div></section>
  <section class="section split"><div class="splitimg"><img src="img/kids_reading.jpg" alt="Illustration of two students and a tutor reading on a tablet" loading="lazy" onerror="this.parentElement.remove()"><span class="imgnote">Illustration</span></div>
    <div><span class="eyebrow">Made at the tutoring table</span><h2>Built by a student and his tutor.</h2><p>Chunk It began in real sessions at Transcend Learning, where Raff and his tutor Lisa needed a better way to beat guessing on big words. Raff HQ turned Lisa's method into an app.</p><a class="btn" href="#about">Read our story</a></div></section>
  <section class="section"><div class="trust">
    <div><b>No ads.</b><span>Nothing to buy inside the beta.</span></div>
    <div><b>No tracking cookies.</b><span>Progress stays on your device.</span></div>
    <div><b>Kid-safe by design.</b><span>Parents and tutors set up accounts.</span></div>
    <div><b>Open about AI.</b><span>What it does, and what it never does.</span></div></div>
    <p class="sub center" style="margin-top:14px"><a href="#legal">Privacy, terms, cookies and security</a></p></section>
  <div class="note"><div class="ico">L</div><p><b>Lisa's rule.</b> Get off the guess train. Find the vowel, try it long, try it short: which one lands you there? Then chunk it, chunk it, chunk it.</p></div></div>`;
  const s=$('#hmStart');if(s)s.onclick=()=>{ac();go('train');setTimeout(()=>mission(),60)};
  const t=$('#hmTry');if(t)t.onclick=()=>{ACCOUNT.ensureTest();ACCOUNT.use('test','home')};
  const v=$('#howvid');if(v)v.onerror=()=>{const w=v.closest('section');if(w)w.remove()};
  if(inn){try{bindPlan(view)}catch(e){}}
}

// ---------- READING HUB ----------
function readingPage(){
  view.innerHTML=`<div class="enter">${heroBlock('Reading','Chunk it. <span class="g">Flip it. Read it.</span>','Pick how you want to practise today. Everything adapts to your level.')}
  <section class="section">${levelCard()}</section>
  <div class="hubgrid">
    <a class="card hub" href="#train"><span class="eyebrow">Daily</span><h3>Missions</h3><p>Ten words: chunk, flip, spell and read aloud. The fastest way to level up.</p><span class="more">Start ›</span></a>
    <a class="card hub" href="#units"><span class="eyebrow">Step by step</span><h3>Units</h3><p>Vowels, Magic E, Bossy R, suffixes, shun, ci and ti. In the order Lisa teaches them.</p><span class="more">Open units ›</span></a>
    <a class="card hub" href="#stories"><span class="eyebrow">Read</span><h3>Stories</h3><p>Pick a topic you like and read a short story, then answer three questions.</p><span class="more">Find a story ›</span></a>
    <a class="card hub" href="#progress"><span class="eyebrow">You</span><h3>Progress</h3><p>Your level, skills, badges and the report for your tutor.</p><span class="more">See progress ›</span></a>
    <div class="card hub soon"><span class="eyebrow">${soonPill}</span><h3>Spelling Check</h3><p>Hear a word, chunk it, spell it. The helper points to the chunk you missed.</p></div>
    <div class="card hub soon"><span class="eyebrow">${soonPill}</span><h3>Read-Aloud Coach</h3><p>Read a whole page out loud. The helper listens and stops you at the word you guessed.</p></div>
  </div></div>`}

// ---------- GAMES HUB (20 slots) ----------
const SOON_GAMES=[
 ['Spelling Bee','Hear it, chunk it, spell it before the timer.'],['Magic E Garage','Fix the cars by adding the magic e.'],
 ['Bossy R Racer','Steer into ar, or or er.'],['Syllable Surf','Ride a wave for every syllable.'],
 ['Word Builder','Snap chunks together to build a word.'],['Rhyme Rocket','Launch when the rhyme lands.'],
 ['Suffix Factory','Double it, drop it or just add it.'],['Sentence Sprint','Read the sentence, pick the missing word.'],
 ['Story Quest','Choose your path, read to unlock it.'],['Vowel Volley','Hit short or long back over the net.'],
 ['Sight Word Snap','Snap the word you hear.'],['Fraction Pizza','Maths: slice it right.']];
function gamesPage(){
  const live=ARCADE.length+1;
  view.innerHTML=`<div class="enter">${heroBlock('Games','Read to <span class="g">play.</span>',`No free shots. Every game asks a reading or maths question first, and game time runs one minute at a go. ${live} games now, 20 at launch.`)}
  ${arcadeCards()}
  <section class="section"><div class="sechead"><h2>Maths game.</h2></div><div class="arcade-grid">
    <a class="acard" href="#maths"><img src="img/maths_dice.jpg" alt="" onerror="this.src='img/fraction.jpg'"><div class="txt"><span class="eyebrow">Maths · times tables</span><h3>Dice Times</h3><p>Roll two dice, then chunk it or flip it to find the answer.</p><div class="row"><span class="btn pri">Play</span><span class="best">Best ${store.get('best_dice',0)}</span></div></div></a></div></section>
  <section class="section"><div class="sechead"><h2>Coming soon.</h2><p>${SOON_GAMES.length} more on the way. Tell us which one you want first.</p></div>
    <div class="soongrid">${SOON_GAMES.map(([n,d])=>`<div class="soon-card"><span class="soon-pill">Soon</span><h3>${n}</h3><p>${d}</p></div>`).join('')}</div>
    <div class="row center" style="margin-top:18px"><button class="btn" id="voteGame">Vote for a game</button></div></section></div>`;
  $('#voteGame').onclick=()=>openHelp('ask')}

// ---------- STORIES LIBRARY ----------
const TOPICS=['All','Sport','Funny','Mystery','Space','Animals','Ocean','Tech'];
const SKILLS=['All','shun','short vowels','Magic E','Bossy R','suffixes'];
const STORY_META={lastshot:['Sport','shun'],chicken:['Funny','shun'],grandfinal:['Sport','shun'],heist:['Mystery','shun'],missioncontrol:['Space','shun'],robotbuild:['Tech','shun']};
STORIES.push(
 {id:'reefrescue',lv:1,pic:'story_reef',title:'The Reef Rescue',topic:'Ocean',focus:'short vowels',
  text:`Pip the crab lived on a red rock at the edge of the reef. One day a big net drifted past and got stuck on the rock. A small fish was trapped in it! Pip did not panic. She grabbed the net with her claws and began to snip. Snip, snip, snap. The net split and the fish shot out like a rocket. "Thanks!" said the fish, and it did a flip in the water. That night the whole reef had a fish party, and Pip was the guest of honour.`,
  qs:[{q:'Where did Pip live?',o:['On a red rock at the reef','In a sunken ship','On the beach'],a:0},{q:'What was trapped in the net?',o:['A crab','A small fish','A turtle'],a:1},{q:'How did Pip free it?',o:['She called for help','She snipped the net with her claws','She bit the fish'],a:1}]},
 {id:'kitekite',lv:1,pic:'story_kite',title:'The Kite That Would Not Fly',topic:'Funny',focus:'Magic E',
  text:`Jake made a kite from a white sheet and some tape. He named it Mike. "Fly, Mike!" said Jake, and he ran down the lane. Mike did not fly. Mike dragged on the ground like a tired snake. Jake tried again at the lake, where the wind was strong. This time the kite rose up, up, up, over the gate and over the pine trees. Then a duck landed on it. "Fine," said Jake. "You can ride Mike too." The duck seemed to smile.`,
  qs:[{q:'What did Jake name his kite?',o:['Jake','Mike','Duke'],a:1},{q:'Where did the kite finally fly?',o:['At the lake','In the lane','At school'],a:0},{q:'What landed on the kite?',o:['A bird of prey','A bee','A duck'],a:2}]},
 {id:'farmstorm',lv:2,pic:'story_farm',title:'Storm on the Farm',topic:'Animals',focus:'Bossy R',
  text:`The storm started after dark. Thunder roared over the barn and the horses stamped in the yard. Carla grabbed her torch and a warm scarf. The gate to the north field had burst open, and the birds were in a flurry. She herded the horses back one by one, her boots sinking in the dirt. Her little brother Kurt held the torch so she could see. By the time the storm turned to a soft purr of rain, every animal was safe. "We make a good team," said Carla. Kurt was too tired to argue.`,
  qs:[{q:'What had burst open?',o:['The barn door','The gate to the north field','The farmhouse window'],a:1},{q:'What did Kurt do?',o:['He held the torch','He hid in the barn','He drove the tractor'],a:0},{q:'How did the storm end?',o:['With hail','With a soft rain','With snow'],a:1}]},
 {id:'moonrover',lv:3,pic:'story_moon',title:'The Moon Rover Race',topic:'Space',focus:'suffixes',
  text:`The rovers were lined up and humming. Ava's team had been planning for months, testing the wheels and fixing every wobbling part. When the signal flashed, the rovers went racing across the grey dust. One rover started skidding into a crater. Another kept stopping and starting. Ava's rover was moving slowly but steadily, hopping over rocks without tipping. As the others ran out of power, it kept rolling. It crossed the line first, and the whole team was cheering and hugging. Slow and steady had won the race again.`,
  qs:[{q:'What had Ava\'s team been doing for months?',o:['Planning and testing','Sleeping','Painting the rover'],a:0},{q:'How did Ava\'s rover move?',o:['Very fast and wild','Slowly but steadily','Backwards'],a:1},{q:'Why did the other rovers stop?',o:['They ran out of power','They got lost','They broke the rules'],a:0}]},
 {id:'lostdog',lv:2,pic:'story_dog',title:'The Case of the Missing Dog',topic:'Mystery',focus:'short vowels',
  text:`Max the dog was missing. His bowl was full, his bed was flat and his lead was still on the hook. Tess grabbed her notebook. Clue one: a muddy paw print by the shed. Clue two: a sock missing from the washing line. Clue three: a soft snoring sound from under the deck. Tess got down on her hands and knees. There was Max, fast asleep, with the sock tucked under his chin like a pillow. Case closed. Tess wrote one last note: "Suspect is guilty of being cute."`,
  qs:[{q:'What was clue one?',o:['A muddy paw print','A broken bowl','A barking sound'],a:0},{q:'Where was Max?',o:['In the shed','Under the deck','At the park'],a:1},{q:'What was Max using as a pillow?',o:['His lead','A sock','A hat'],a:1}]},
 {id:'codeclub',lv:3,pic:'story_code',title:'Code Club',topic:'Tech',focus:'shun',
  text:`Every Friday, Code Club met in the library. This week's [[mission]] was to build a game in one [[session]]. Noah had an [[invention]] in mind: a robot that sorted rubbish. He wrote the first [[function]] and pressed run. The robot spun in a circle. Noah checked his [[instructions]] and found the problem, a minus sign in the wrong [[location]]. He fixed it, and the robot rolled straight to the recycling bin. The whole club burst into [[celebration]]. Ms Park gave him a high five and a new [[option]]: enter the state competition.`,
  qs:[{q:'When did Code Club meet?',o:['Every Monday','Every Friday','Every weekend'],a:1},{q:'What was wrong with Noah\'s code?',o:['A minus sign in the wrong place','The computer was off','He forgot to save'],a:0},{q:'What new option did Ms Park give him?',o:['A day off','Enter the state competition','A new laptop'],a:1}]}
);
STORIES.forEach(s=>{const m=STORY_META[s.id];if(m){s.topic=s.topic||m[0];s.focus=s.focus||m[1]}s.topic=s.topic||'Funny';s.focus=s.focus||'shun'});
let STF={topic:'All',skill:'All'};
function storiesV2(){
  const lv=levelOf(adapt().r);const list=STORIES.filter(s=>(STF.topic==='All'||s.topic===STF.topic)&&(STF.skill==='All'||s.focus===STF.skill));
  view.innerHTML=`<div class="enter">${heroBlock('Stories','Pick it. <span class="g">Read it. Own it.</span>','Choose a topic you like and the sound you want to practise. Tap highlighted words to chunk them and hear them, then answer three questions.')}
  <div class="filters"><div class="chiprow" role="group" aria-label="Topic">${TOPICS.map(t=>`<button class="chip ${STF.topic===t?'on':''}" data-t="${t}">${t}</button>`).join('')}</div>
    <div class="chiprow" role="group" aria-label="Sound to practise">${SKILLS.map(t=>`<button class="chip sm ${STF.skill===t?'on':''}" data-k="${t}">${t==='All'?'Any sound':t}</button>`).join('')}</div></div>
  <div class="tiles stories-grid">${list.map(s=>`<a class="tile story ${s.lv===lv?'rec':''}" href="#story-${s.id}"><div class="timg"><img src="img/${s.pic}.jpg" alt="" loading="lazy">${s.lv===lv?'<span class="tag">Recommended for you</span>':''}</div><div class="tbody"><span class="eyebrow">${s.topic} · ${s.focus} · Level ${s.lv}</span><h3>${s.title}</h3><p>${shunHL(s.text.replace(/\[\[|\]\]/g,'').slice(0,90))}…</p><span class="more">Read the story ›</span></div></a>`).join('')||'<p class="sub center" style="grid-column:1/-1">No stories with that mix yet. Try another, or ask the AI for one.</p>'}</div>
  <section class="section"><div class="card aistory"><div><span class="eyebrow">AI stories ${SAMPLE?'':soonPill}</span><h3>Make me a story.</h3><p class="sub">${SAMPLE?'Pick a topic and a sound above, and the AI writes a fresh story at your level, with three questions. A tutor can read it first.':'Soon the AI will write a fresh story on any topic, at your level, every time you ask. New hand-written stories are added every week too.'}</p></div><button class="btn pri lg" id="aiStory" ${SAMPLE?'':'disabled'}>${SAMPLE?'Write my story':'Coming soon'}</button></div><p class="msg center" id="aiMsg"></p></section></div>`;
  view.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{STF.topic=b.dataset.t;storiesV2()});
  view.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{STF.skill=b.dataset.k;storiesV2()});
  const ai=$('#aiStory');if(ai&&SAMPLE)ai.onclick=()=>aiStory()}
async function aiStory(){const m=$('#aiMsg'),b=$('#aiStory');b.disabled=true;m.textContent='Writing your story…';
  const topic=STF.topic==='All'?'anything fun':STF.topic,skill=STF.skill==='All'?'-tion and -ssion words':STF.skill,lv=levelOf(adapt().r);
  try{const r=await SAMPLE([{role:'user',content:`Write a short, original story for a 10 to 14 year old reader who is practising ${skill}. Topic: ${topic}. Reading level ${lv} of 3. 110 to 150 words, Australian spelling, kind and age-appropriate, no real people, no brands. Use lots of words that practise ${skill}. Reply with ONLY JSON: {"title":"...","text":"...","qs":[{"q":"...","o":["...","...","..."],"a":0},{...},{...}]} with exactly three questions about what happens in the story, each with three options and the index of the right one.`}]);
    const raw=String(r&&r.content||r||'');const j=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1));const clean=x=>String(x).replace(/[<>\[\]]/g,'').slice(0,1200);
    if(!j.title||!j.text||!Array.isArray(j.qs)||j.qs.length<3)throw new Error('bad');
    const id='ai'+Date.now().toString(36);STORIES.push({id,lv,pic:'creation',title:clean(j.title),text:clean(j.text),topic:STF.topic==='All'?'Funny':STF.topic,focus:STF.skill==='All'?'shun':STF.skill,ai:true,
      qs:j.qs.slice(0,3).map(q=>({q:clean(q.q),o:(q.o||[]).slice(0,3).map(clean),a:Math.max(0,Math.min(2,+q.a||0))}))});location.hash='story-'+id}
  catch(e){m.textContent='The AI couldn\'t write one just now. Try again in a moment.';b.disabled=false}}

// ---------- MATHS: DICE TIMES ----------
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const dieHTML=n=>`<div class="die" data-n="${n}">${Array.from({length:9},(_,i)=>`<i class="${PIPS[n].includes(i)?'on':''}"></i>`).join('')}</div>`;
function mathsPage(){
  const best=store.get('best_dice',0);
  view.innerHTML=`<div class="enter">${heroBlock('Maths','Roll it. <span class="g">Chunk it. Flip it.</span>','Times tables the Transcend way. Roll two dice and multiply. Stuck? <b>Chunk it</b>: break a number into easy pieces. Or <b>flip it</b>: 6 × 4 is the same as 4 × 6.')}
  <div class="card dicegame" id="dg">
    <div class="dg-top"><span class="pillstat">Points <b id="dgP">0</b></span><span class="pillstat">Streak <b id="dgS">0</b></span><span class="pillstat">Time <b id="dgT">60</b></span><span class="pillstat">Best <b>${best}</b></span><span class="pillstat">Mode <select id="dgM" aria-label="Dice mode"><option value="6">Dice 1 to 6</option><option value="10">Up to 10</option><option value="12">Up to 12</option></select></span></div>
    <div class="dg-stage"><div class="dicepair" id="dice">${dieHTML(3)}<span class="times">×</span>${dieHTML(4)}</div><div class="dg-q" id="dgQ">Press <b>Roll</b> to start.</div></div>
    <div class="dg-hint" id="dgH" hidden></div>
    <form class="dg-ans" id="dgF"><input id="dgA" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="?" aria-label="Your answer" disabled><button class="btn pri lg" id="dgGo" type="button">Roll</button></form>
    <div class="row center"><button class="btn" id="dgChunk" disabled>Chunk it</button><button class="btn" id="dgFlip" disabled>Flip it</button></div>
    <p class="msg center" id="dgMsg"></p></div>
  <section class="section"><div class="sechead"><h2>More maths ${soonPill}</h2><p>Maths is coming to Chunk It step by step.</p></div>
    <div class="soongrid">${[['Number Bonds','Make 10, make 100, fast.'],['Fraction Pizza','Slice it right.'],['Money Market','Add it up and give change.'],['Clock Shop','Read the time, set the time.'],['Word Problems','Read it, chunk it, solve it.'],['Times Table Tracker','See which facts you know cold.']].map(([n,d])=>`<div class="soon-card"><span class="soon-pill">Soon</span><h3>${n}</h3><p>${d}</p></div>`).join('')}</div></section></div>`;
  const st={on:false,a:3,b:4,pts:0,streak:0,left:60,iv:null,hinted:false,max:6};
  const roll=()=>{const mx=st.max,r=()=>1+Math.floor(Math.random()*mx);st.a=r();st.b=r();st.hinted=false;$('#dgH').hidden=true;
    const d=$('#dice');d.classList.remove('rolling');void d.offsetWidth;d.classList.add('rolling');tone(500,.05,'sine',.05);
    setTimeout(()=>{d.innerHTML=(st.max<=6?dieHTML(st.a):`<div class="die num">${st.a}</div>`)+'<span class="times">×</span>'+(st.max<=6?dieHTML(st.b):`<div class="die num">${st.b}</div>`);$('#dgQ').innerHTML=`<b>${st.a} × ${st.b}</b> = ?`;$('#dgA').value='';$('#dgA').focus()},380)};
  const hud=()=>{$('#dgP').textContent=st.pts;$('#dgS').textContent=st.streak;$('#dgT').textContent=Math.ceil(st.left)};
  const start=()=>{st.on=true;st.pts=0;st.streak=0;st.left=60;st.max=+$('#dgM').value;$('#dgM').disabled=true;$('#dgA').disabled=false;$('#dgChunk').disabled=false;$('#dgFlip').disabled=false;$('#dgGo').textContent='Check';$('#dgMsg').textContent='';hud();roll();
    st.iv=setInterval(()=>{if(!$('#dg')){clearInterval(st.iv);return}st.left-=.25;hud();if(st.left<=0)end()},250)};
  const end=()=>{clearInterval(st.iv);st.on=false;const b=store.get('best_dice',0);if(st.pts>b)store.set('best_dice',st.pts);$('#dgA').disabled=true;$('#dgChunk').disabled=true;$('#dgFlip').disabled=true;$('#dgM').disabled=false;$('#dgGo').textContent='Roll again';
    $('#dgQ').innerHTML=`<b>${st.pts} point${st.pts===1?'':'s'}.</b> ${st.pts>b?'New best!':'Best: '+Math.max(b,st.pts)}`;$('#dgMsg').textContent='Game time is one minute at a go.'};
  const check=()=>{const v=parseInt($('#dgA').value,10);if(isNaN(v))return;const ok=v===st.a*st.b;
    if(ok){st.streak++;st.pts+=st.hinted?1:2;sfx.good();$('#dgMsg').className='msg center good';$('#dgMsg').textContent=st.hinted?'Right. 1 point (you used a hint).':'Right! 2 points.';burst($('#dgP'));roll()}
    else{st.streak=0;sfx.bad();$('#dgMsg').className='msg center bad';$('#dgMsg').textContent=`Not quite. Try chunking it.`;showChunk()}hud()};
  const showChunk=()=>{st.hinted=true;const a=st.a,b=st.b;const big=Math.max(a,b),sm=Math.min(a,b);let t;
    if(big>5){t=`Chunk it: ${big} = 5 + ${big-5}. So ${sm} × 5 = ${sm*5}, and ${sm} × ${big-5} = ${sm*(big-5)}. Add them up.`}
    else if(big>2){t=`Chunk it: ${big} = 2 + ${big-2}. So ${sm} × 2 = ${sm*2}, and ${sm} × ${big-2} = ${sm*(big-2)}. Add them up.`}
    else t=`Chunk it: ${big} lots of ${sm}. Count up: ${Array.from({length:big},(_,i)=>sm*(i+1)).join(', ')}.`;
    $('#dgH').hidden=false;$('#dgH').textContent=t};
  const showFlip=()=>{st.hinted=true;$('#dgH').hidden=false;$('#dgH').textContent=`Flip it: ${st.a} × ${st.b} is the same as ${st.b} × ${st.a}. Use whichever one you know better.`};
  $('#dgGo').onclick=()=>{ac();if(!st.on)start();else check()};
  $('#dgF').onsubmit=e=>{e.preventDefault();if(st.on)check()};
  $('#dgChunk').onclick=showChunk;$('#dgFlip').onclick=showFlip;
  ACTIVE_GAME={stop:()=>clearInterval(st.iv)}}

// ---------- KIDS NEWS (coming soon) ----------
const NEWS_TOPICS=['Sport','Animals','Space','Science','Tech','Gaming','Environment','Music','Australia','The world'];
function newsPage(){const pick=new Set((()=>{try{return JSON.parse(localStorage.getItem('chunkit_news')||'[]')}catch(e){return[]}})());
  view.innerHTML=`<div class="enter">${heroBlock('Kids News '+soonPill,'The news you care about. <span class="g">At your level.</span>','Real stories from trusted news for kids, rewritten at your reading level, with the tricky words ready to chunk. Pick what you\'re into now and we\'ll have it ready when News opens.')}
  <div class="newsimg"><img src="img/news_cover.jpg" alt="" onerror="this.parentElement.remove()"></div>
  <section class="section"><div class="card"><span class="eyebrow">Step 1</span><h3>What are you into?</h3><div class="chiprow wrap" id="nwT">${NEWS_TOPICS.map(t=>`<button class="chip ${pick.has(t)?'on':''}" data-t="${t}" aria-pressed="${pick.has(t)}">${t}</button>`).join('')}</div><p class="msg" id="nwMsg">${pick.size?`Saved: ${[...pick].join(', ')}.`:''}</p></div></section>
  <section class="section"><div class="steps3">
    <div class="card step"><span class="num">✓</span><h3>Real news only.</h3><p>Every story comes from a trusted source and links back to it. No made-up news, ever.</p></div>
    <div class="card step"><span class="num">✓</span><h3>At your level.</h3><p>The same story, written for where you are now, so you can read it on your own.</p></div>
    <div class="card step"><span class="num">✓</span><h3>Checked for kids.</h3><p>Stories are picked to be suitable for students, and tutors can see what's on.</p></div></div></section></div>`;
  view.querySelectorAll('#nwT .chip').forEach(b=>b.onclick=()=>{const t=b.dataset.t;pick.has(t)?pick.delete(t):pick.add(t);b.classList.toggle('on');b.setAttribute('aria-pressed',pick.has(t));try{localStorage.setItem('chunkit_news',JSON.stringify([...pick]))}catch(e){}$('#nwMsg').textContent=pick.size?`Saved: ${[...pick].join(', ')}.`:''})}

// ---------- PLANS (coming soon) ----------
function plansPage(){const mail=t=>`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Chunk It waitlist: '+t)}&body=${encodeURIComponent('Hi Transcend Learning team,\n\nPlease add me to the waitlist for the '+t+' plan.\n\nName:\nNumber of students:\n')}`;
  view.innerHTML=`<div class="enter">${heroBlock('Plans '+soonPill,'Free while it\'s <span class="g">in beta.</span>','Everything in Chunk It is free during the beta. Paid plans with more stories, games and AI help are coming. Join a waitlist and we\'ll let you know first. No card needed.')}
  <div class="plans">
    <div class="card plan now"><span class="eyebrow">Now</span><h3>Beta</h3><div class="price">Free</div><ul><li>Missions, units and stories</li><li>8 games and Dice Times</li><li>Progress and tutor report</li><li>Accounts on this device</li></ul><a class="btn pri lg" href="#login">Get started</a></div>
    <div class="card plan"><span class="eyebrow">${soonPill}</span><h3>Family</h3><div class="price">Soon</div><ul><li>Up to 4 students</li><li>Progress synced across devices</li><li>AI stories and read-aloud coach</li><li>Weekly progress email for parents</li></ul><a class="btn lg" href="${mail('Family')}">Join the waitlist</a></div>
    <div class="card plan"><span class="eyebrow">${soonPill}</span><h3>Tutor</h3><div class="price">Soon</div><ul><li>Your own class of students</li><li>Set work between sessions</li><li>Session reports and guess tracking</li><li>Built with Transcend Learning</li></ul><a class="btn lg" href="${mail('Tutor')}">Join the waitlist</a></div>
    <div class="card plan"><span class="eyebrow">${soonPill}</span><h3>School</h3><div class="price">Soon</div><ul><li>Whole-class accounts</li><li>Victorian Curriculum focus</li><li>Teacher dashboard</li><li>Privacy review pack for schools</li></ul><a class="btn lg" href="${mail('School')}">Join the waitlist</a></div></div>
  <p class="sub center" style="margin-top:18px">Prices aren't set yet. Nothing will ever be charged without a parent or school agreeing first. See the <a href="#terms">Terms</a>.</p></div>`}

// ---------- ABOUT ----------
function aboutPage(){
  view.innerHTML=`<div class="enter">${heroBlock('About','Two teams. <span class="g">One way to read.</span>','Chunk It is made by Transcend Learning and Raff HQ: a tutoring team that knows how kids learn to read, and a student who knows what makes an app worth opening.')}
  <section class="section split"><div class="splitimg"><img src="img/kids_reading.jpg" alt="Illustration of students reading with a tutor" onerror="this.parentElement.remove()"><span class="imgnote">Illustration</span></div>
    <div><span class="eyebrow">How it started</span><h2>It started with one word.</h2><p>Raff kept guessing long words in his tutoring sessions. His tutor, Lisa, had a simple fix: <b>don't guess, chunk it, flip it.</b> Cut the word into pieces, find the vowel, try it short and long, then read it.</p><p>It worked. So Raff built an app around it, so he and other students could practise between sessions, with games that make you read before you play.</p></div></section>
  <div class="about2">
    <div class="card"><span class="eyebrow">The teaching</span><h3 class="tlh">Transcend Learning</h3><p>A tutoring service in Torquay, Victoria. One-to-one and small-group tutoring and homeschooling support from Prep to Year 10, face to face and online, following the Victorian Curriculum.</p><p>Every method in Chunk It comes from Lisa's sessions, and nothing teaches a rule she doesn't use.</p><a class="btn" href="https://www.transcendlearning.com.au/" target="_blank" rel="noopener">Visit Transcend Learning</a></div>
    <div class="card"><span class="eyebrow">The build</span><h3>Raff HQ</h3><p>Raff HQ is the student-run studio behind the app. It designs the screens, builds the games and tests every change, with the student's eye for what's boring and what's fun.</p><p>The aim is simple: as calm and clear as the best apps, and much more fun than a worksheet.</p></div>
  </div>
  <section class="section"><div class="sechead"><h2>What we believe.</h2></div><div class="steps3">
    <div class="card step"><span class="num">1</span><h3>Reading first.</h3><p>Games are the reward, never the shortcut. You read to play.</p></div>
    <div class="card step"><span class="num">2</span><h3>Mistakes are exploring.</h3><p>A wrong chunk costs nothing. Only guessing gets caught.</p></div>
    <div class="card step"><span class="num">3</span><h3>Safe and simple.</h3><p>No ads, no tracking, no chat with strangers. Parents and tutors stay in charge.</p></div></div></section>
  <section class="section"><div class="card contact"><div><span class="eyebrow">Get in touch</span><h3>Questions, ideas or a school trial?</h3><p class="sub">Email the Transcend Learning team at <b>${SUPPORT_EMAIL}</b>.</p></div><a class="btn pri lg" href="mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Chunk It')}">Email us</a></div></section></div>`}

// ---------- LEGAL CENTRE ----------
const POLICY_UPD='2 December 2026';
const POLICIES={
 cookies:['Cookie and Storage Policy',`
  <h2>The short version</h2><p>Chunk It does <b>not</b> use advertising cookies, tracking cookies or analytics. It uses your browser's local storage to remember things on your device, like your progress, your settings and whether you've seen this notice.</p>
  <h2>What we store on your device</h2><ul><li><b>Accounts and progress</b>: the first name or nickname, year level, optional PIN and reading progress for each account made on this device.</li><li><b>Settings</b>: sound on or off, and your cookie notice choice.</li><li><b>Interests</b>: topics picked on the Kids News page.</li><li><b>Bug reports</b>: a copy of the last few reports you wrote, kept on your device.</li></ul>
  <h2>What third parties see</h2><p>Fonts are loaded from Google Fonts, which receives your IP address and browser details when the page loads, as any website does. The site is hosted on GitHub Pages, which keeps standard server logs. If you use the microphone, your browser's built-in speech service turns your voice into text, and that service is run by your browser's maker (for example Google or Apple), not by us.</p>
  <h2>Clearing it</h2><p>You can delete everything at any time: use <b>Reset</b> on the Progress page, log out from the account menu, or clear this site's data in your browser settings.</p>`],
 security:['Security',`
  <h2>How Chunk It is built to stay safe</h2><ul><li><b>No server-side accounts.</b> In the beta there's no database of students to break into. Accounts live in the browser on your own device.</li><li><b>No passwords or payment details.</b> We never ask for them. A 4-digit PIN only stops someone else on the same device switching to your account. It is not a password and should not be relied on for security.</li><li><b>Encrypted connection.</b> The site is only served over HTTPS.</li><li><b>Locked-down page.</b> A Content Security Policy only lets the page load code from Chunk It itself, which blocks injected scripts from other sites.</li><li><b>No ads, no third-party trackers</b>, so no hidden code from ad networks.</li><li><b>Kid-safe text.</b> Names typed into the app are treated as plain text, never as code.</li></ul>
  <h2>Found a problem?</h2><p>If you think you've found a security problem, please tell us privately at <b>${SUPPORT_EMAIL}</b> with the subject "Security". Don't test it on other people's accounts or devices. We'll reply, fix it, and thank you.</p>
  <h2>What you can do</h2><p>Use your own device or your own browser profile. Log out on shared computers. Keep your browser up to date.</p>`],
 acceptable:['Acceptable Use',`
  <p>To keep Chunk It safe and fair for everyone, you agree not to:</p><ul><li>try to break, overload, scrape, copy or reverse-engineer the site, or get around its security;</li><li>use the app to bully, harass or upset anyone, including through bug reports or AI questions;</li><li>type in other people's personal information;</li><li>try to make the AI helper say harmful, rude or unsafe things;</li><li>copy, sell or republish our stories, images, games or method materials without written permission;</li><li>pretend to be Transcend Learning, Raff HQ or another person.</li></ul>
  <p>We may block access or remove content if these rules are broken. Tutors and parents should supervise students in line with their own school or family rules.</p>`],
 children:['Children and Safety',`
  <h2>Made for students</h2><p>Chunk It is designed for school-aged students, most of them under 18. We take that seriously.</p><ul><li>A <b>parent, guardian or tutor</b> must agree before a student account is made.</li><li>We only ask for a <b>first name or nickname</b> and a <b>year level</b>. No surname, email, photo, school or address.</li><li>There is <b>no chat with other users</b> and no public profiles.</li><li>There are <b>no ads</b> and nothing to buy during the beta.</li><li>The <b>AI helper</b> only answers questions about reading and using the app, and is told to refuse anything else.</li><li>Stories and future news are written or checked to suit students.</li></ul>
  <h2>For parents</h2><p>You can see everything your child does on the Progress page, and delete it with Reset. If anything in the app worries you, email <b>${SUPPORT_EMAIL}</b> and we'll look at it straight away.</p>
  <h2>If a child is at risk</h2><p>Chunk It is not an emergency or counselling service. If a child is in danger, call 000. Kids Helpline is free and open 24/7 on 1800 55 1800.</p>`],
 ai:['How We Use AI',`
  <h2>Where AI is used</h2><ul><li><b>Ask Chunky</b>, the help chat, can use an AI model to answer questions about the app and reading skills. On the public beta it answers from a built-in guide instead.</li><li><b>AI stories</b>, when switched on, write a fresh practice story on a topic and sound you pick.</li><li><b>Speech to text</b> for reading aloud uses your browser's own speech service.</li><li>Some images in the app and on this site are AI-generated illustrations. They are not photos of real students.</li></ul>
  <h2>Our rules for AI</h2><ul><li>AI never decides a student's level, marks or progress on its own. Those come from what the student actually reads.</li><li>AI answers are kept short, kind and about reading.</li><li>We don't use students' answers to train AI models.</li><li>Don't type personal information into the chat.</li><li>AI can make mistakes. If an answer looks wrong, ask a tutor and tell us with <b>Report a bug</b>.</li></ul>`],
 accessibility:['Accessibility',`
  <p>We want every student to be able to use Chunk It, including students with dyslexia, low vision or motor difficulties.</p><ul><li>Large, clear text and high-contrast colour codes, with meaning never shown by colour alone.</li><li>Words can be read aloud and stretched chunk by chunk.</li><li>Games can be played with the keyboard, touch or the mouse.</li><li>Every game runs for one minute at a go, with no flashing effects.</li></ul>
  <p>We're working towards the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. Something hard to use? Email <b>${SUPPORT_EMAIL}</b> and we'll fix it.</p>`]
};
const LEGAL_INDEX=[['terms','Terms of Use','The rules for using Chunk It.'],['privacy','Privacy Policy','What we collect, and what we never do.'],['cookies','Cookie and Storage Policy','No tracking cookies. What lives on your device.'],['children','Children and Safety','How students are protected.'],['ai','How We Use AI','Where AI is used, and our rules for it.'],['security','Security','How the site is protected, and how to report a problem.'],['acceptable','Acceptable Use','What you can and can\'t do.'],['accessibility','Accessibility','Making Chunk It work for every student.']];
function legalCentre(){view.innerHTML=`<div class="enter">${heroBlock('Legal centre','Clear rules. <span class="g">Kept simple.</span>','Everything about privacy, safety, AI and security, written so parents and students can actually read it.')}
  <div class="legalgrid">${LEGAL_INDEX.map(([k,t,d])=>`<a class="card lg-card" href="#${k}"><h3>${t}</h3><p class="sub">${d}</p><span class="more">Read ›</span></a>`).join('')}</div>
  <p class="sub center draftnote">These policies are a beta draft written in plain English. They are being reviewed by a lawyer before the full launch, and may change. Last updated ${POLICY_UPD}.</p></div>`}
function policyPage(k){document.body.classList.remove('dark');const [t,body]=POLICIES[k];
  view.innerHTML=`<div class="enter legal"><div class="gamehead"><a class="back" href="#legal">‹ Legal centre</a></div><article class="card legaltext"><h1>${t}</h1><p class="sub">Beta version · last updated ${POLICY_UPD}</p>${body}<h2>Contact</h2><p>Transcend Learning and Raff HQ · <b>${SUPPORT_EMAIL}</b></p><p class="sub draftnote">Draft for the beta, pending legal review.</p></article></div>`}

// ---------- ROUTES ----------
var PUBLIC_ROUTES={home:homeV2,about:aboutPage,plans:plansPage,news:newsPage,legal:legalCentre};
Object.keys(POLICIES).forEach(k=>PUBLIC_ROUTES[k]=()=>policyPage(k));
var EXTRA_ROUTES={home:homeV2,reading:readingPage,arcade:gamesPage,stories:storiesV2,maths:mathsPage};
Object.assign(TITLES,{home:'Chunk It · Transcend Learning × Raff HQ',reading:'Reading · Chunk It',arcade:'Games · Chunk It',maths:'Maths · Chunk It',news:'Kids News · Chunk It',plans:'Plans · Chunk It',about:'About · Chunk It',legal:'Legal centre · Chunk It',cookies:'Cookies · Chunk It',security:'Security · Chunk It',acceptable:'Acceptable Use · Chunk It',children:'Children and Safety · Chunk It',ai:'How We Use AI · Chunk It',accessibility:'Accessibility · Chunk It'});

// ---------- ASK CHUNKY: floating chat, suggested questions, more answers ----------
FAQ.unshift(
 [/who (made|built|created)|about|transcend|raff hq|lisa/i,'Chunk It is made by Transcend Learning, a tutoring service in Torquay, and Raff HQ, the student studio that builds the app. Read the full story on the About page.'],
 [/math|times|tables|dice|multipl/i,'Try Dice Times in Maths. Roll two dice and multiply. Stuck? Chunk it (6 × 7 is 6 × 5 plus 6 × 2) or flip it (7 × 6 is the same as 6 × 7).'],
 [/news/i,'Kids News is coming soon. Pick the topics you like on the News page and they\'ll be ready when it opens.'],
 [/price|cost|pay|subscri|plan|free/i,'Chunk It is free during the beta. Family, Tutor and School plans are coming. You can join a waitlist on the Plans page, and nothing is ever charged without a parent or school agreeing first.'],
 [/safe|hack|secur|stranger/i,'There are no ads, no chat with strangers and no passwords or payment details. Progress stays on your device. See Security and Children and Safety in the Legal centre.'],
 [/story|stories|read/i,'Open Stories, pick a topic and a sound to practise, then tap the highlighted words to chunk and hear them. Answer three questions at the end.'],
 [/train|guess train/i,'In Guess Train, steer onto the track that chunks the word right. At Flip junctions go left for short, right for long. Hopping tracks late counts as a guess, and the red train catches up.']);
const CHIPS=['How do I chunk a word?','How does Guess Train work?','Is it safe for kids?','Who made Chunk It?','Is it free?'];
(function(){const _open=openHelp;openHelp=function(t){_open(t);const p=$('#helpPanel');if(!p)return;p.classList.add('v2');
  const log=$('#hplog');if(log&&!p.querySelector('.hpchips')){const c=document.createElement('div');c.className='hpchips';c.innerHTML=CHIPS.map(q=>`<button type="button">${q}</button>`).join('');log.after(c);
    c.querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#hpq').value=b.textContent;$('#hpform').requestSubmit()})}
  const sub=p.querySelector('.hphead .sub');if(sub)sub.textContent=SAMPLE?'AI helper · answers about reading and the app':'Helper · answers from the Chunk It guide'};
  const fab=document.createElement('button');fab.className='chatfab';fab.id='chatFab';fab.setAttribute('aria-label','Ask Chunky, the helper');fab.innerHTML='<span class="dot"></span>Ask Chunky';fab.onclick=()=>openHelp('ask');document.body.appendChild(fab)})();

// ---------- HEADER AND FOOTER ----------
(function(){const sm=document.querySelector('.logo small');if(sm)sm.innerHTML=BRAND_LOCK;
  const f=document.querySelector('.foot .in');if(f){const mute=$('#muteBtn');f.innerHTML=`<div class="foot2"><div class="fbrand"><span class="mark"><img src="img/brand_mark.png" alt=""></span><div><b>Chunk It</b><span>${BRAND_LOCK}</span></div></div>
    <nav class="fcols" aria-label="Footer"><div><b>Learn</b><a href="#reading">Reading</a><a href="#stories">Stories</a><a href="#arcade">Games</a><a href="#maths">Maths</a><a href="#news">Kids News</a></div>
    <div><b>Company</b><a href="#about">About</a><a href="#plans">Plans</a><a href="https://www.transcendlearning.com.au/" target="_blank" rel="noopener">Transcend Learning</a><a href="mailto:${SUPPORT_EMAIL}">Contact</a></div>
    <div><b>Legal</b><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#cookies">Cookies</a><a href="#security">Security</a><a href="#legal">Legal centre</a></div></nav></div>
    <div class="foot3"><span>Don't guess. Chunk it. Flip it. · Beta · © 2026 Transcend Learning and Raff HQ</span><span class="fx"><a href="https://burchellrafferty.github.io/chunk-it-beta/ChunkIt-Mac.zip" target="_blank" rel="noopener">Mac app</a><span id="muteSlot"></span></span></div>`;
    if(mute){mute.style.cssText='padding:0;font-size:.82rem';$('#muteSlot').appendChild(mute)}}})();

// ---------- STYLES ----------
(function(){const css=`
.logo small .x{opacity:.5;margin:0 2px}
.links a{white-space:nowrap}
@media(max-width:1180px){.navstat{display:none!important}}
.pg-hero .kicker .soon-pill{margin-left:8px;vertical-align:2px}
.soon-pill{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.03em;text-transform:none;padding:3px 9px;border-radius:999px;background:#ffd60a;color:#161616}
.home-hero .kicker{font-size:15px}
.hero2{margin-top:8px}.hero2 img{aspect-ratio:3/1.25;object-fit:cover;width:100%}
.steps3{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}
.step{padding:24px}.step .num{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#161616;color:#fff;font-weight:700;margin-bottom:10px}
.step .demo{margin-top:14px;font:700 26px/1.2 -apple-system,BlinkMacSystemFont,Inter,sans-serif;letter-spacing:-.01em}.step .demo b{color:#ff3b30;font-weight:400}.step .vv{color:#bf5af2}
.vidwrap{border-radius:28px;overflow:hidden;background:#000;box-shadow:var(--shadow2);aspect-ratio:16/9}.vidwrap video{width:100%;height:100%;display:block;object-fit:cover}
.explore{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
.xcard{display:block;border-radius:24px;overflow:hidden;background:#fff;color:#161616;text-decoration:none;box-shadow:var(--shadow1,0 1px 3px rgba(0,0,0,.08));transition:transform .3s var(--spring,ease)}
.xcard:hover{transform:translateY(-3px)}.ximg{aspect-ratio:16/9;overflow:hidden;background:#eee}.ximg img{width:100%;height:100%;object-fit:cover}.xbody{padding:16px 18px 20px}.xbody h3{margin:4px 0;color:#161616}.xbody .eyebrow{color:#86868b}.xbody p{margin:0;color:#6e6e73}
.split{display:grid;grid-template-columns:1.1fr 1fr;gap:34px;align-items:center}.splitimg{position:relative;border-radius:26px;overflow:hidden}.splitimg img{width:100%;display:block}
.imgnote{position:absolute;right:12px;bottom:10px;font-size:11px;color:#fff;background:rgba(0,0,0,.45);padding:2px 8px;border-radius:999px}
@media(max-width:760px){.split{grid-template-columns:1fr}}
.trust{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}.trust>div{background:var(--card,#fff);border-radius:18px;padding:16px 18px}.trust b{display:block}.trust span{color:#6e6e73;font-size:14px}
.hubgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:22px}.hub{display:block;color:inherit;text-decoration:none;padding:24px}.hub h3{margin:6px 0}.hub.soon{opacity:.75}
.soongrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
.soon-card{border:1.5px dashed rgba(128,128,128,.35);border-radius:20px;padding:16px 18px}.soon-card h3{margin:8px 0 4px;font-size:18px}.soon-card p{margin:0;font-size:14px;color:#8e8e93}
.filters{display:grid;gap:10px;margin:6px 0 22px}.chiprow{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px}.chiprow.wrap{flex-wrap:wrap}
.chip{border:0;border-radius:999px;padding:9px 16px;font:600 15px Inter,-apple-system,sans-serif;background:rgba(120,120,128,.14);color:inherit;cursor:pointer;white-space:nowrap}.chip.sm{font-size:13px;padding:7px 13px}.chip.on{background:#161616;color:#fff}
body.dark .chip.on{background:#f5f5f7;color:#161616}
.aistory{display:flex;gap:20px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:24px}
.dicegame{padding:24px;display:grid;gap:18px;justify-items:center;text-align:center}
.dg-top{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.pillstat{background:rgba(120,120,128,.12);border-radius:999px;padding:7px 14px;font-size:14px}.pillstat select{border:0;background:transparent;font:inherit;font-weight:700}
.dicepair{display:flex;align-items:center;gap:22px;perspective:600px}.dicepair .times{font-size:40px;font-weight:300;color:#8e8e93}
.die{width:96px;height:96px;border-radius:22px;background:linear-gradient(145deg,#fff,#ececf0);box-shadow:0 10px 24px rgba(0,0,0,.14),inset 0 -4px 0 rgba(0,0,0,.06);display:grid;grid-template-columns:repeat(3,1fr);padding:14px;gap:4px}
.die i{border-radius:50%;align-self:center;justify-self:center;width:16px;height:16px}.die i.on{background:#161616}.die.num{display:grid;place-items:center;font:700 44px -apple-system,Inter,sans-serif;padding:0}
.dicepair.rolling .die{animation:dieroll .4s ease}@keyframes dieroll{0%{transform:rotateX(0) rotateZ(0) translateY(0)}50%{transform:rotateX(200deg) rotateZ(40deg) translateY(-26px)}100%{transform:rotateX(360deg) rotateZ(0) translateY(0)}}
.dg-q{font-size:28px;margin-top:14px}.dg-hint{background:rgba(10,132,255,.08);border-radius:16px;padding:12px 16px;max-width:520px}
.dg-ans{display:flex;gap:10px}.dg-ans input{width:120px;text-align:center;font:700 30px -apple-system,Inter,sans-serif;border-radius:16px;border:1.5px solid rgba(0,0,0,.12);padding:8px}
.newsimg{border-radius:26px;overflow:hidden;max-height:340px;margin-top:8px}.newsimg img{width:100%;object-fit:cover}
.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.plan{padding:24px;display:flex;flex-direction:column;gap:6px}.plan .price{font:700 34px -apple-system,Inter,sans-serif;letter-spacing:-.02em}.plan ul{padding-left:18px;margin:6px 0 14px;flex:1}.plan li{margin:4px 0}.plan.now{outline:2px solid #161616}
.about2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:24px}.about2 .card{padding:26px}.tlh{font-family:Acme,sans-serif;font-weight:400;font-size:28px}
.contact{display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap;padding:26px}
.legalgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.lg-card{display:block;color:inherit;text-decoration:none;padding:22px}.lg-card h3{margin:0 0 4px}
.legaltext{padding:30px;max-width:760px;margin:30px auto 0}.legaltext h1{font-size:34px;margin:0 0 4px}.legaltext h2{font-size:20px;margin:26px 0 6px}.legaltext li{margin:6px 0}.draftnote{margin-top:20px;font-size:13px}
.chatfab{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:12px 18px;background:#161616;color:#fff;font:600 15px Inter,-apple-system,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.22);cursor:pointer}
.chatfab .dot{width:9px;height:9px;border-radius:50%;background:#30d158;box-shadow:0 0 0 3px rgba(48,209,88,.25)}
body.dark .chatfab{background:#f5f5f7;color:#161616}
.arena~.chatfab,.gclock~.chatfab{}
.helppanel.v2 .hpchips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 2px 4px}.hpchips button{border:0;border-radius:999px;padding:6px 11px;font:500 13px Inter,-apple-system,sans-serif;background:rgba(120,120,128,.14);color:inherit;cursor:pointer}
.foot2{display:flex;justify-content:space-between;gap:30px;flex-wrap:wrap;width:100%;padding:10px 0 18px}.fbrand{display:flex;gap:12px;align-items:center}.fbrand b{display:block}.fbrand span{font-size:14px}
.fcols{display:flex;gap:44px;flex-wrap:wrap}.fcols div{display:grid;gap:7px;align-content:start}.fcols b{font-size:13px}.fcols a{color:inherit;opacity:.72;text-decoration:none;font-size:14px}.fcols a:hover{opacity:1}
.foot3{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;width:100%;border-top:1px solid rgba(128,128,128,.2);padding-top:14px;font-size:13px;opacity:.8}.foot3 .fx{display:flex;gap:16px;align-items:center}.foot3 a{color:inherit}
.foot .in{flex-direction:column;align-items:stretch}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();
