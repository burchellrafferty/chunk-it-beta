// ACCOUNTS (beta): profiles live on this device. Sign up with a year level, log in, or use the open test account.
// Each profile's progress is stored under its own key prefix, so switching accounts switches progress.
const ACCOUNT={
  all(){try{return JSON.parse(localStorage.getItem('chunkit_profiles')||'{}')}catch(e){return{}}},
  save(p){const a=this.all();a[p.id]=p;try{localStorage.setItem('chunkit_profiles',JSON.stringify(a))}catch(e){}},
  current(){try{return localStorage.getItem('chunkit_current')}catch(e){return null}},
  profile(){return this.all()[this.current()]||null},
  use(id,hash){try{localStorage.setItem('chunkit_current',id)}catch(e){}location.hash=hash||'home';location.reload()},
  logout(){try{localStorage.removeItem('chunkit_current')}catch(e){}location.hash='';location.reload()},
  ensureTest(){const a=this.all();if(!a.test)this.save({id:'test',name:'Test account',year:'All',test:true,placed:true,created:Date.now()})}};
const YEARS=['Year 2','Year 3','Year 4','Year 5','Year 6','Year 7','Year 8','Year 9','Year 10','Adult / tutor'];
const yearStart=y=>{const n=parseInt(String(y).replace(/\D/g,''))||7;return n<=3?{r:10,unit:'vowels'}:n<=4?{r:14,unit:'magic'}:n<=5?{r:18,unit:'bossy'}:n<=6?{r:24,unit:'suffix'}:n<=8?{r:30,unit:'shun'}:{r:42,unit:'shun'}};

function welcomePage(){
  document.body.classList.remove('dark');ACCOUNT.ensureTest();const profs=Object.values(ACCOUNT.all()).filter(p=>!p.test);
  view.innerHTML=`<div class="enter"><section class="hero"><div class="kicker">Welcome to Chunk It · beta</div><h1>Don't guess. <span class="g">Chunk it. Flip it.</span></h1><p>Make an account so Chunk It can learn your level, or jump straight in with the test account.</p></section>
   <div class="authgrid">
    <form class="card auth" id="signup" autocomplete="off"><span class="eyebrow">New here <span class="beta-pill">Beta</span></span><h3>Create an account</h3><p class="sub" style="margin-top:-4px">Set up with a parent, guardian or tutor beside you.</p>
      <label>First name or nickname<input id="su_name" maxlength="24" required placeholder="e.g. Raff"></label>
      <label>Year level<select id="su_year">${YEARS.map(y=>`<option ${y==='Year 8'?'selected':''}>${y}</option>`).join('')}</select></label>
      <label>4-digit PIN <span class="sub">(optional)</span><input id="su_pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="••••"></label>
      <div class="su-safe"><b>What we keep:</b> a first name or nickname, a year level and reading progress. It stays in this browser on this device. No email, no surname, no ads.</div>
      <label class="chk" id="su_parent_row"><input type="checkbox" id="su_parent"> <span>I'm the student's <b>parent, guardian or tutor</b>, and I'm happy for them to use Chunk It.</span></label>
      <label class="chk"><input type="checkbox" id="su_ok" required> <span>I agree to the <a href="#terms">Terms of Use</a> and <a href="#privacy">Privacy Policy</a>.</span></label>
      <button class="btn pri lg" type="submit">Create account</button><p class="msg" id="su_msg"></p></form>
    <div class="card auth"><span class="eyebrow">Been here before</span><h3>Log in</h3>
      ${profs.length?`<div class="plist">${profs.map(p=>`<button class="pbtn" data-id="${p.id}"><span class="av">${esc(p.name[0]||'?').toUpperCase()}</span><span><b>${esc(p.name)}</b><small>${esc(p.year)}</small></span></button>`).join('')}</div><div id="pinbox" hidden><label>PIN<input id="li_pin" inputmode="numeric" maxlength="4"></label><button class="btn pri" id="li_go">Log in</button></div><p class="msg" id="li_msg"></p>`:'<p class="sub">No accounts on this device yet. Create one, or use the test account.</p>'}
      <hr><span class="eyebrow">Just looking?</span><h3>Test account</h3><p class="sub">Everything unlocked, no sign-up. Anyone with the link can use it.</p><button class="btn lg" id="testgo">Use the test account</button></div>
   </div><p class="sub center" style="margin-top:20px">Beta: accounts are saved in this browser on this device only.</p></div>`;
  const kid=()=>$('#su_year').value!=='Adult / tutor';const syncParent=()=>{$('#su_parent_row').hidden=!kid();$('#su_parent').required=kid()};$('#su_year').onchange=syncParent;syncParent();
  $('#signup').onsubmit=e=>{e.preventDefault();const name=$('#su_name').value.trim(),pin=$('#su_pin').value.trim();if(!name)return;if(kid()&&!$('#su_parent').checked){$('#su_msg').textContent='A parent, guardian or tutor needs to tick the box first.';return}if(pin&&!/^\d{4}$/.test(pin)){$('#su_msg').textContent='The PIN needs to be 4 numbers, or leave it empty.';return}
    const id='p'+Date.now().toString(36);ACCOUNT.save({id,name,year:$('#su_year').value,pin:pin||null,placed:false,created:Date.now(),consent:{terms:'2026-12-01',adult:kid()?'parent-guardian-tutor':'self',at:Date.now()}});ACCOUNT.use(id,'placement')};
  let pick=null;view.querySelectorAll('.pbtn').forEach(b=>b.onclick=()=>{const p=ACCOUNT.all()[b.dataset.id];pick=p;view.querySelectorAll('.pbtn').forEach(x=>x.classList.toggle('on',x===b));if(p.pin){$('#pinbox').hidden=false;$('#li_pin').focus()}else ACCOUNT.use(p.id,p.placed?'home':'placement')});
  const li=$('#li_go');if(li)li.onclick=()=>{if(!pick)return;if($('#li_pin').value===pick.pin)ACCOUNT.use(pick.id,pick.placed?'home':'placement');else $('#li_msg').textContent='That PIN doesn’t match. Try again.'};
  $('#testgo').onclick=()=>ACCOUNT.use('test','home')}

// ---------- PLACEMENT CHECK: works out where to start ----------
const PLACE=[
 {u:'vowels',q:'Is the vowel short or long?',w:'cap',opts:['Short ă','Long ā'],a:0},
 {u:'magic',q:'Is the vowel short or long?',w:'cape',opts:['Short ă','Long ā'],a:1},
 {u:'magic',q:'Listen. Which word did you hear?',say:'kite',opts:['kit','kite','kitt'],a:1},
 {u:'bossy',q:'In this word, what sound does "or" make?',w:'fork',opts:['or, like in "corn"','ar, like in "car"','er, like in "her"'],a:0},
 {u:'bossy',q:'Listen. Which spelling is right?',say:'bird',opts:['burd','bird','berd'],a:1},
 {u:'suffix',q:'hop + ing = ?',opts:['hoping','hopping','hopeing'],a:1},
 {u:'suffix',q:'hope + ing = ?',opts:['hoping','hopping','hopeing'],a:0},
 {u:'shun',q:'Listen. Which spelling is right?',say:'mission',opts:['mition','mission','mision'],a:1},
 {u:'shun',q:'Which one is chunked right?',w:'construction',opts:['con | str | uc | tion','cons | tru | cti | on','c | o | n | struction'],a:0},
 {u:'shunplus',q:'Which letters say "sh" in this word?',w:'special',opts:['ci','sp','al'],a:0}];
function placementPage(){const prof=ACCOUNT.profile();if(!prof){welcomePage();return}let i=0;const score={};
  const ask=()=>{if(i>=PLACE.length)return done();const Q=PLACE[i];
    view.innerHTML=`<div class="enter"><div class="gamehead"><h2>Quick check</h2><span class="count">${i+1} of ${PLACE.length}</span></div><div class="bar"><i style="width:${i/PLACE.length*100}%"></i></div>
     <div class="panel center"><span class="eyebrow">Hi ${esc(prof.name)}. No pressure: this just finds where to start.</span><div class="prompt" style="margin-top:10px">${Q.q}</div>
     ${Q.w?`<div class="drillword">${shunHL(Q.w)}</div>`:`<div class="row center" style="margin:22px 0"><button class="btn lg" id="pq_hear">🔊 Hear the word</button></div>`}
     <div class="choices" style="max-width:520px;margin:0 auto">${Q.opts.map((o,k)=>`<button class="btn lg" data-k="${k}">${o}</button>`).join('')}</div>
     <button class="btn link" id="pq_skip" style="margin-top:14px">I'm not sure, skip</button></div></div>`;
    if(Q.say){setTimeout(()=>say(Q.say),300);$('#pq_hear').onclick=()=>say(Q.say)}
    const ans=ok=>{score[Q.u]=score[Q.u]||{ok:0,n:0};score[Q.u].n++;if(ok)score[Q.u].ok++;i++;setTimeout(ask,250)};
    view.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{sfx.click();ans(+b.dataset.k===Q.a)});$('#pq_skip').onclick=()=>ans(false)};
  const done=()=>{const order=['vowels','magic','bossy','suffix','shun','shunplus'];const ys=yearStart(prof.year);
    const firstGap=order.find(u=>score[u]&&score[u].ok<score[u].n)||'shunplus';
    const rec=order.indexOf(firstGap)<order.indexOf(ys.unit)?firstGap:(score[ys.unit]&&score[ys.unit].ok===score[ys.unit].n?firstGap:ys.unit);
    const shunOk=score.shun?score.shun.ok:0;const r=Math.max(ys.r,shunOk===2?36:shunOk===1?24:14);
    store.set('adapt',{r,words:{},skills:{},n:0});prof.placed=true;prof.placement={score,rec,at:Date.now()};ACCOUNT.save(prof);
    const U=UNITS.find(u=>u.id===rec);
    view.innerHTML=`<div class="enter"><section class="hero"><div class="kicker">All done</div><h1>Here's where <span class="g">you start.</span></h1><p>Based on your answers and ${esc(prof.year)}, start with <b>${U.name}</b>. Your shun words start at Level ${levelOf(r)}.</p>
      <div class="row"><button class="btn pri lg" id="pl_go">Start ${U.name}</button><a class="btn lg" href="#home">Go to home</a></div></section>
      <div class="tiles">${order.map(u=>{const s=score[u];const Un=UNITS.find(x=>x.id===u);return `<div class="card"><span class="eyebrow">Unit ${Un.n}</span><h3 style="margin:4px 0;font-family:var(--serif)">${Un.name}</h3><p class="sub">${s?`${s.ok} of ${s.n} right`:'Not checked'}${u===rec?' · <b>start here</b>':''}</p></div>`}).join('')}</div></div>`;
    $('#pl_go').onclick=()=>openUnit(rec)};
  ask()}
function profileChip(){const p=ACCOUNT.profile();if(!p)return '';return `<button class="pchip" id="pchip" aria-label="Account menu"><span class="av">${esc(p.name[0]||'?').toUpperCase()}</span><span class="pn2">${esc(p.name)}</span></button>`}
function bindProfileChip(){const b=$('#pchip');if(!b)return;b.onclick=e=>{e.stopPropagation();let m=$('#pmenu');if(m){m.remove();return}const p=ACCOUNT.profile();m=document.createElement('div');m.id='pmenu';m.className='pmenu';
  m.innerHTML=`<b>${esc(p.name)}</b><span class="sub">${p.test?'All levels · everything unlocked':esc(p.year)}</span><hr><a href="#units">Units</a><a href="#progress">My progress</a>${p.test?'':'<a href="#placement">Redo the quick check</a>'}<button id="pm_help">Help and bug reports</button><a href="#terms">Terms of Use</a><a href="#privacy">Privacy Policy</a><hr><button id="pm_out">Switch account / log out</button>`;
  document.body.appendChild(m);$('#pm_out').onclick=()=>ACCOUNT.logout();$('#pm_help').onclick=()=>{m.remove();openHelp()};setTimeout(()=>addEventListener('click',function c(ev){if(!m.contains(ev.target)){m.remove();removeEventListener('click',c)}}),0)}}
