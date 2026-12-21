const cases=[
 {answer:1,evidence:0,errors:[0,1,2],why:'The volunteers chose to attend. We cannot isolate the effect of the lab or generalise to all students. Eight points and eight percent are different measures.',model:'At one Bengaluru college, volunteers who attended the optional Python lab averaged eight points more than classmates who skipped it.'},
 {answer:2,evidence:1,errors:[1,2,3],why:'Visits rose by 60, or 30%. One person can visit twice. The library did not measure grades, and exam week itself could explain the rise.',model:'During exam week, the library extended its hours and recorded 30% more visits than the previous week.'},
 {answer:0,evidence:2,errors:[],why:'The claim preserves the group, measurement and time period. A drop from 40 to 30 is 10 minutes. No cause is asserted.',model:'For the 12 routes surveyed, the average wait fell by ten minutes between April and June.'}
]
function grade(x){
 if(!x||!Number.isInteger(x.id)||!cases[x.id]||![0,1,2].includes(x.answer)||![0,1,2].includes(x.evidence)||!Array.isArray(x.errors)||x.errors.length>4||new Set(x.errors).size!==x.errors.length||x.errors.some(i=>![0,1,2,3].includes(i)))throw Error('Invalid response')
 const c=cases[x.id]
 const checks=[x.answer===c.answer,x.evidence===c.evidence,...[0,1,2,3].map(i=>x.errors.includes(i)===c.errors.includes(i))]
 return {...c,checks,score:checks.filter(Boolean).length}
}
if(typeof module!=='undefined') module.exports={grade}

// title, claim, evidence, context, verdict, changes, explanation, revision
const bank=[
['Solar rooftops','Every home in India saved 20% on electricity.','Twenty homes in Mysuru reported an average 20% bill reduction.','All twenty homes had rooftop solar.',1,[0],'The sample covers one city. An average does not describe every household.','The 20 Mysuru homes reported a 20% average bill reduction.'],
['The study playlist','Music caused higher test scores.','Students who chose music averaged 76 points, compared with 71 for those choosing silence.','Both groups took the same exam.',1,[1],'Self-selection leaves prior ability and study habits uncontrolled.','Students choosing music averaged five points more on this test.'],
['The recycling drive','The recycling rate increased by 15%.','Recycling rose from 30% to 45% of campus waste.','Waste was weighed weekly.',1,[2],'The difference is 15 percentage points. Relative growth is 15 divided by 30, or 50%.','The campus recycling rate rose by 15 percentage points.'],
['The reading app','Reading comprehension doubled.','Weekly app opens doubled from 600 to 1,200.','The app offers short stories.',2,[3],'App opens measure use. No comprehension test is reported.','Weekly opens doubled to 1,200.'],
['Rain gauges','Average rainfall at the four stations fell by 12 mm.','Across four stations, mean rainfall fell from 82 mm to 70 mm.','Readings were collected in July.',0,[],'Both the group and the absolute difference match.','The four stations recorded 12 mm less rainfall on average.'],
['Free transport','Free passes made all university students attend more classes.','At one campus, students who requested free passes had higher attendance than those who did not.','Passes were offered in August.',1,[0,1],'Applicants chose to participate and the sample covers one campus.','Pass applicants at this campus had higher attendance than non-applicants.'],
['The repair café','The workshop prevented 90 kg of landfill waste.','Volunteers accepted 90 kg of devices for inspection.','The event lasted one afternoon.',2,[1,3],'Intake weight cannot establish how much waste the workshop prevented.','Volunteers accepted 90 kg of devices for inspection.'],
['The translation test','The translator works equally well in all languages.','The model translated 90% of the Kannada test sentences correctly.','Two reviewers checked the output.',2,[0],'A single language test cannot establish performance parity across languages.','Reviewers marked 90% of the Kannada test sentences correct.'],
['Battery life','Battery runtime improved by 25%.','The same device ran for ten hours after the update and eight hours before it.','Screen brightness was fixed.',0,[],'Two extra hours divided by the original eight gives 25%. The claim does not assign a cause.','Measured runtime increased from eight hours to ten.'],
['Market prices','The median price was ₹500.','The arithmetic mean of the five prices was ₹500.','Five vendors provided quotes.',2,[2],'A mean is not a median. The middle quote is unknown.','The five quotes averaged ₹500.'],
['A cleaner lake','The campaign reduced pollution.','Monthly litter reports fell after the campaign began.','A voluntary reporting form was used.',2,[1,3],'Reporting activity is not a direct pollution measurement. Timing does not prove impact.','Residents filed fewer litter reports after the campaign began.'],
['The science fair','At least 60 different students visited the booth.','The counter recorded 60 entries, including repeat visits.','One volunteer operated the counter.',2,[3],'An entry count includes returning people. It cannot establish the unique headcount claimed.','The booth recorded 60 entries including repeat visits.'],
['A shorter queue','All commuters waited three minutes less.','Mean wait at two metro stations fell from nine minutes to six.','Measurements were taken at rush hour.',1,[0],'An average at two stations cannot show the experience of every commuter.','During rush hour at two stations the mean wait fell by three minutes.'],
['The tutoring trial','The tutored group averaged four points more on the final quiz.','The tutored group averaged 18 points and the comparison group averaged 14 points.','The quiz was worth 20 points.',0,[],'Both means refer to the same quiz. The difference is four points.','The two groups averaged 18 and 14 points respectively.'],
['A new checkout','The new checkout caused orders to rise by 40%.','Orders rose from 100 to 140 after the checkout changed during a holiday sale.','Both periods lasted seven days.',1,[1],'The arithmetic is correct, but the holiday sale is a competing explanation.','Orders increased 40% during the week of the redesign and sale.']
]
const extraLessons=bank.map(([title,claim,fact,context,answer,errors,why,model],i)=>{
 const evidence=(i*5+1)%3
 const sentences=[context,['The team filed its report on Monday.','The summary was published online.','The research group used a shared log.'][Math.floor(i/3)%3]]
 sentences.splice(evidence,0,fact)
 cases.push({answer,evidence,errors,why,model})
 return [title,claim,sentences]
})
const skills=['Verdict','Evidence','Population','Causality','Quantities','Outcomes']
function recommend(rows){
 const recent=rows.slice(-12)
 const miss=skills.map((_,j)=>recent.filter(r=>!r.checks[j]).length)
 const seen=cases.map((_,i)=>rows.filter(r=>r.id===i).length)
 const rank=cases.map((c,i)=>({i,value:(c.errors.reduce((s,j)=>s+miss[j+2],0)+miss[0]*(c.answer===1)+miss[1])/(1+seen[i])-seen[i]*2-(recent.slice(-3).some(r=>r.id===i)?100:0)}))
 return rank.slice(3).sort((a,b)=>b.value-a.value||a.i-b.i).slice(0,3).map(x=>x.i)
}
// Keep the original source offsets so writers can inspect the surrounding text.
const rankTools=typeof module==='undefined'?retrieval:require('./retrieval')
const learned=typeof module==='undefined'?rankingWeights:require('./weights')
function splitText(text){
 const chunks=[]
 let start=0
 function emit(end){
  const raw=text.slice(start,end),s=raw.trim()
  if(s)chunks.push({s,start:start+raw.indexOf(s)})
 }
 for(const m of text.matchAll(/\n+|(?<=[.!?])[^\S\n]+/g)){
  if(!m[0].includes('\n')&&/(?:\b(?:e\.g|i\.e|dr|prof|mr|mrs|fig|vs|et al)|\b[A-Z])\.$/i.test(text.slice(Math.max(0,m.index-12),m.index)))continue
  emit(m.index)
  start=m.index+m[0].length
 }
 emit(text.length)
 return chunks
}
function inspect(source,claim){
 const chunks=splitText(source)
 const question=rankTools.isQuestion(claim)
 const model=question?learned.question:learned.claim
 const rows=rankTools.features(claim,chunks.map(c=>c.s))
 const short=!question&&rows.length<=4
 const quantitative=rankTools.quantitative.test(claim)
 // Short passages can express duration as a time unit, or change a noun into a verb.
 if(short){
  const query=rankTools.tokens(claim)
  const prefix=w=>w.length>=7?w.slice(0,6):w
  const forms=new Set(query.map(prefix))
  for(const r of rows){
   const cognate=r.words.some(w=>forms.has(prefix(w))&&w.length>=7)
   const duration=/\b(?:duration|runtime|lifetime|longevity)\b/i.test(claim)&&/\b(?:seconds?|minutes?|hours?|days?|years?)\b/i.test(r.s)
   if(!r.topic&&(cognate||duration)){r.topic=1;r.related=Math.max(1,r.related)}
  }
 }
 const topical=rows.some(r=>r.topic>0)
 const candidates=[]
 for(const a of rows){
  const {s,i,topic,related,aim,result,hasNum,matches}=a
  const comparison=/\b(?:from|versus|vs|compared|between|averaged|higher|lower|fell|rose|went|followed)\b/i.test(s)
  const indirect=!topic&&topical&&quantitative&&hasNum&&comparison&&!aim&&short
  const strength=short?
   Math.min(related,4)+.4*Math.min(matches.length,3)+.4*topic+(result?1.9:0)+
   (quantitative&&hasNum?1.65:0)+(comparison&&hasNum?1.65:0)+(a.numeric ? .75 : 0)-(aim?6:0)
   :rankTools.predict(model.trees,a.base)
  if(!topical||short&&!topic&&!indirect)continue
  const reasons=[]
  if(topic)reasons.push(matches.length?'shared terms':'related wording')
  if(result)reasons.push('result language')
  if(hasNum&&quantitative)reasons.push('quantities to check')
  if(aim)reasons.push('possible aim or prediction')
  if(!topic)reasons.push('context only')
  const preference=short?0:a.base.reduce((total,v,k)=>total+v*model.pair[k],0)
  const objective=!question&&!short&&/^(?:objective|purpose|aims?)\b|\b(?:aimed to|hypothesized that|test whether|designed to)\b/i.test(s)
  candidates.push({s,i,start:chunks[i].start,matches,related:topic?related:0,indirect:!topic,
   strength:strength+.75*preference-(objective?3:0),confidence:strength,weak:!topic||aim||(!short&&strength<1),reasons})
 }
 candidates.sort((a,b)=>b.strength-a.strength||a.i-b.i)
 if(!short&&!candidates.some(a=>a.confidence>=model.cutoff))candidates.length=0
 const best=candidates[0]||{s:'',matches:[],related:0},warnings=[]
 const keys=new Set(rankTools.tokens(claim))
 const rules=[[/\b(all|every|everyone|always|never|universally)\b/gi,'Scope · Does the sample cover everyone named?'],[/\b(causes?|caused|raises?|leads? to|prevents?|guarantees?|results? in|makes?|improves?|boosts?|ensures?)\b/gi,'Causality · What rules out other explanations?'],[/\d+(?:\.\d+)?%?/g,'Units · Check the denominator, baseline and units.'],[/\b(no|not|none|without|never|cannot)\b/gi,'Direction · Does the passage support this negative statement?']]
 for(const [pattern,tip] of rules){const hits=claim.match(pattern);if(hits)warnings.push({hits,tip})}
 const present=new Set(rankTools.tokens(best.s))
 const novel=[...keys].filter(w=>!present.has(w)).slice(0,8)
 return {best,warnings,novel,alternatives:candidates.slice(1,3)}
}
if(typeof module!=='undefined')Object.assign(module.exports,{recommend,inspect,cases,extraLessons})
