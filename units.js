// UNITS: the phonics path. 1 vowels, 2 Magic E, 3 Bossy R, 4 suffixes, 5 shun, 6 ci/ti say "sh".
const UNITS=[
 {id:'vowels',n:1,name:'Short and long vowels',desc:'a, e, i, o, u. Every vowel has two sounds.',pic:'expression',open:()=>gym()},
 {id:'magic',n:2,name:'Magic E',desc:'Circle the e, draw the jump back to the vowel, and it says its name: hat → hate.',pic:'creation',open:()=>magicE()},
 {id:'bossy',n:3,name:'Bossy R',desc:'ar, or, er, ir, ur. The r bosses the vowel into a new sound.',pic:'collection',open:()=>bossyR()},
 {id:'suffix',n:4,name:'Suffixes: -ed, -ing, -ion',desc:'When to double, when to just add, when to drop the e. Then -ion turns act into action.',pic:'construction',open:()=>suffixes()},
 {id:'shun',n:5,name:'Shun: -tion and -ssion',desc:'Read it, chunk it, flip it. The full Mission with GuardBot.',pic:'mission',open:()=>mission()},
 {id:'shunplus',n:6,name:'ci and ti say "sh"',desc:'-cial, -tial and -cian: special, partial, musician.',pic:'information',open:()=>shunPlus()}];
// unit answers feed the coach (guess detection, badges) and skill stats, not the shun level rating
function uRec(w,ok,skill,meta={}){try{coachLog({w},ok,skill,meta)}catch(e){}const A=adapt();const sk=A.skills[skill]||{ok:0,n:0};sk.n++;if(ok)sk.ok++;A.skills[skill]=sk;store.set('adapt',A)}
function openUnit(id){ac();const U=UNITS.find(u=>u.id===id);if(U)U.open()}
function unitsSection(){const p=typeof ACCOUNT!=='undefined'?ACCOUNT.profile():null,rec=p&&p.placement?p.placement.rec:null;
  return `<section class="section" id="units"><div class="sechead"><h2>Units.</h2><p>The reading path, one sound pattern at a time.${rec?` Your quick check says start with <b>${UNITS.find(u=>u.id===rec).name}</b>.`:''}</p></div>
   <div class="tiles">${UNITS.map(U=>`<button class="tile unit" data-unit="${U.id}"><div class="timg"><img src="img/${U.pic}.jpg" alt="" loading="lazy">${U.id===rec?'<span class="tag">Start here</span>':''}</div><div class="tbody"><span class="eyebrow">Unit ${U.n}</span><h3>${U.name}</h3><p>${U.desc}</p><span class="more">Open unit ›</span></div></button>`).join('')}</div></section>`}
function bindUnits(root){root.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>openUnit(b.dataset.unit))}
function unitsPage(){view.innerHTML=`<div class="enter">${unitsSection()}</div>`;bindUnits(view)}
const unitHead=(t,i,n)=>`<div class="gamehead"><button class="back" id="bk">‹ Back</button><h2>${t}</h2><span class="count">${i+1} of ${n}</span></div><div class="bar"><i style="width:${i/n*100}%"></i></div>`;
function unitRunner(title,items,render){let i=0;newSession(title);const next=()=>{scrollTo({top:0,behavior:'smooth'});if(i>=items.length)return finish(title,items.length);render(items[i],i,items.length,()=>{i++;next()});const b=$('#bk');if(b)b.onclick=()=>route()};next()}
function readOut(word,host,onDone){host.innerHTML=`${SAY.d?`<div class="row center">${micHTML('umic')}</div><div class="heard" id="uheard"></div>`:''}<div class="row center lisa"><span class="sub">Lisa:</span><button class="btn ok" id="uok">Read it right</button><button class="btn no" id="uno">Guessed it</button><button class="btn" id="uhear">Hear it</button></div>`;
  const W={w:word};$('#uhear').onclick=()=>say(word);$('#uok').onclick=()=>{sfx.good();onDone(true)};$('#uno').onclick=()=>{BOT.alarm(`GUESS DETECTED. Slow down and sound it out.`);onDone(false)};
  if(SAY.d)bindMic($('#umic'),W,$('#uheard'),res=>{if(res.kind==='ok'){sfx.good();onDone(true)}else if(res.kind!=='none'){BOT.alarm(`GUESS DETECTED. You said "${res.heard}". Look at the vowel again.`)}})}

// ---------- MAGIC E: circle the e, draw the jump back to the vowel ----------
const MAGIC=[['hat','hate'],['cap','cape'],['tap','tape'],['mad','made'],['plan','plane'],['kit','kite'],['pin','pine'],['rid','ride'],['fin','fine'],['bit','bite'],['hop','hope'],['not','note'],['rob','robe'],['glob','globe'],['cub','cube'],['cut','cute'],['tub','tube']];
function magicE(){unitRunner('Magic E',shuffle(MAGIC).slice(0,8),([base,full],i,n,next)=>{const vi=[...base].findIndex(isV),ch=base[vi];setCurWord(null);
  view.innerHTML=`<div class="enter">${unitHead('Magic E',i,n)}<div class="panel">${botHTML()}<div class="prompt" id="mp">Read it. The <span class="v">${ch}</span> is short: ${SHORT[ch]}.</div>
   <div class="mewrap" id="mw"><div class="mew" id="mew">${[...base].map((c,k)=>`<span class="ml ${k===vi?'vw':''}" data-i="${k}">${c}</span>`).join('')}</div><svg class="mesvg" id="mesvg"></svg><span class="penhint" id="mhint"></span></div>
   <div id="mact"></div><div class="msg" id="mm"></div><div id="after"></div></div></div>`;
  BOT.mount();$('#flag').hidden=true;$('#lives').hidden=true;COACH.ask();BOT.watch(`Read "${base}" with a short ${ch}.`);
  const svg=$('#mesvg'),wrap=$('#mw'),mew=$('#mew');const C=(k)=>{const r=mew.querySelector(`[data-i="${k}"]`).getBoundingClientRect(),w=wrap.getBoundingClientRect();return{x:r.left-w.left+r.width/2,y:r.top-w.top+r.height/2,w:r.width,h:r.height}};
  const fitSvg=()=>{const w=wrap.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${w.width} ${w.height}`)};
  let stage=0,pen=null;
  const step1=()=>{$('#mact').innerHTML=`<div class="row center"><button class="btn" id="mh">Hear "${base}"</button><button class="btn pri lg" id="madd">Add the magic e ✨</button></div>`;$('#mh').onclick=()=>say(base);
    $('#madd').onclick=()=>{mew.insertAdjacentHTML('beforeend',`<span class="ml magic" data-i="${base.length}">e</span>`);sfx.good();stage=1;fitSvg();$('#mp').innerHTML='Here comes the magic e. It makes no sound. <b>Circle the e</b> with the pen.';$('#mhint').textContent='✎ Draw a circle around the e';BOT.watch('Circle the e.');$('#mact').innerHTML='<div class="row center"><button class="btn" id="mtap">I can\'t draw, tap the e instead</button></div>';$('#mtap').onclick=()=>circled();pen=penOn()}};
  const circled=()=>{if(stage!==1)return;stage=2;const e=C(base.length);svg.insertAdjacentHTML('beforeend',`<ellipse class="mecirc" cx="${e.x}" cy="${e.y}" rx="${e.w*.75}" ry="${e.h*.62}"/>`);sfx.click();
    $('#mp').innerHTML=`Now <b>draw the jump</b> from the e back to the <span class="v">${ch}</span>.`;$('#mhint').textContent='✎ Draw a line from the e back to the vowel';BOT.watch('Jump it back to the vowel.');$('#mact').innerHTML='<div class="row center"><button class="btn" id="mtap">Tap the vowel instead</button></div>';$('#mtap').onclick=()=>jumped()};
  const jumped=()=>{if(stage!==2)return;stage=3;const e=C(base.length),v=C(vi),top=Math.min(e.y,v.y)-e.h*.95;svg.insertAdjacentHTML('beforeend',`<path class="mearc" d="M${e.x} ${e.y-e.h*.55} Q ${(e.x+v.x)/2} ${top} ${v.x} ${v.y-v.h*.6}"/><path class="mehead" d="M${v.x-7} ${v.y-v.h*.6-9} L ${v.x} ${v.y-v.h*.6} L ${v.x+7} ${v.y-v.h*.6-9}"/>`);
    const vt=mew.querySelector(`[data-i="${vi}"]`);vt.textContent=LONG[ch];vt.classList.add('long');pen&&pen.remove();$('#mhint').textContent='';sfx.good();burst(vt);
    $('#mp').innerHTML=`The magic e jumps back and makes the <span class="v">${ch}</span> say its name: <b>${LONG[ch]}</b>. Read it now.`;BOT.good(`Now it says "${full}".`);
    readOut(full,$('#mact'),ok=>{uRec(full,ok,'magic');if(ok){addXP(6);say(full)}$('#mm').className='msg '+(ok?'good':'bad');$('#mm').innerHTML=ok?`<b>${base} → ${full}.</b> The e made the ${ch} long.`:`It says <b>${full}</b>. The e makes the ${ch} say its name.`;$('#after').innerHTML='<div class="row" style="margin-top:14px"><button class="btn pri" id="nx">Next word →</button></div>';$('#nx').onclick=next})};
  function penOn(){const cv=document.createElement('canvas');wrap.appendChild(cv);const g=cv.getContext('2d');let pts=null;const fit=()=>{const r=wrap.getBoundingClientRect();cv.width=r.width*devicePixelRatio;cv.height=r.height*devicePixelRatio};fit();
    const P=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};const drawS=()=>{g.clearRect(0,0,cv.width,cv.height);if(!pts||pts.length<2)return;const d=devicePixelRatio;g.strokeStyle='#8e3bd6';g.lineWidth=4*d;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(pts[0].x*d,pts[0].y*d);pts.forEach(p=>g.lineTo(p.x*d,p.y*d));g.stroke()};
    cv.addEventListener('pointerdown',e=>{fit();try{cv.setPointerCapture(e.pointerId)}catch(_){}pts=[P(e)];drawS()});cv.addEventListener('pointermove',e=>{if(pts){pts.push(P(e));drawS()}});
    const up=()=>{if(!pts)return;const s=pts;pts=null;setTimeout(()=>g.clearRect(0,0,cv.width,cv.height),300);const e=C(base.length),v=C(vi);const xs=s.map(p=>p.x),ys=s.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      if(stage===1){if(x0<e.x&&x1>e.x&&y0<e.y&&y1>e.y&&(x1-x0)<e.w*3.2)circled();else{$('#mm').className='msg';$('#mm').textContent='Draw a loop all the way around the e.'}}
      else if(stage===2){const a=s[0],b=s[s.length-1];if(Math.hypot(a.x-e.x,a.y-e.y)<e.w*1.6&&Math.abs(b.x-v.x)<v.w*1.1)jumped();else{$('#mm').className='msg';$('#mm').textContent=`Start at the e and finish on the ${ch}.`}}};
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);return{remove(){cv.remove()}}}
  step1()})}

// ---------- BOSSY R: ar, or, er, ir, ur ----------
const BOSSY=[['car','ar'],['star','ar'],['farm','ar'],['shark','ar'],['park','ar'],['corn','or'],['fork','or'],['storm','or'],['short','or'],['sport','or'],['her','er'],['fern','er'],['term','er'],['bird','ir'],['girl','ir'],['first','ir'],['shirt','ir'],['burn','ur'],['turn','ur'],['hurt','ur'],['nurse','ur']];
const BOSSY_SAY={ar:'ar, like in "car"',or:'or, like in "fork"',er:'er, like in "her"'};
function bossyR(){unitRunner('Bossy R',shuffle(BOSSY).slice(0,10),([w,team],i,n,next)=>{const at=w.indexOf(team),snd=team==='ar'?'ar':team==='or'?'or':'er';setCurWord(null);
  view.innerHTML=`<div class="enter">${unitHead('Bossy R',i,n)}<div class="panel">${botHTML()}<div class="prompt" id="bp">Find the <b>bossy r</b>. Tap the vowel and the r that sit together.</div>
   <div class="mew" id="bw">${[...w].map((c,k)=>`<span class="ml tap ${isV(c)?'vw':''}" data-i="${k}">${c}</span>`).join('')}</div><div id="bact"></div><div class="msg" id="bm"></div><div id="after"></div></div></div>`;
  BOT.mount();$('#flag').hidden=true;$('#lives').hidden=true;COACH.ask();BOT.watch('The r is bossy. It changes the vowel next to it.');let found=false;
  $('#bw').querySelectorAll('.ml').forEach(t=>t.onclick=()=>{if(found)return;const k=+t.dataset.i;if(k===at||k===at+1){found=true;[at,at+1].forEach(j=>$('#bw').querySelector(`[data-i="${j}"]`).classList.add('bossy'));sfx.good();ask()}else{shake(t);$('#bm').className='msg bad';$('#bm').textContent='Look for a vowel with an r right after it.'}});
  const ask=()=>{$('#bp').innerHTML=`<b>${team}</b> is the bossy r team. What sound does it make?`;$('#bact').innerHTML=`<div class="choices" style="max-width:520px;margin:12px auto 0">${['ar','or','er'].map(s=>`<button class="btn lg ans" data-s="${s}">${BOSSY_SAY[s]}</button>`).join('')}</div>`;
    $('#bact').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const ok=b.dataset.s===snd;b.classList.add(ok?'right':'wrong');uRec(w,ok,'bossy',{choice:b.dataset.s});say(w);
      $('#bm').className='msg '+(ok?'good':'bad');$('#bm').innerHTML=(ok?'Yes. ':'')+`<b>${w}</b>: the <b>${team}</b> says ${BOSSY_SAY[snd].split(',')[0]}.${snd==='er'?' Remember: er, ir and ur all say the same sound.':''}`;if(ok)addXP(4);
      $('#bact').querySelectorAll('[data-s]').forEach(x=>x.disabled=true);$('#after').innerHTML='<div class="row" style="margin-top:14px"><button class="btn pri" id="nx">Next word →</button></div>';$('#nx').onclick=next})}})}

// ---------- SUFFIXES: double it, just add it, or drop the e ----------
const SUF=[['hop','ing','hopping','double'],['hope','ing','hoping','drop'],['jump','ed','jumped','add'],['stop','ed','stopped','double'],['run','ing','running','double'],['bake','ed','baked','drop'],['rain','ed','rained','add'],['swim','ing','swimming','double'],['make','ing','making','drop'],['play','ing','playing','add'],['sit','ing','sitting','double'],['help','ed','helped','add'],['plan','ed','planned','double'],['ride','ing','riding','drop'],['look','ing','looking','add'],['clap','ed','clapped','double'],['act','ion','action','add'],['invent','ion','invention','add'],['create','ion','creation','drop'],['educate','ion','education','drop']];
const RULES={double:'<b>Double it.</b> One syllable, one short vowel, one last consonant: double that consonant so the vowel stays short. hop → hopping.',add:'<b>Just add it.</b> It ends in two consonants, a vowel team or a y, so nothing changes. jump → jumped.',drop:'<b>Drop the e, then add.</b> It ends in a magic e, and the suffix starts with a vowel, so the e goes. hope → hoping.'};
function suffixes(){const pick=shuffle(SUF.filter(s=>s[1]!=='ion')).slice(0,7).concat(shuffle(SUF.filter(s=>s[1]==='ion')).slice(0,3));
  unitRunner('Suffixes',pick,([base,suf,out,rule],i,n,next)=>{setCurWord(null);
  view.innerHTML=`<div class="enter">${unitHead('Suffixes',i,n)}<div class="panel">${botHTML()}<div class="prompt">${base} + ${suf} = ?</div><div class="drillword">${base} <span style="color:var(--fg3)">+</span> <span class="v">${suf}</span></div>
   <p class="sub center">${suf==='ion'?'-ion is the shun ending. What happens to the base word?':'What happens to the end of the base word?'}</p>
   <div class="choices" id="sch" style="max-width:560px;margin:12px auto 0"><button class="btn lg ans" data-r="double">Double the last letter</button><button class="btn lg ans" data-r="add">Just add it</button><button class="btn lg ans" data-r="drop">Drop the e, then add</button></div>
   <div id="sact"></div><div class="msg" id="sm"></div><div id="after"></div></div></div>`;
  BOT.mount();$('#flag').hidden=true;$('#lives').hidden=true;COACH.ask();BOT.watch('Double it, just add it, or drop the e?');
  $('#sch').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const ok=b.dataset.r===rule;b.classList.add(ok?'right':'wrong');uRec(out,ok,'suffix',{choice:b.dataset.r});
    $('#sm').className='msg '+(ok?'good':'bad');$('#sm').innerHTML=(ok?'Yes. ':'Not quite. ')+RULES[rule];$('#sch').querySelectorAll('button').forEach(x=>x.disabled=true);
    $('#sact').innerHTML=`<p class="sub center" style="margin-top:14px">Now spell it: <b>${base} + ${suf}</b></p><input class="spellin" id="si" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Type the word"><div class="row center"><button class="btn pri" id="sgo2">Spell it</button></div>`;
    const si=$('#si');si.focus();const chk=()=>{const v=si.value.trim().toLowerCase();if(!v)return;if(v===out){sfx.good();burst(si);addXP(5);say(out);$('#sm').className='msg good';$('#sm').innerHTML=`<b>${shunHL(out)}</b>. ${RULES[rule].split('</b>')[0]}</b>`;si.disabled=true;$('#after').innerHTML='<div class="row" style="margin-top:14px"><button class="btn pri" id="nx">Next →</button></div>';$('#nx').onclick=next}
      else{shake(si);$('#sm').className='msg bad';$('#sm').innerHTML=`Close. ${RULES[rule]}`}};$('#sgo2').onclick=chk;si.onkeydown=e=>{if(e.key==='Enter')chk()}})})}

// ---------- ci AND ti SAY "sh": -cial, -tial, -cian ----------
const SHPLUS=[['special','cial'],['social','cial'],['official','cial'],['facial','cial'],['crucial','cial'],['partial','tial'],['initial','tial'],['essential','tial'],['potential','tial'],['musician','cian'],['magician','cian'],['electrician','cian'],['optician','cian'],['politician','cian']];
function shunPlus(){unitRunner('ci and ti say "sh"',shuffle(SHPLUS).slice(0,8),([w,end],i,n,next)=>{const at=w.length-end.length;setCurWord(null);
  view.innerHTML=`<div class="enter">${unitHead('ci and ti say "sh"',i,n)}<div class="panel">${botHTML()}<div class="prompt" id="xp">Tap the two letters that say <b>"sh"</b>.</div>
   <div class="mew" id="xw">${[...w].map((c,k)=>`<span class="ml tap" data-i="${k}">${c}</span>`).join('')}</div><div id="xact"></div><div class="msg" id="xm"></div><div id="after"></div></div></div>`;
  BOT.mount();$('#flag').hidden=true;$('#lives').hidden=true;COACH.ask();BOT.watch('In these words, c-i or t-i makes the "sh" sound.');let found=false;
  $('#xw').querySelectorAll('.ml').forEach(t=>t.onclick=()=>{if(found)return;const k=+t.dataset.i;if(k===at||k===at+1){found=true;[at,at+1].forEach(j=>$('#xw').querySelector(`[data-i="${j}"]`).classList.add('shpair'));sfx.good();ask()}else{shake(t);$('#xm').className='msg bad';$('#xm').textContent='Look near the end of the word for c-i or t-i.'}});
  const ask=()=>{$('#xp').innerHTML='Which ending is it?';$('#xact').innerHTML=`<div class="row center" style="margin-top:12px">${['cial','tial','cian'].map(e=>`<button class="btn lg ans" data-e="${e}">-${e}</button>`).join('')}</div>`;
    $('#xact').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const ok=b.dataset.e===end;b.classList.add(ok?'right':'wrong');uRec(w,ok,'shunplus',{choice:b.dataset.e});say(w);
      $('#xm').className='msg '+(ok?'good':'bad');$('#xm').innerHTML=`<b>${shunHL(w)}</b>. ${end==='cian'?'-cian says "shun", and it is usually a job: a person who does something.':`-${end} says "shul". ${end==='cial'?'c-i':'t-i'} makes the sh.`}`;if(ok)addXP(4);
      $('#xact').querySelectorAll('[data-e]').forEach(x=>x.disabled=true);$('#after').innerHTML='<div class="row" style="margin-top:14px"><button class="btn pri" id="nx">Next word →</button></div>';$('#nx').onclick=next})}})}
