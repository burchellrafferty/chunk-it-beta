// COACH: guess detection (Guess-o-meter + slow-down mode), step-by-step hints, today's plan, badges, day streak.
const COACH={t0:0,slow:false,
  ask(W){this.t0=Date.now();if(W&&typeof setCurWord==="function")setCurWord(W);if(this.slow){GUARD.until=Date.now()+2200;thinkPill(2.2)}},
  since(){return this.t0?Date.now()-this.t0:99999},
  st(){const s=store.get('coach',null)||{};return Object.assign({gm:0,log:[],guessFree:0,bestGF:0,badges:[],days:[],stats:{}},s)},
  save(s){store.set('coach',s)}};
const expectedMs=W=>650+(W?W.w.length*95:500);

// every answer in the app lands here (called from adaptRecord)
function coachLog(W,ok,skill,meta={}){const s=COACH.st();const ms=meta.ms!=null?meta.ms:COACH.since();const fast=ms<expectedMs(W)*.5;
  s.log.push({w:W&&W.w,ok,skill,ms,ch:meta.choice||null,t:Date.now()});s.log=s.log.slice(-40);
  let d=0,why='';
  if(!ok&&fast){d+=22;why='fast'}else if(ok&&fast)d+=3;else if(ok)d-=12;else d+=6;
  if(meta.firstLetter){d+=24;why='first'}
  if(meta.otherWord){d+=18;why=why||'other'}
  if(meta.random){d+=38;why='random'}
  if(meta.lanes){d+=26;why='lanes'}
  const ch=s.log.filter(x=>x.ch&&x.skill===skill).slice(-5);
  if(ch.length>=5&&ch.every(x=>x.ch===ch[0].ch)&&ch.filter(x=>!x.ok).length>=2){d+=25;why='pattern';s.log.forEach(x=>{if(x.ch)x.ch=null})
    setTimeout(()=>toast(`<b>GuardBot: pattern detected.</b> You picked "${ch[0].ch}" five times in a row. That's not reading. Say it both ways, then choose.`),400)}
  s.gm=Math.max(0,Math.min(100,s.gm+d));
  if(ok&&!fast){s.guessFree++;s.bestGF=Math.max(s.bestGF,s.guessFree)}else if(why)s.guessFree=0;
  const day=new Date().toISOString().slice(0,10);if(!s.days.includes(day)){s.days.push(day);s.days=s.days.slice(-90)}
  if(ok)s.stats[skill]=(s.stats[skill]||0)+1;
  COACH.save(s);gmPaint(s.gm);checkBadges();
  if(s.gm>=70&&!COACH.slow){COACH.slow=true;setTimeout(()=>{BOT_STAMP('SLOW DOWN');toast('<b>Slow-down mode on.</b> GuardBot thinks you are guessing. Answers lock for 2 seconds so you read first.')},300)}
  else if(s.gm<35&&COACH.slow){COACH.slow=false;toast('<b>Slow-down mode off.</b> Careful reading. Nice.')}
  return why}
function coachFlag(kind){const s=COACH.st();s.gm=Math.min(100,s.gm+(kind==='random'?38:20));s.guessFree=0;COACH.save(s);gmPaint(s.gm);if(s.gm>=70&&!COACH.slow){COACH.slow=true;toast('<b>Slow-down mode on.</b> Answers lock for 2 seconds so you read first.')}}
function gmPaint(v){document.querySelectorAll('.gm').forEach(el=>{el.style.setProperty('--v',v);el.dataset.hot=v>=70?'2':v>=40?'1':'0';const b=el.querySelector('b');if(b)b.textContent=v>=70?'Guessing':v>=40?'Careful':'Reading'})}
function gmHTML(){const v=COACH.st().gm;return `<div class="gm" style="--v:${v}" data-hot="${v>=70?2:v>=40?1:0}" title="Guess-o-meter: how much GuardBot thinks you are guessing"><span>Guess-o-meter</span><i></i><b>${v>=70?'Guessing':v>=40?'Careful':'Reading'}</b></div>`}
function thinkPill(sec){document.querySelectorAll('.think').forEach(x=>x.remove());const p=document.createElement('div');p.className='think';p.innerHTML=`<i style="animation-duration:${sec}s"></i><span>Slow-down mode · read it first</span>`;document.body.appendChild(p);setTimeout(()=>p.remove(),sec*1000)}

// ---------- step-by-step hints (each wrong answer gets a stronger one) ----------
function hintFor(W,kind,n,x={}){const ss=shunStart(W),end=W.c[W.c.length-1],ch=W.w[W.v];
  if(kind==='vowel')return n<=1?`Find the orange <b class="s">${end}</b> chunk first. The vowel you want is the closest one to its left.`:`Look just left of <b class="s">${end}</b>. Skip the consonants until you hit a, e, i, o or u. It's lit up for you now.`;
  if(kind==='sl')return n<=1?tipFor(W):`Say it both ways: <b>${soundOut(W,'short')}</b> and <b>${soundOut(W,'long')}</b>. Only one is a word you know.`;
  if(kind==='chunk'){const cuts=x.cuts||[];const need=cutsOf(W);
    if(cuts.some(p=>p>ss))return `Never cut inside <b class="s">${end}</b>. Those letters always stay together.`;
    if(!cuts.includes(ss))return `Start by cutting right before <b class="s">${end}</b>: ${W.w.slice(0,ss)} <span class="c">|</span> <b class="s">${end}</b>.`;
    if(cuts.length<need.length)return `Good start. This word has <b>${need.length+1} chunks</b>, so you need ${need.length-cuts.length} more cut${need.length-cuts.length>1?'s':''}. Each chunk you say is one beat.`;
    if(cuts.length>need.length)return `Too many cuts. Clap the beats: ${W.p.join(' · ')}. That's ${W.c.length} chunks.`;
    return n<=1?`Close. Say it slowly: ${W.p.join(' · ')}. Cut where your voice breaks.`:`The first cut goes here: <b>${W.c[0]} <span class="c">|</span></b>. Find the rest.`}
  if(kind==='spell'){const typed=(x.typed||'');let pos=0,bad=null;for(const c of W.c){if(typed.slice(pos,pos+c.length)!==c){bad=c;break}pos+=c.length}
    return bad?`The chunk <b>${bad}</b> is where it goes wrong. Spell it chunk by chunk: ${W.c.join(' + ')}.`:`Check the ending. Is it <b>-tion</b> or <b>-ssion</b>?`}
  if(kind==='read'){if(x.firstLetter)return `You got the first sound, then guessed the rest. Read every chunk: <b>${W.c.join(' · ')}</b>.`;
    if(x.otherWord)return `"${esc(x.best)}" is a different word. Look at the start: <b>${W.c[0]}</b>.`;
    return `Stretch it first: <b>${W.c.join(' · ')}</b>. Then squish it and say it.`}
  return ''}
// what kind of mistake was said out loud
function speechMeta(res,W){if(!res||!res.best)return{};const b=res.best;return{firstLetter:b[0]===W.w[0]&&b!==W.w,otherWord:WORDS.some(x=>x.w===b&&x!==W),best:b}}

// ---------- today's plan ----------
const SKILL_GAME={vowel:['flip','Vowel Flip'],sl:['flip','Vowel Flip'],chunk:['chop','Chunk Chop'],split:['chop','Chunk Chop'],read:['stories','Stories'],spell:['spell','Spell It']};
const SKILL_NAME={vowel:'finding the vowel',sl:'short or long vowels',chunk:'chunking',split:'chunking',read:'reading aloud',spell:'spelling'};
function missedWords(n=4){const A=adapt();return Object.entries(A.words).filter(([,h])=>h.bad>h.ok*.5).sort((a,b)=>(b[1].bad-b[1].ok)-(a[1].bad-a[1].ok)).slice(0,n).map(([w])=>WORDS.find(x=>x.w===w)).filter(Boolean)}
function weakestSkill(){const A=adapt();let best=null,acc=2;Object.entries(A.skills).forEach(([k,s])=>{if(s.n>=3&&SKILL_GAME[k]){const a=s.ok/s.n;if(a<acc){acc=a;best=k}}});return best?{k:best,acc}:null}
function planCard(){const s=COACH.st(),w=weakestSkill(),miss=missedWords(),streak=dayStreak(s);
  const items=[`<li><span class="pn">1</span><div><b>Warm up</b><span>Vowel Gym, 2 minutes. Short and long for every vowel.</span></div><button class="btn" data-go="gym">Go</button></li>`,
    w?`<li><span class="pn">2</span><div><b>Focus: ${SKILL_NAME[w.k]}</b><span>Only ${Math.round(w.acc*100)}% right so far. ${SKILL_GAME[w.k][1]} is built for this.</span></div>${w.k==='read'?'<a class="btn" href="#stories">Go</a>':`<button class="btn" data-go="${SKILL_GAME[w.k][0]}">Go</button>`}</li>`
     :`<li><span class="pn">2</span><div><b>Run a mission</b><span>The full routine: vowel, short or long, chunk, stretch, squish, say, spell.</span></div><button class="btn" data-go="mission">Go</button></li>`,
    miss.length?`<li><span class="pn">3</span><div><b>Review the tricky ones</b><span>${miss.map(W=>W.w).join(', ')}</span></div><button class="btn pri" id="reviewBtn">Review</button></li>`
     :`<li><span class="pn">3</span><div><b>Earn some game time</b><span>Chunk Slice: slice words at the chunk lines.</span></div><a class="btn pri" href="#slice">Play</a></li>`];
  return `<div class="card plan"><div class="planhead"><div><span class="eyebrow">Today's plan · made from your answers</span><h3>${s.gm>=70?'Slow down. Read every chunk.':w?`Let's fix ${SKILL_NAME[w.k]}.`:'Keep the streak going.'}</h3></div><div class="streak"><b>${streak}</b><span>day streak</span></div></div><ol>${items.join('')}</ol>${gmHTML()}</div>`}
function bindPlan(root){const r=root.querySelector('#reviewBtn');if(r)r.onclick=()=>{ac();mission(missedWords())}}
function dayStreak(s){const days=new Set(s.days);const d=new Date();const key=()=>d.toISOString().slice(0,10);if(!days.has(key()))d.setDate(d.getDate()-1);let n=0;while(days.has(key())&&n<400){n++;d.setDate(d.getDate()-1)}return n}

// ---------- badges ----------
const BADGES=[
 {id:'first',name:'First chunk',desc:'Answer your first word.',test:s=>s.log.length>=1},
 {id:'gf5',name:'Guess-free 5',desc:'Five careful answers in a row.',test:s=>s.bestGF>=5},
 {id:'gf20',name:'Guess-free 20',desc:'Twenty careful answers in a row.',test:s=>s.bestGF>=20},
 {id:'lvl2',name:'Three-syllable reader',desc:'Reach Level 2.',test:()=>levelOf(adapt().r)>=2},
 {id:'lvl3',name:'Big-word reader',desc:'Reach Level 3.',test:()=>levelOf(adapt().r)>=3},
 {id:'chunk25',name:'Chunk master',desc:'Get 25 chunks right.',test:s=>(s.stats.chunk||0)+(s.stats.split||0)>=25},
 {id:'vowel25',name:'Vowel detective',desc:'Get 25 vowel calls right.',test:s=>(s.stats.sl||0)+(s.stats.vowel||0)>=25},
 {id:'voice10',name:'Read it loud',desc:'Say 10 words right out loud.',test:s=>(s.stats.read||0)>=10},
 {id:'days3',name:'Three-day streak',desc:'Practise three days in a row.',test:s=>dayStreak(s)>=3},
 {id:'slice300',name:'Sharp edge',desc:'Score 300 in Chunk Slice.',test:()=>store.get('best_slice',0)>=300},
 {id:'run1000',name:'Long haul',desc:'Run 1,000 m in Vowel Run.',test:()=>store.get('best_runner',0)>=1000},
 {id:'stories3',name:'Bookworm',desc:'Get every question right in 3 stories.',test:()=>Object.values(store.get('stories',{})).filter(x=>x===3).length>=3},
];
function checkBadges(){const s=COACH.st();const have=new Set(s.badges);let got=false;BADGES.forEach(b=>{if(!have.has(b.id)&&b.test(s)){s.badges.push(b.id);got=true;setTimeout(()=>{toast(`<b>Badge unlocked: ${b.name}.</b> ${b.desc}`);sfx.good()},1100)}});if(got)COACH.save(s)}
function badgesHTML(){const have=new Set(COACH.st().badges);return `<div class="badges">${BADGES.map(b=>`<div class="badge2 ${have.has(b.id)?'on':''}"><i>${have.has(b.id)?'★':'☆'}</i><b>${b.name}</b><span>${b.desc}</span></div>`).join('')}</div>`}
