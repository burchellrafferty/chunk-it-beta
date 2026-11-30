// HELP: an assistant that answers questions (Claude inside the Claude app, a built-in guide everywhere else),
// bug reports, the cookie and storage notice, and the beta Terms of Use and Privacy Policy.
const SUPPORT_EMAIL='transcendlearningau@gmail.com';
let SAMPLE=null;if(window.claude&&window.claude.use)window.claude.use('sample').then(s=>SAMPLE=s).catch(()=>{});
const HELP_GUIDE=`Chunk It is a reading app by Transcend Learning and Raff HQ for teenagers learning to read multi-syllable words.
Method: Don't guess. Chunk it. Flip it. Chunk = draw lines to split a word into chunks (always one line just before the "shun" ending, then groups of 2 or 3 letters; many chunkings are fine). Flip it = find the vowel, try it short then long, and pick the one that makes a real word.
Guess detection: GuardBot only calls a guess when you read a word out loud and say the wrong word, or when you tap randomly. The Guess-o-meter turns on Slow-down mode if you keep guessing.
Units: 1 short and long vowels, 2 Magic E (circle the e and draw the jump back to the vowel so it says its name), 3 Bossy R (ar, or, er, ir, ur), 4 suffixes -ed -ing -ion (double it, just add it, or drop the e), 5 shun -tion/-ssion (Mission, Read It, Chunk Chop, Draw It, Stretch and Squish, Vowel Flip, Spell It, Flashcards), 6 ci and ti say sh (-cial, -tial, -cian).
Shun colours: tion yellow, ssion blue, sion pink, cian green.
Arcade: Hoops, Rush Hour, Penalty Shootout, Set Shot, Chunk Slice, Vowel Run. Every shot is earned with a word. Game time is one minute at a go. The yellow "Chunk it · Flip it" button in every game opens the toolkit for the current word.
Speaking: tap the mic and say the word; it listens for up to a minute. Works best in Chrome, Edge or Safari; allow the microphone. Lisa can also press "Read it right" or "Guessed it".
Accounts (beta) are saved on this device only. The test account has everything unlocked. Progress, levels and the session report are on the Progress page. Sound on/off is in the footer.`;
const FAQ=[
 [/mic|microphone|speak|say|hear me|listen|voice input/i,'Tap the mic, then say the whole word. It listens for up to a minute and stops once it hears the right word. Use Chrome, Edge or Safari and press Allow when it asks for the microphone. If it still won\'t work, Lisa can press "Read it right" or "Guessed it".'],
 [/guess|guardbot|alarm|slow.?down|meter/i,'GuardBot only calls a guess when you read a word out loud and say the wrong word, or when you tap answers randomly. Keep guessing and the Guess-o-meter turns on Slow-down mode, which locks answers for 2 seconds so you read first.'],
 [/chunk|line|split|cut/i,'Chunk it: draw a line just before the shun ending (tion, ssion), then split the rest into groups of 2 or 3 letters. There is more than one right way: fun | c | tion and func | tion both work.'],
 [/flip|vowel|short|long/i,'Flip it: find the vowel, read the word with the short sound, then the long sound. Pick the one that makes a real word. The yellow "Chunk it · Flip it" button lets you dot the vowel and flip it in any game.'],
 [/magic|silent e|\be\b/i,'Magic E: read the short word (hat), add the e, circle the e with the pen, then draw the jump back to the vowel. Now the vowel says its name: hate.'],
 [/bossy|\bar\b|\bor\b|\ber\b|\bir\b|\bur\b/i,'Bossy R: when r comes after a vowel it changes the sound. ar says "ar" (car), or says "or" (fork), and er, ir and ur all say "er" (her, bird, turn).'],
 [/suffix|double|ing|\bed\b|drop/i,'Suffixes: one syllable, one short vowel, one last consonant means double it (hop → hopping). Two consonants or a vowel team means just add it (jump → jumped). A magic e means drop the e (hope → hoping).'],
 [/level|hard|easy|year|placement|start/i,'Chunk It learns your level from every answer. On Auto it picks words to match and moves you from 2 syllables to 3 to 4+. You can redo the quick check from the account menu (top right).'],
 [/game|arcade|minute|time|play/i,'Every arcade game runs for one minute, then it\'s back to reading to earn the next one. Every shot is earned by answering a word.'],
 [/account|log ?in|sign ?up|pin|password|test/i,'In the beta, accounts are saved in this browser on this device. Use the account menu (top right) to switch accounts or log out. The test account has everything unlocked.'],
 [/progress|report|reset|score|xp/i,'Your level, skills, badges and Lisa\'s session report are on the Progress page. You can reset everything at the bottom of that page.'],
 [/sound|mute|audio|quiet/i,'Turn sound on or off with the button in the footer at the bottom of the page.'],
 [/privacy|data|cookie|store|safe/i,'Progress is saved in your browser on this device. There are no ads and no tracking cookies. When you use the mic, your browser\'s speech service turns speech into text. Read the Privacy Policy for the details.'],
 [/bug|broken|error|crash|stuck|not work|doesn.?t work/i,'Sorry about that. Tap "Report a bug" below, say what happened, and send it to the Transcend Learning team.']];
function helpAnswerLocal(q){const hit=FAQ.find(([re])=>re.test(q));return hit?hit[1]:'I\'m not sure about that one yet. Try asking about chunking, flipping the vowel, the mic, Magic E, Bossy R, suffixes, levels or games. If something is broken, tap "Report a bug".'}
function openHelp(tab){let p=$('#helpPanel');if(p){p.remove();return}p=document.createElement('div');p.id='helpPanel';p.className='helppanel';
  p.innerHTML=`<div class="hphead"><b>Help</b><span class="sub">${SAMPLE?'Ask Chunky, the AI helper':'Ask the Chunk It guide'}</span><button class="x" id="hpx" aria-label="Close help">✕</button></div>
   <div class="seg hptabs"><button data-t="ask" aria-pressed="true">Ask a question</button><button data-t="bug" aria-pressed="false">Report a bug</button></div>
   <div id="hpask"><div class="hplog" id="hplog"><div class="hpmsg bot">Hi, I'm Chunky. Ask me anything about Chunk It: chunking, flipping vowels, the mic, games or your account.</div></div>
     <form class="hpform" id="hpform"><input id="hpq" placeholder="Type your question" autocomplete="off" aria-label="Your question"><button class="btn pri">Ask</button></form></div>
   <div id="hpbug" hidden><label>What went wrong?<textarea id="bg_what" rows="3" placeholder="e.g. The mic stopped listening in Read It"></textarea></label><label>What did you expect?<textarea id="bg_exp" rows="2"></textarea></label>
     <label>Your email <span class="sub">(optional, so we can reply)</span><input id="bg_mail" type="email" autocomplete="email"></label>
     <p class="sub">We'll also include the page you're on and your browser, to help fix it. No progress data is sent.</p>
     <div class="row"><button class="btn pri" id="bg_send">Send report</button><button class="btn" id="bg_copy">Copy report</button></div><p class="msg" id="bg_msg"></p></div>`;
  document.body.appendChild(p);$('#hpx').onclick=()=>p.remove();
  const tabs=t=>{p.querySelectorAll('.hptabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));$('#hpask').hidden=t!=='ask';$('#hpbug').hidden=t!=='bug'};p.querySelectorAll('.hptabs button').forEach(b=>b.onclick=()=>tabs(b.dataset.t));if(tab)tabs(tab);
  const log=$('#hplog'),add=(cls,t)=>{const d=document.createElement('div');d.className='hpmsg '+cls;d.textContent=t;log.appendChild(d);log.scrollTop=log.scrollHeight;return d};
  $('#hpform').onsubmit=async e=>{e.preventDefault();const q=$('#hpq').value.trim();if(!q)return;$('#hpq').value='';add('me',q);
    if(SAMPLE){const d=add('bot','Thinking…');try{const r=await SAMPLE([{role:'user',content:`You are Chunky, the friendly help guide inside the Chunk It reading app. Answer in 1 to 3 short, plain sentences for a teenage reader or their tutor. Use Australian spelling. Only answer questions about using the app or the reading skills it teaches; for anything else, say you can only help with Chunk It. If something sounds broken, suggest the "Report a bug" tab.\n\nAbout the app:\n${HELP_GUIDE}\n\nQuestion: ${q}`}],{modelTier:'quick'});d.textContent=(r&&r.text)||helpAnswerLocal(q)}catch(err){d.textContent=helpAnswerLocal(q)}}
    else add('bot',helpAnswerLocal(q))};
  const report=()=>`Chunk It bug report\n\nWhat went wrong:\n${$('#bg_what').value}\n\nExpected:\n${$('#bg_exp').value}\n\nReply to: ${$('#bg_mail').value||'(not given)'}\nPage: ${location.hash||'#home'}\nBrowser: ${navigator.userAgent}\nTime: ${new Date().toISOString()}`;
  $('#bg_copy').onclick=()=>{const t=report();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('#bg_msg').className='msg good';$('#bg_msg').textContent='Copied. Paste it into an email to '+SUPPORT_EMAIL+'.'}).catch(()=>{$('#bg_msg').textContent='Copy didn\'t work here. Email '+SUPPORT_EMAIL+' instead.'})};
  $('#bg_send').onclick=()=>{if(!$('#bg_what').value.trim()){$('#bg_msg').className='msg bad';$('#bg_msg').textContent='Tell us what went wrong first.';return}
    try{const all=JSON.parse(localStorage.getItem('chunkit_bugs')||'[]');all.push({at:Date.now(),what:$('#bg_what').value,page:location.hash});localStorage.setItem('chunkit_bugs',JSON.stringify(all.slice(-20)))}catch(e){}
    const a=document.createElement('a');a.href=`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Chunk It bug report')}&body=${encodeURIComponent(report())}`;a.target='_blank';document.body.appendChild(a);a.click();a.remove();
    $('#bg_msg').className='msg good';$('#bg_msg').innerHTML=`Your email app should open with the report ready to send. If it doesn't, tap <b>Copy report</b> and email it to <b>${SUPPORT_EMAIL}</b>.`}}

// ---------- cookie and storage notice ----------
function cookieNotice(){try{if(localStorage.getItem('chunkit_consent'))return}catch(e){return}
  const c=document.createElement('div');c.className='cookie';c.innerHTML=`<p><b>Cookies and storage.</b> Chunk It saves your progress in this browser so you can pick up where you left off. No ads, no tracking cookies. When you use the mic, your browser's speech service turns speech into text. <a href="#privacy">Privacy Policy</a> · <a href="#terms">Terms</a></p><button class="btn pri" id="ckok">OK</button>`;
  document.body.appendChild(c);$('#ckok').onclick=()=>{try{localStorage.setItem('chunkit_consent',String(Date.now()))}catch(e){}c.remove()}}

// ---------- beta Terms of Use and Privacy Policy ----------
function legalPage(kind){document.body.classList.remove('dark');const upd='1 December 2026';
  const terms=`<h1>Terms of Use</h1><p class="sub">Beta version · last updated ${upd}</p>
   <h2>1. About Chunk It</h2><p>Chunk It is a reading practice app made by Transcend Learning and Raff HQ ("we", "us"). It is currently in <b>beta</b>: it is still being built and tested, and features may change, break or be removed.</p>
   <h2>2. Who can use it</h2><p>Chunk It is designed for students and their tutors, parents and teachers. If you are under 18, please use it with the permission of a parent, guardian or tutor.</p>
   <h2>3. Accounts</h2><p>In the beta, accounts are created and stored in your web browser on your device. They are not stored on our servers, so clearing your browser data or changing devices will remove them. The shared test account can be used by anyone with the link. Don't put sensitive personal information in a profile name.</p>
   <h2>4. Using Chunk It properly</h2><p>Use Chunk It for learning. Don't try to break, copy or misuse the app or its content, and be respectful in any reports or messages you send us.</p>
   <h2>5. Our content</h2><p>The lessons, stories, games, images and design are owned by or licensed to Transcend Learning and Raff HQ. Some images were created with AI tools. You may use Chunk It for personal and tutoring use; please ask before copying or sharing its content elsewhere.</p>
   <h2>6. Education, not a diagnosis</h2><p>Chunk It supports reading practice. It is not an assessment, diagnosis or replacement for a qualified teacher, tutor or specialist. Levels and "guess detection" are estimates and can be wrong.</p>
   <h2>7. No guarantees</h2><p>Because Chunk It is in beta and free to use, it is provided "as is". To the extent the law allows, we don't guarantee it will always be available, error-free or suitable for a particular purpose. Nothing in these terms limits your rights under the Australian Consumer Law.</p>
   <h2>8. Changes</h2><p>We may update these terms as Chunk It develops. We'll update the date at the top when we do.</p>
   <h2>9. Contact</h2><p>Questions or problems: <b>${SUPPORT_EMAIL}</b>, or use Help → Report a bug.</p>`;
  const priv=`<h1>Privacy Policy</h1><p class="sub">Beta version · last updated ${upd}</p>
   <h2>The short version</h2><p>Chunk It keeps your progress <b>in your own browser</b>. We don't run ads, we don't use tracking cookies and we don't sell anything about you.</p>
   <h2>What is stored, and where</h2><p>When you create an account, your first name or nickname, year level, optional PIN, and your learning progress (levels, answers, scores, badges and session reports) are saved in your browser's local storage on your device. This information stays on your device. You can delete it at any time from Progress → Reset all progress, or by clearing your browser's site data.</p>
   <h2>Microphone and speech</h2><p>If you tap the mic, your browser asks permission to use the microphone. Your speech is turned into text by the speech service built into your browser or device (for example Google in Chrome and Apple in Safari), under that provider's own privacy terms. Inside the Claude app, Claude's dictation is used instead. Chunk It only receives the words, not the recording, and only uses them to check the word you read.</p>
   <h2>Voice and help</h2><p>Words are read aloud using your device's voice, or Claude's voice inside the Claude app. Help questions are answered by a built-in guide, or by Claude inside the Claude app.</p>
   <h2>Bug reports</h2><p>If you send a bug report, it is sent by email from your own email app to ${SUPPORT_EMAIL}. It includes what you write, the page you were on and your browser type, and your email address if you add it. We use it only to fix problems and reply to you.</p>
   <h2>Hosting</h2><p>The public beta is hosted on GitHub Pages. Like any website host, GitHub may log basic technical information (such as IP addresses) to keep the service secure. Fonts are loaded from Google Fonts.</p>
   <h2>Children</h2><p>Chunk It is used by school-aged students. We ask that students under 18 use it with a parent, guardian or tutor's permission, and we don't collect personal information on our servers.</p>
   <h2>Your rights</h2><p>We aim to handle personal information in line with the Australian Privacy Principles under the Privacy Act 1988 (Cth). To ask a question or make a complaint, contact <b>${SUPPORT_EMAIL}</b>.</p>
   <h2>Cookies</h2><p>Chunk It doesn't set advertising or tracking cookies. It uses your browser's local storage to remember your progress, your account and whether you've seen the cookie notice.</p>`;
  view.innerHTML=`<div class="enter legal"><div class="draftnote">Draft for the beta. Please have these reviewed by a lawyer before a full launch.</div>${kind==='terms'?terms:priv}<div class="row" style="margin-top:28px"><a class="btn" href="#${kind==='terms'?'privacy':'terms'}">${kind==='terms'?'Privacy Policy':'Terms of Use'}</a><a class="btn pri" href="#home">Back to Chunk It</a></div></div>`}
