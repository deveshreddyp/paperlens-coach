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
// Prefer observed comparisons over predictions and study aims. No truth label.
function inspect(source,claim){
 const stems=s=>new Set((s.toLowerCase().match(/[a-z]{4,}/g)||[]).map(w=>w.slice(0,5)))
 const roots=stems(claim)
 const quantitative=/\d|\b(half|double[ds]?|more|higher|fewer|less|most|all|every|twice)\b/i.test(claim)
 const tentative=/\b(plan(s|ned)?|hypothe\w+|propos\w+|aim(s|ed)?|target|designed|whether|predict\w+|forecast\w+|expected|hoped|intended)\b/i
 const observation=/\b(measured|reported|only|unchanged|observed|recorded|remained|stayed|identical|rose|fell|decreased|increased|averaged|scored|ran|doubled|showed|found|grew|recruited)\b/i
 const num=/\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|half|doubled)\b/i
 const words=s=>new Set(s.toLowerCase().match(/[\p{L}]{3,}|\d+(?:\.\d+)?%?/gu)?.filter(w=>!['the','that','and','with','was','were','for','from','this','are','has','had'].includes(w))||[])
 const keys=words(claim)
 const spans=source.split(/(?<=[.!?])\s+|\n+/).filter(s=>s.trim()).map(s=>{
 const matches=[...words(s)].filter(w=>keys.has(w))
 const related=[...stems(s)].filter(w=>roots.has(w)).length
 const strength=Math.min(matches.length,4)+.35*Math.min(related,3)+(observation.test(s)?1.7:0)+(quantitative&&num.test(s)?1.35:0)-(tentative.test(s)?5:0)
 return {s,matches,strength,related}
 }).sort((a,b)=>b.strength-a.strength)
 // Never suggest a completely unrelated sentence on the basis of numbers alone.
 const viable=spans.filter(a=>a.matches.length||a.related)
 // For short extracts a comparison often follows the sentence naming the topic.
 // Label rather than hide such candidates when the terms differ.
 if(quantitative && spans.length<=4){
 for(const a of spans){
 if(!viable.includes(a)&&!tentative.test(a.s)&&num.test(a.s)&&
 (a.s.match(/\d+(?:\.\d+)?|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/gi)||[]).length>=2){
 a.indirect=true;viable.push(a)
 }
 }
 viable.sort((a,b)=>b.strength-a.strength)
 }
 if(viable.length)spans.splice(0,spans.length,...viable)
 if(!spans.length)spans.push({s:'',matches:[],related:0})
 const best=spans[0],warnings=[]
 const rules=[[/\b(all|every|everyone|always|never|universally)\b/gi,'Scope · Does the sample cover everyone named?'],[/\b(causes?|caused|raises?|leads? to|prevents?|guarantees?|results? in|makes?|improves?|boosts?|ensures?)\b/gi,'Causality · What rules out other explanations?'],[/\d+(?:\.\d+)?%?/g,'Units · Check the denominator, baseline and units.'],[/\b(no|not|none|without|never|cannot)\b/gi,'Direction · Does the passage support this negative statement?']]
 for(const [pattern,tip] of rules){const hits=claim.match(pattern);if(hits)warnings.push({hits,tip})}
 const novel=[...keys].filter(w=>!words(best?.s||'').has(w)).slice(0,8)
 return {best,warnings,novel,alternatives:spans.slice(1,3).filter(a=>a.matches.length||a.related)}
}
if(typeof module!=='undefined')Object.assign(module.exports,{recommend,inspect,cases,extraLessons})
