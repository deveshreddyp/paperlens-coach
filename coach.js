const tips=['Compare the entire sentence with the source. Is part of it still defensible?','Look at the gold sentence. It contains the measurement or comparison you need.','Check whether the claim expands the population beyond the sample.','Separate a difference between groups from the effect of an intervention.','Check points, percentages, denominators and averages.','Check whether the source measured the outcome the claim names.']
const key='paperlens.practice.v2'
const valid=r=>r&&Number.isInteger(r.id)&&!!cases[r.id]&&Array.isArray(r.checks)&&r.checks.length===6&&r.checks.every(b=>typeof b==='boolean')
let historyRows=[],persistent=true,imports=[]
try{const items=JSON.parse(localStorage.getItem(key)||'[]');historyRows=items.filter(valid).slice(-300)}catch{persistent=false}
function remember(id,checks){
 historyRows=[...historyRows,{id,checks}].slice(-300)
 try{localStorage.setItem(key,JSON.stringify(historyRows))}catch{persistent=false}
}
const names=['Practice','Case library','Check a claim','My progress','Faculty','Pilot','Evidence switch']
const counts=rows=>skills.map((_,i)=>rows.reduce((n,r)=>n+Number(r.checks[i]),0))
function reasonForSet(){
 if(!historyRows.length)return 'Start with three new examples. Later rounds use your last 12 attempts.'
 const recent=historyRows.slice(-12), totals=counts(recent)
 return Math.min(...totals)===recent.length?'All recent checks matched. Try a new mix.':'Focus on '+skills[totals.indexOf(Math.min(...totals))].toLowerCase()+'. The next round favours previously missed categories and less familiar cases.'
}
function startSet(set){
 if(busy)return
 if((results.length||$('#draft')?.value||$('#reason')?.value)&&!confirm('Start a different round? Unsaved writing will be cleared.'))return
 queue=set;results=[];pos=0;render();showTab(0)
}
function bars(rows){
 if(!rows.length)return '<p>Complete a case to see results here.</p>'
 return diagnostics(rows)+counts(rows).map((n,i)=>'<div class="metric"><div class="row"><b>'+skills[i]+'</b><span>'+n+' / '+rows.length+' correct</span></div><progress aria-label="'+skills[i]+'" max="'+rows.length+'" value="'+n+'"></progress></div>').join('')
}
function showTab(index){
 const o=$('#other')
 $('#lab').hidden=index!==0;$('#custom').hidden=index!==2;o.hidden=index===0||index===2
 $('#tabs').innerHTML=names.map((n,i)=>'<button data-tab="'+i+'" class="'+(i===index?'active':'')+'" '+(i===index?'aria-current="page"':'')+'>'+n+'</button>').join('')
 window.scrollTo(0,0)
 if(index===1){
 o.innerHTML='<span class="tag">18 fictional cases · 6 rounds</span><h1>Choose your next challenge</h1><p>'+reasonForSet()+'</p><button class="primary" id="smart">Start a recommended round →</button><div class="tiles">'+lessons.map(([title],i)=>'<button data-round="'+Math.floor(i/3)+'"><small class="tag">Round '+(1+Math.floor(i/3))+' · '+(historyRows.some(r=>r.id===i)?'Tried':'New')+'</small>'+title+'</button>').join('')+'</div><p>Each tile opens the selected case first. In round 1, choose The optional lab for guidance or either other case for a two-case independent round.</p>'
 o.querySelectorAll('[data-round]').forEach((b,i)=>b.onclick=()=>{const a=3*Number(b.dataset.round)
  const round=a===0&&i!==0?[1,2]:[a,a+1,a+2]
  startSet([i,...round.filter(j=>j!==i)])})
 $('#smart').onclick=()=>startSet(recommend(historyRows))
 }
 if(index===3){
 const last=historyRows.slice(-12)
 o.innerHTML='<span class="tag">This browser · '+(persistent?'Last 300 attempts':'Temporary session')+'</span><h1>My progress</h1><div class="grid"><section><h2>'+new Set(historyRows.map(r=>r.id)).size+' of 18 cases tried</h2>'+bars(historyRows)+'<p class="note">Includes guided and repeated attempts. Each skill counts one decision per attempt.</p></section><section class="soft"><h2>Next practice</h2><p>'+reasonForSet()+'</p><button class="primary" id="smart">Start three cases →</button><h3>Recent attempts</h3>'+last.reverse().map(r=>'<p>'+lessons[r.id][0]+' · '+r.checks.filter(Boolean).length+'/6</p>').join('')+'</section></div><p>Export contains case IDs and check results only. Share voluntarily. Clear history on shared devices.</p><div class="row"><button id="export">Export scores</button><button id="clear">Clear saved scores</button></div>'
 $('#smart').onclick=()=>startSet(recommend(historyRows))
 $('#export').disabled=!historyRows.length
 $('#export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'paperlens-v1',rows:historyRows.map(({id,checks})=>({id,checks}))})],{type:'application/json'}));a.download='paperlens-scores.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 $('#clear').onclick=()=>{if(confirm('Clear all saved scores in this browser?')){historyRows=[];try{localStorage.removeItem(key)}catch{}showTab(3)}}
 }
 if(index===4)faculty()
 if(index===5)o.innerHTML='<span class="tag">Proposed classroom pilot · No results yet</span><h1>Did the lesson transfer?</h1><section><h2>One week, two groups</h2><p>Invite 40 volunteers with instructor approval. Explain that opting out will not affect grades. Keep identities outside the app. Give everyone the same unseen baseline exercise.</p><ol><li>Randomly assign 20 students to guided revision and 20 to equal-time worked examples.</li><li>Use the first practice case for instruction. Do not expose either group to the follow-up items.</li><li>One week later, give two new passages on paper without hints. Alternate passage order.</li><li>Two reviewers unaware of group assignment score population, quantity, causal restraint and evidence justification, one point each.</li></ol><h2>Before looking at results</h2><p>Compare the groups’ average changes from baseline on the four-point rubric. Report missing responses, reviewer disagreement and time spent. A half-point advantage would justify testing at a larger scale. The six app checks measure practice decisions separately.</p><p>Keep passages and writing local. Only share score exports with consent. These practice scores alone cannot establish learning gains.</p></section>'
 if(index===5){classDemo();planningPanel();retrievalNotes()}
 if(index===6)switchLab()
}
$('#tabs').onclick=e=>{if(e.target.dataset.tab!==undefined)showTab(+e.target.dataset.tab)}
function faculty(){
 $('#other').innerHTML='<span class="tag">Faculty · Local analysis</span><h1>Where did writers struggle?</h1><section><label for="files">Import voluntary PaperLens score exports</label><p>Choose up to 60 JSON files together. New selections replace the previous set. Files stay in this tab. Use one export per student. Repeated attempts count separately.</p><input type="file" id="files" multiple accept=".json"><p role="status" id="status"></p><button id="remove">Remove imports</button></section><div id="stats"></div>'
 function display(){
 const rows=imports.flat(),totals=counts(rows),worst=totals.indexOf(Math.min(...totals))
 $('#stats').innerHTML=rows.length?'<div class="grid"><section><h2>'+imports.length+' files · '+rows.length+' attempts</h2>'+bars(rows)+'</section><section class="soft"><h2>Teaching focus</h2><p>'+(totals[worst]===rows.length?'All decisions matched. Try a fresh passage.':skills[worst]+' · '+(rows.length-totals[worst])+' missed. '+tips[worst])+'</p><h3>Cases with most missed checks</h3>'+lessons.map(([title],i)=>[title,rows.filter(r=>r.id===i).reduce((n,r)=>n+r.checks.filter(v=>!v).length,0)]).filter(a=>a[1]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(a=>'<p>'+a[0]+' · '+a[1]+'</p>').join('')+'</section></div>':'<p>No imported scores. This dashboard contains no sample students.</p>'
 }
 display()
 $('#remove').onclick=()=>{imports=[];faculty()}
 $('#files').onchange=async e=>{
 const input=e.target,files=[...input.files],next=[];input.disabled=true
 for(const f of files.slice(0,60))try{if(f.size>100000)continue;const data=JSON.parse(await f.text());if(data.format==='paperlens-v1'&&Array.isArray(data.rows)&&data.rows.length&&data.rows.length<=300&&data.rows.every(valid))next.push(data.rows.map(({id,checks})=>({id,checks})))}catch{}
 if(!input.isConnected)return
 imports=next;input.disabled=false;$('#status').textContent=next.length+' files accepted, '+(files.length-next.length)+' skipped.';display()
 }
}
$('#custom').innerHTML=`<span class="tag">Private workspace · English text</span><h1>Check a claim</h1><p>Paste a source and a claim or question. PaperLens ranks up to three passages on your device. Check them against the full text before you decide.</p><div class="grid"><section><label for="sourceText">Source excerpt</label><textarea id="sourceText" maxlength="16000" placeholder="Paste up to 16,000 characters"></textarea><label for="claimText">Claim or question</label><textarea id="claimText" maxlength="900" placeholder="What do you think the source shows?"></textarea><button id="scan" class="primary">Find evidence →</button><div class="choices" style="margin-top:12px"><button id="example">Load example</button><button id="abstract">Try an abstract</button><button id="wipe">Clear text</button></div></section><section id="findings" aria-live="polite" class="soft"><h2>Reading notes</h2>Check which words overlap, what the claim adds and whether the units agree.</section></div>`
// Working text stays in this tab. Changing a source invalidates its evidence,
// but must not silently discard the student's draft.
let workingDraft='',workingReason=''
function hasNotes(){return Boolean(workingDraft.trim()||workingReason.trim())}
function clearWork(){workingDraft='';workingReason=''}
function highlight(el,s,hits){
 const match=new Set(hits.map(w=>w.toLowerCase()))
 for(const part of s.split(/([\p{L}]+|\d+(?:\.\d+)?%?)/gu)){
 const node=document.createElement(match.has(part.toLowerCase())?'mark':'span')
 node.textContent=part;el.append(node)
 }
}
$('#scan').onclick=()=>{
 const source=$('#sourceText').value,claim=$('#claimText').value.trim(),o=$('#findings')
 if(!source.trim()||!claim){o.textContent='Enter both a source and a claim.';return}
 const {best,warnings,novel,alternatives}=inspect(source,claim)
 o.innerHTML='<small class="tag">Reading suggestions · verify in context</small><div id="suggestions"></div><h2>What does the source establish?</h2><p>Look at the full excerpt before deciding. A match can contradict the claim or leave the issue open.</p><div class="choices" id="readingChoice"><button>Supports</button><button>Contradicts</button><button>Insufficient evidence</button></div><p id="reflection" role="status"></p><h2>Review your claim</h2><p id="marked"></p><p id="newWords"></p><ul>'+warnings.map(w=>'<li>'+w.tip+'</li>').join('')+'</ul><p>Could the same evidence support a different explanation? Check context in the full passage.</p><label for="rewrite">Revise in your own words</label><textarea id="rewrite"></textarea>'
 const decisions=[...o.querySelectorAll('#readingChoice button')]
 decisions.forEach((b,i)=>{b.setAttribute('aria-pressed','false');b.onclick=()=>{
  decisions.forEach(x=>x.setAttribute('aria-pressed',x===b))
  $('#reflection').textContent=['Quote the words that establish the group, outcome and amount. Narrow your claim if any part is missing.','Identify the exact conflict. Missing evidence alone does not establish the opposite.','Name the missing measurement or comparison. Revise the claim to describe only what was measured.'][i]
 }})
 const list=$('#suggestions')
 const pinned=new Map()
 const revision=$('#rewrite')
 revision.value=workingDraft
 revision.oninput=()=>{workingDraft=revision.value}
 const notes=document.createElement('div')
 notes.innerHTML='<label for="editReason">What changed, and why?</label><textarea id="editReason" placeholder="Which words in the source changed your mind?"></textarea><p class="note" id="pinCount" role="status"></p><button id="takeNote" class="primary">Download evidence note</button><p class="note" id="noteStatus" role="status">Stays in this tab until you download or clear it. The file includes pinned quotes.</p>'
 o.append(notes)
 $('#editReason').value=workingReason
 $('#editReason').oninput=e=>{workingReason=e.target.value}
 function countPins(){
  $('#pinCount').textContent=pinned.size ? 'Evidence pinned · '+[...pinned.keys()].sort((a,b)=>a-b).map(n=>'sentence '+n).join(', ') : 'No quotes pinned. You can record a missing result without choosing a sentence.'
 }
 countPins()
 $('#takeNote').onclick=()=>{
  const verdict=decisions.find(b=>b.getAttribute('aria-pressed')==='true')
  if(!verdict||!workingReason.trim()||(!pinned.size&&verdict!==decisions[2])){
   $('#noteStatus').textContent='Choose a verdict and explain it. For support or contradiction, pin at least one sentence above.'
   return
  }
  const note=['PaperLens · My reading','Claim: '+claim,'My verdict: '+verdict.textContent,
    ...[...pinned].sort(([a],[b])=>a-b).map(([n,q])=>'Sentence '+n+': '+q),
    'My revision: '+(workingDraft.trim()||'No revision recorded'),'My reason: '+workingReason.trim(),
    'Verify quotations against the original and add the source citation before sharing.'].join('\n\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([note],{type:'text/plain;charset=utf-8'}))
  a.download='PaperLens-evidence.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
  $('#noteStatus').textContent='Download requested. Add the original citation to your note.'
 }

 if(!best.s){
  list.innerHTML='<p id="match"><b>No clear match.</b> The evidence may be missing or phrased differently. Check the original passage, especially the reported results.</p>'
 }else{
  for(const [rank,a] of [best,...alternatives].entries()){
   const block=document.createElement('div')
   block.className='passage'
   const label=document.createElement('small')
   label.textContent=(rank?'Alternative '+rank:'First suggestion')+' · sentence '+(a.i+1)
   const line=document.createElement('p')
   if(!rank)line.id='match'
   highlight(line,a.s,a.matches)
   const cues=document.createElement('p')
   cues.className='note'
   cues.textContent='Reading cues · '+a.reasons.join(' · ')
   const jump=document.createElement('button')
   jump.textContent='Show in source'
   jump.setAttribute('aria-label','Show sentence '+(a.i+1)+' in source')
   jump.onclick=()=>{
    const text=$('#sourceText')
    text.focus()
    text.setSelectionRange(a.start,a.start+a.s.length)
    text.scrollIntoView({block:'center'})
    // Some mobile browsers keep a selected sentence outside the visible area.
    const copy=text.cloneNode()
    copy.removeAttribute('id')
    Object.assign(copy.style,{position:'absolute',visibility:'hidden',width:text.offsetWidth+'px',height:'1px',minHeight:'0'})
    text.parentNode.append(copy)
    copy.value=source.slice(0,a.start)
    text.scrollTop=Math.max(0,copy.scrollHeight-54)
    copy.remove()
   }
   block.append(label)
   const planned=/\b(?:trial protocol|planned to|will (?:measure|assess|test|evaluate)|study protocol|primary objective|aimed to)\b/i.test(a.s)
   if(a.weak||planned){
    const warning=document.createElement('p')
    warning.className='note warn'
    warning.textContent=planned?'Study plan detected. Look for an observed outcome before treating this sentence as a result.':'Weak match. Check whether the source actually addresses your question.'
    block.append(warning)
   }
   const pin=document.createElement('button')
   pin.textContent='Pin sentence '+(a.i+1)
   pin.style.margin='4px'
   pin.setAttribute('aria-pressed','false')
   pin.onclick=()=>{
    const n=a.i+1
    if(pinned.has(n))pinned.delete(n)
    else pinned.set(n,a.s)
    pin.setAttribute('aria-pressed',String(pinned.has(n)));countPins()
   }
   block.append(line,cues,jump,pin)
   list.append(block)
  }
 }
 highlight($('#marked'),claim,warnings.flatMap(w=>w.hits).flatMap(s=>s.split(' ')))
 $('#newWords').textContent=novel.length?'Terms to verify against the source: '+novel.join(', '):'Shared wording alone does not prove support.'
 o.scrollIntoView({block:'nearest'})
}
$('#example').onclick=()=>{$('#sourceText').value=lessons[0][2].join(' ');$('#claimText').value=lessons[0][1];$('#scan').click()}
$('#abstract').onclick=()=>{
 $('#sourceText').value='BACKGROUND Attendance was low last year. OBJECTIVE We aimed to test whether reminders increased attendance. Students chose whether to enable reminders. Attendance was checked at the door. RESULTS Students opting in had 80% attendance versus 65% among the others. CONCLUSION The groups may have differed in motivation before the study.'
 $('#claimText').value='Enabling reminders increased attendance by 15%.'
 $('#scan').click()
 $('#suggestions').insertAdjacentHTML('afterend','<details><summary>Review this fictional study</summary><p>Compare the two attendance rates. The gap is 15 percentage points. The students chose whether to opt in, so the data alone cannot establish cause. Look at the methods and conclusion alongside the result.</p></details>')
}
// A deliberately tempting match with no outcome. Require a decision before the explanation.
const trap=document.createElement('button')
trap.id='trap';trap.textContent='Try a missing result'
$('#wipe').before(trap)
trap.onclick=()=>{
 $('#sourceText').value='Researchers planned to test whether daily quizzes improve exam scores. They enrolled 60 students in a six-week study. The trial protocol specified a final mathematics exam as the main outcome.'
 $('#claimText').value='Daily quizzes improved exam scores.'
 $('#scan').click()
 const task=document.createElement('p')
 task.className='good'
 task.textContent='Quick challenge · Read the quiz study, then choose a verdict below. Which words justify it?'
 $('#findings').prepend(task)
 const feedback=document.createElement('div')
 feedback.className='good';feedback.setAttribute('role','status');feedback.hidden=true
 $('#reflection').after(feedback)
 document.querySelectorAll('#readingChoice button').forEach((b,i)=>b.addEventListener('click',()=>{
  feedback.hidden=false
  feedback.textContent=['Look again. “Planned to test” tells us the question. Which sentence reports the exam scores?', 'A missing result cannot establish that quizzes failed. Both improvement and no improvement are possible.', 'Exactly. The excerpt reports the plan and sample. A defensible revision is “Researchers planned to test whether daily quizzes improve exam scores.”'][i]
 }))
}
$('#wipe').onclick=()=>{$('#sourceText').value='';$('#claimText').value='';$('#findings').textContent='Workspace cleared.'}
for(const b of [trap,$('#example'),$('#abstract'),$('#wipe')]){
 const action=b.onclick
 b.onclick=()=>{
  if((hasNotes()||$('#sourceText').value.trim()||$('#claimText').value.trim())&&!confirm('Replace this workspace? Download any notes you want to keep first.'))return
  clearWork();action()
 }
}

for(const el of [$('#sourceText'),$('#claimText')])el.oninput=()=>{
 $('#findings').textContent=hasNotes()?'Draft retained. Find evidence again to review your draft and reselect quotes for the edited text.':'Run the check to update your notes.'
}


// Each pair changes one property of the evidence while leaving the claim fixed.
const pairs=[
 ['Cause','The reminders increased attendance.','Students chose whether to receive reminders. Attendance was 80% with reminders and 65% without.','In a large randomised trial with full follow-up, students assigned reminders attended at 80% versus 65% for the control group. The difference was statistically significant.',1,'Assignment matters. In the opt-in study, motivated students could have opted in. Random allocation makes that explanation less likely. The evidence supports a causal effect in the trial setting.'],
 ['Units','The completion rate rose by 10%.','Completion rose from 50% to 55%.','Completion rose from 50% to 60%.',0,'Divide the change by the starting rate. Five points divided by 50 is 10%. Ten points divided by 50 is 20%.'],
 ['Scope','Every surveyed class improved.','Across six surveyed classes, the average mark rose by three points.','Each of the six classes gained at least one point in its average mark.',1,'One class can decline even when the overall average rises. Only a class-by-class statement supports “every”.'],
 ['Outcome','More individual readers used the library.','Loans rose from 80 to 95. The library counted 110 distinct readers, up from 100.','The number of books borrowed rose from 80 to 95. Total visits increased from 100 to 110.',0,'The same reader can visit or borrow repeatedly. Only a distinct reader count answers the claim.']
]
let roundIndex=0,answers=[],swap=false
function switchLab(){
 const o=$('#other')
 if(roundIndex===pairs.length){
 const correct=answers.filter(a=>a.ok).length
 const over=answers.filter(a=>!a.ok&&a.conf===90).length
 const loss=answers.reduce((s,a)=>s+(a.conf/100-Number(a.ok))**2,0)/answers.length
 o.innerHTML='<span class="tag">Evidence switch · Session only</span><h1>'+correct+' / 4 decisions supported</h1><section><h2>Where did confidence outrun evidence?</h2><p>'+over+' high-confidence misses. Your average squared probability error was '+loss.toFixed(3)+' (0 is best). A 90% prediction on a wrong answer costs 0.81. Four answers are too few to assess long-term calibration.</p>'+answers.map((a,i)=>'<p><b>'+pairs[i][0]+' · '+a.conf+'% confident · '+(a.ok?'Correct':'Revisit')+'</b><br>'+pairs[i][5]+'</p>').join('')+'<button id="again">Try the pairs again</button></section>'
 $('#again').onclick=()=>{roundIndex=0;answers=[];swap=Math.random()<.5;switchLab()};return
 }
 const [topic,claim,a,b,key,why]=pairs[roundIndex]
 const shown=swap?[b,a]:[a,b],target=swap?1-key:key
 const prior=answers[roundIndex]
 o.innerHTML='<span class="tag">Evidence switch · '+(roundIndex+1)+' of 4 · Fictional studies</span><h1>Which source supports this claim?</h1><article><blockquote style="margin:0">“'+claim+'”</blockquote></article><div class="tiles">'+shown.map((s,i)=>'<button data-source="'+i+'" aria-pressed="false"><small>Source '+('AB'[i])+'</small>'+s+'</button>').join('')+'</div><section><b>How confident are you in your choice?</b><div class="choices">'+[50,70,90].map(c=>'<button data-conf="'+c+'" aria-pressed="false">'+c+'%</button>').join('')+'</div><button class="primary" id="reveal" disabled>Explain the difference</button><div aria-live="polite" id="expl"></div></section>'
 let pick=prior?.pick, conf=prior?.conf
 const btns=o.querySelectorAll('[data-source],[data-conf]')
 function paint(){
 for(const b of btns)b.setAttribute('aria-pressed',b.dataset.source!==undefined?+b.dataset.source===pick:+b.dataset.conf===conf)
 $('#reveal').disabled=pick===undefined||!conf
 }
 for(const b of btns)b.onclick=()=>{if(b.dataset.source!==undefined)pick=+b.dataset.source;else conf=+b.dataset.conf;paint()}
 function reveal(){
 if(!prior)answers.push({pick,conf,ok:pick===target})
 for(const b of btns)b.disabled=true
 $('#reveal').hidden=true
 $('#expl').innerHTML='<div class="good"><b>'+(pick===target?'Correct':'Look again')+' · Source '+('AB'[target])+' · '+topic+'</b><p>'+why+'</p><button id="nextPair">'+(roundIndex===3?'Review decisions':'Next pair')+' →</button></div>'
 $('#nextPair').onclick=()=>{roundIndex++;swap=Math.random()<.5;switchLab();window.scrollTo(0,0)}
 }
 $('#reveal').onclick=reveal;paint();if(prior)reveal()
}
function planningPanel(){
 $('#other').insertAdjacentHTML('beforeend',`<section class="soft" style="margin-top:18px"><span class="tag">Synthetic planning exercise · No student records</span><h2>How noisy is a small pilot?</h2><p>Choose a hypothetical advantage for guided revision on a four-point rubric. Each row summarises 10,000 simulated trials. This does not measure learning in PaperLens.</p><div class="choices" id="scenario"></div><div id="power" aria-live="polite"></div><details><summary>Assumptions and reproducibility</summary><p>Each student has a baseline probability between 20% and 70%, sampled uniformly. Both groups gain five percentage points per skill. The guided group receives the selected additional advantage divided by four. Four binary skills are sampled independently given ability. One task at baseline, two at follow-up. No attrition or rater error. Approximate intervals use the difference in mean changes ± 2.03 standard errors. These assumptions may be optimistic.</p><a href="https://github.com/deveshreddyp/paperlens-coach/blob/main/simulate.js">Reproduce the simulation</a></details></section>`)
 const data=[[.025,.0963,.2588,.5153],[.0211,.1736,.5493,.8854],[.0234,.3091,.8438,.9949]]
 function set(i){
 $('#scenario').innerHTML=[0,.25,.5,.75].map((v,j)=>'<button data-index="'+j+'" aria-pressed="'+(j===i)+'">'+(j?'+'+v+' points':'No effect')+'</button>').join('')
 $('#power').innerHTML='<p>Share of trials with a positive difference and an approximate 95% interval excluding zero</p>'+[20,50,100].map((n,j)=>'<label>'+n+' per group · '+(100*data[j][i]).toFixed(1)+'%<progress max="1" value="'+data[j][i]+'"></progress></label>').join('')+'<p>With 20 per group, even under no extra benefit, 9.0% of trials reached the half-point threshold. A single observed gain is insufficient evidence.</p>'
 }
 $('#scenario').onclick=e=>{if(e.target.dataset.index!==undefined)set(+e.target.dataset.index)}
 set(2)
}

swap=Math.random()<.5;showTab(0);render()
// Fixed entry points never read a passage or a draft from a URL.
if(location.hash==='#missing'){showTab(2);trap.click();window.scrollTo(0,0)}
if(location.hash==='#switch')showTab(6)
if(location.hash==='#pilot')showTab(5)

function diagnostics(rows){
 const s=classroom.summary(rows)
 const metric=(n,d,p)=>d?n+' of '+d+' ('+p+'%)':'No opportunities in these cases'
 return '<div class="good"><b>Errors caught</b><br>'+metric(s.found,s.needed,s.recall)+'<br><b>False alarms</b><br>'+metric(s.extra,s.absent,s.falseAlarm)+'<p class="note">An error caught is a real change in meaning that was flagged. A false alarm is a flag for a change that was absent. Leaving a box blank can earn points, so check both counts.</p></div>'
}
function classDemo(){
 const box=document.createElement('section')
 box.style.marginTop='18px'
 box.innerHTML='<span class="tag">Simulation only · 40 fictional profiles</span><h2>Can a good score hide missed errors?</h2><p>Replay the same verdicts and evidence choices on 17 independent cases per profile. Change only the way errors are flagged.</p><div class="choices" id="profiles"><button>Mixed responses</button><button>Flag nothing</button><button>Flag everything</button></div><div id="demoResults" aria-live="polite"></div><details><summary>How the simulation works</summary><p>Seed 476. Each profile has a probability drawn uniformly between 50% and 90% for correct verdicts and evidence choices. Mixed responses use that same probability to catch an error and a 10% chance to flag an absent error. The other two strategies override only the flags. These are hypothetical choices. No student records, learning effects or writing scores are involved.</p><a href="https://github.com/deveshreddyp/paperlens-coach/blob/main/classroom.js">Reproduce this test</a></details>'
 $('#other').append(box)
 const buttons=[...box.querySelectorAll('button')]
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(x=>x.setAttribute('aria-pressed',x===b))
  const rows=classroom.simulate(['mixed','blank','all'][i])
  const s=classroom.summary(rows)
  $('#demoResults').innerHTML='<b>'+s.overall+'% of checks correct · '+s.attempts+' simulated attempts</b>'+diagnostics(rows)+'<p>'+['Look at which errors the simulated group missed, even when its overall score seems high.','Every genuine error went undetected. Most of the four possible changes are absent, so blank boxes still earn points.','Every genuine error was caught, but every absent error was also flagged.'][i]+'</p>'
 })
 buttons[1].click()
}

function retrievalNotes(){
 const panel=document.createElement('section')
 panel.style.marginTop='18px'
 panel.innerHTML='<span class="tag">Software evaluation · public examples</span><h2>How often is the right sentence visible?</h2><p>On 209 SciFact claim and abstract pairs with labelled evidence, the first suggestion matched in <b>135 cases</b>. At least one of the first three matched in <b>186 cases</b>. The previous version matched 103 and 170 respectively.</p><p>In 98 of 114 pairs without labelled evidence, the tool still offered a passage. A sentence can share the topic while leaving the claim unanswered.</p><p class="note">These development benchmarks measure sentence selection. A match can support or contradict the claim. Student learning remains untested.</p><a href="https://github.com/deveshreddyp/paperlens-coach#evidence-retrieval">Compare both benchmarks and methods</a>'
 $('#other').append(panel)
}


// A hypothetical comparison, separate from the case score and student data.
function unitExperiment(host){
 host.innerHTML=`<div id="units"><small class="tag">Try it · Points or percent?</small>
 <h2>What would 8% look like?</h2>
 <p>The study gives a gap of eight points but no baseline. Try a hypothetical score out of 100.</p>
 <label for="baseScore">Comparison group average · <span id="baseValue"></span></label>
 <input id="baseScore" type="range" min="20" max="90" value="50" step="5">
 <output for="baseScore" id="mathResult"></output>
 <p class="note">Eight points higher · <strong id="pointsValue"></strong></p>
 <div class="track" aria-hidden="true"><span></span><i></i></div>
 <p class="note">Eight percent higher · <strong id="percentValue"></strong></p>
 <div class="track" aria-hidden="true"><span></span><i></i></div>
 <p class="note">Change the baseline. The point gap stays fixed. The relative difference changes. Neither comparison establishes cause.</p></div>`
 const slider=host.querySelector('input')
 const fmt=n=>String(Number(n.toFixed(2)))
 function draw(){
  const base=Number(slider.value)
  $('#baseValue').textContent=base
  $('#pointsValue').textContent=base+8
  $('#percentValue').textContent=fmt(base*1.08)
  $('#mathResult').textContent='8 ÷ '+base+' × 100 = '+fmt(800/base)+'% higher'
  host.querySelectorAll('.track').forEach((bar,i)=>{
   bar.firstElementChild.style.width=base+'%'
   bar.lastElementChild.style.width=(i?base*0.08:8)+'%'
  })
 }
 slider.oninput=draw
 draw()
}
