// Sentence ranking runs entirely in this browser. No verdicts or external requests.
const retrieval=(()=>{
 const stop=new Set('a an the that and or are for from with this these those was were has had have it can as will by of at be been is in if to on do does did its them their they how which why where when what who whom whose about there than into then during between such most very our some any each his her all every other more no not only also using used show showed found report reported would could may should'.split(' '))
 const wordList=s=>s.toLowerCase().match(/[\p{L}]+|\d+(?:\.\d+)?%?/gu)||[]
 const tokens=s=>wordList(s).filter(w=>w.length>1&&!stop.has(w))
 const numbers='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ')
 const aliases=new Map()
 for(const family of [
 'yield yields harvest harvests harvested output production productivity','sleep slept sleeps sleeping',
 'enrollment enrolment enrolments enrollments enrolled membership members signup signups',
 'wait waited waits waiting delay delays delayed','route routes line lines',
 'rise rises rose rising growth grew increased increase increases gain gains higher',
 'fell fallen fall decreased decrease reduction reduced lower dropped decline declined shortened fewer less',
 'pupils pupil students student learners learner','score scores scored grades grade marks points',
 'tuition fee fees cost costs price prices','revenue earnings income','workforce employees staff workers',
 'recorded counted measured observed','percent percentage','mean average averaged',
 'mortality deaths died death','risk risks likelihood odds','people participants subjects volunteers',
 'efficacy effectiveness effective','inhibits inhibition inhibited suppresses suppression',
 'cause causes caused causing leads','duration time times','energy electricity'
 ]){
  const a=family.split(' ')
  for(const w of a)aliases.set(w,a[0])
 }
 function root(w){
  if(aliases.has(w))return aliases.get(w)
  if(numbers.includes(w))return String(numbers.indexOf(w))
  return w.replace(/%$/,'').replace(/(.{3})ies$/,'$1y').replace(/(.{3}[^s])s$/,'$1').replace(/(.{3})(ing|ed)$/,'$1').replace(/(.{4})e$/,'$1')
 }
 const num=/\d|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|half|double[ds]?|million|billion|thousand)\b/i
 const quantitative=/\d|\b(?:half|double[ds]?|more|higher|fewer|less|most|all|every|twice|average|many|much|long|old|big|far)\b/i
 const tentative=/\b(?:plan(?:s|ned)?|hypothe\w+|propos\w+|aim(?:s|ed)?|target|designed|whether|predict\w+|forecast\w+|expected|hoped|intended|wanted|objective|purpose|tested if)\b/i
 const observation=/\b(?:measured|reported|only|unchanged|observed|recorded|remained|stayed|identical|rose|fell|decreased|increased|averaged|scored|ran|doubled|showed|found|grew|recruited|withdrew|went from|declined|dropped|shortened|results?|difference|significant|compared|versus|associated|gain|loss|conclusions?)\b/i
 const calendar=/\b(?:1\d{3}|20\d\d|\d{1,2}th century|january|february|march|april|may|june|july|august|september|october|november|december)\b/i
 const isQuestion=q=>/^\s*(?:when|where|who|what|which|how|why|whose|whom)\b/i.test(q)||/\?\s*$/.test(q)
 const loc=/\b(?:located|city|town|county|country|near|north|south|east|west|region|capital|situated|based|state|in|at)\b/i
 function features(q,ss){
  const query=tokens(q),exact=new Set(query),roots=new Set(query.map(root)),multi=quantitative.test(q)
  const df=new Map(),n=ss.length
  const list=ss.map((s,i)=>{
   const words=tokens(s),forms=new Set(words.map(root))
   for(const w of forms)df.set(w,(df.get(w)||0)+1)
   return {i,s,words,forms}
  })
  const idf=w=>Math.log((n+1)/((df.get(w)||0)+.5))
  const count=roots.size||1
  const isTime=/^(?:when|what (?:year|date|time))/i.test(q)
  const isLocation=/^(?:where|what (?:city|country|state))/i.test(q)
  for(const a of list){
   const {s,i,words,forms}=a
   const raw=[...new Set(words)].filter(w=>exact.has(w))
   const terms=[...forms].filter(w=>roots.has(w))
   const topic=terms.filter(w=>!/^\d/.test(w)&&!['rise','fell','recorded','mean','percent','duration','cause'].includes(w))
   const weight=terms.reduce((t,w)=>t+idf(w),0)
   const pairs=new Set(query.slice(1).map((w,j)=>root(query[j])+' '+root(w)))
   let pair=0
   for(let k=1;k<words.length;k++)pair+=+pairs.has(root(words[k-1])+' '+root(words[k]))
   const hasNum=num.test(s),result=observation.test(s),aim=tentative.test(s)
   const numeric=terms.filter(w=>/^\d/.test(w)).length
   const date=calendar.test(s)
   const ratio=terms.length/count
   const proper=(s.match(/\b[A-Z][a-z]{2,}\b/g)||[]).length
   const base=[i,i===0,i===n-1,i/Math.max(1,n-1),n,words.length,count,raw.length,
    terms.length,ratio,raw.length/(exact.size||1),weight,weight/count,terms.length/Math.sqrt(1+forms.size),pair,
    numeric,topic.length,hasNum,multi,hasNum&&multi,date,isTime,isTime&&date,isLocation,isLocation&&loc.test(s),
    /^who/i.test(q),/^what/i.test(q),/^how/i.test(q),/^how (?:long|many|old|big|much|far|high)/i.test(q),
    /\b(?:born|founded|began|started|created|built|released|first)\b/i.test(s),
    /\b(is|was|were|are|means|refers|called|known)\b/i.test(s),proper,aim,result,
    /\b(no|not|without|never|none|failed|lack|unrelated)\b/i.test(s),
    /\b(?:p|ci|or|rr|hr|sd)\b|%/i.test(s),/^(?:results?|conclusions?|findings?)\b/i.test(s),
    /^(?:background|objective|purpose|methods?|aims?)\b/i.test(s),
    /\b\d+(?:\.\d+)?%/.test(s),/\b(?:than|compared|versus|vs|from|between)\b/i.test(s),
    /\b(?:we|our|here)\b/i.test(s),/[()]/.test(s),/^[A-Z][a-z]+ (?:is|was|are|were) /i.test(s),
    words.filter(w=>roots.has(root(w))).length, /\b(?:million|thousand|years|months|days|feet|miles|kg|km|percent|hours|minutes|seconds)\b/i.test(s)]
   Object.assign(a,{matches:raw,related:terms.length,topic:topic.length,weight,aim,result,hasNum,numeric,base:base.map(Number)})
  }
  for(const k of [7,8,11,13,14,16,17,20,31,33]){
   let max=0
   for(const a of list)max=Math.max(max,a.base[k])
   for(const a of list)a.base.push(max,a.base[k]-max)
  }
  for(const a of list)a.base.push(list[a.i-1]?.related||0,list[a.i+1]?.related||0)
  // Scientific section cues, lexical variants, and proximity of matching words.
  const grams=s=>{
   const str=s.toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
   const items=new Set()
   for(let k=0;k<=str.length-4;k++)items.add(str.slice(k,k+4))
   return items
  }
  const gramsQ=grams(q)
  const qNums=new Set(q.match(/\d+(?:\.\d+)?/g)||[])
  let section=0
  for(const a of list){
   const {s,i,words,forms}=a
   const heading=s.trimStart().match(/^([A-Z]{3,})(?:\s|:|$)/)?.[1]||''
   const isConclusion=/^(CONCLUSIONS?|INTERPRETATION|DISCUSSION|SUMMARY|SIGNIFICANCE|IMPLICATIONS?)$/.test(heading)
   const isResults=/^(RESULTS?|FINDINGS|OUTCOMES?)$/.test(heading)
   const context=/^(BACKGROUND|PURPOSE|OBJECTIVES?|INTRODUCTION|AIMS?|CONTEXT|DESIGN|METHODS?|MATERIALS?|PARTICIPANTS?|PATIENTS?|SETTING|INTERVENTIONS?|MAIN|DATA|FUNDING|TRIAL)$/.test(heading)
   if(isConclusion||isResults||context)section=isConclusion?2:isResults?1:-1
   const g=grams(s)
   let same=0
   for(const gram of g)if(gramsQ.has(gram))same++
   const nums=s.match(/\d+(?:\.\d+)?/g)||[]
   const locs=words.flatMap((w,j)=>roots.has(root(w))?[j]:[])
   const density=locs.length/(1+(locs[locs.length-1]||0)-(locs[0]||0))
   const score=words.filter(w=>roots.has(root(w))&&df.get(root(w))<=n/2).length
   a.base.push(...[isConclusion,isResults,context,section,heading.length>0,
    same,same/(gramsQ.size||1),same/Math.sqrt((gramsQ.size||1)*(g.size||1)),same/(g.size||1),
    qNums.size,nums.length,nums.filter(w=>qNums.has(w)).length,nums.length>0&&qNums.size>0,density,score,
    /\b(?:suggest\w*|demonstrat\w*|conclude\w*|reveal\w*|indicat\w*|evidence|findings|support\w*|consistent|show\w*)\b/i.test(s),
    /\b(?:ratio|confidence|interval|significant\w*|higher|lower|increase\w*|decrease\w*|reduce\w*|inhibit\w*|affect\w*|effect\w*|correlat\w*|associat\w*)\b/i.test(s),
    /\b(?:analy[sz]ed|evaluated|measured|enrolled|performed|collected|randomi[sz]ed|used|investigated|assessed|examined)\b/i.test(s),
    /\b(?:present|remain\w*|unknown|unclear|little|previous\w*|hypothesis|determine|whether|possible)\b/i.test(s),
    n-i-1,/\b(?:here|thus|therefore|together|overall|our results|these results|we found|we show)\b/i.test(s),
    /\b(?:he|she|it|they|this|these|his|her|in|the)\b/i.test(s.split(' ')[0]),
    /\b(?:by|named|invented|written|played|directed|founded)\b/i.test(s),
    /\b(?:of|in|at|by|from) [A-Z][a-z]+/.test(s),
    /\b(?:was|is|means|refers|are|were)\b/i.test(q)&&/\b(?:was|is|means|refers|are|were)\b/i.test(s),
    /\b(?:name|called|stands?|meaning|means?|define|definition|abbreviation)\b/i.test(q)
   ].map(Number))
  }
  for(const k of [73,75,80,82]){
   let max=0
   for(const a of list)max=Math.max(max,a.base[k])
   for(const a of list)a.base.push(a.base[k]-max)
  }
  return list
 }
 function predict(trees,features){
  let sum=0
  for(let t of trees){
   while(Array.isArray(t))t=features[t[0]]<=t[1]?t[2]:t[3]
   sum+=t
  }
  return sum
 }
 return {features,predict,isQuestion,quantitative,root,tokens}
})()
if(typeof module!=='undefined')module.exports=retrieval
