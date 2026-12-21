// External diagnostic only. Supply the original seven-column WikiQA-test.tsv.
// No dataset text or labels are distributed with PaperLens.
const fs=require('node:fs')
const {inspect}=require('./scoring')
const assert=require('node:assert/strict')
const lines=fs.readFileSync(process.argv[2],'utf8').trimEnd().split(/\r?\n/)
const groups=new Map()
assert.match(lines.shift(),/QuestionID\tQuestion\tDocumentID/)
for(const line of lines){
 const [id,q,doc,title,sid,s,label]=line.split('\t')
 assert.ok(id && s && /^[01]$/.test(label))
 if(!groups.has(id))groups.set(id,{q,rows:[]})
 const item=groups.get(id)
 assert.equal(item.q,q)
 item.rows.push({s,label:+label})
}
let any=0,hit=0,top3=0,lead=0,zero=0,abstain=0,flat=0,onlyLead=0,onlyTool=0,lead3=0,ambiguous=0
for(const {q,rows} of groups.values()){
 const {best,alternatives}=inspect(rows.map(x=>x.s).join('\n'),q)
 const chosen=best.matches.length||best.related||best.indirect?[best,...alternatives]:[]
 if(!rows.some(x=>x.label)){zero++;abstain+=+!chosen.length;continue}
 any++
 // A fragment only counts if it maps unambiguously to a single candidate.
 const flags=chosen.map(x=>{
  const target=rows.filter(r=>r.s.split(/(?<=[.!?])\s+/).includes(x.s))
  if(target.length!==1){ambiguous++;return false}
  return !!target[0].label
 })
 lead+=rows[0].label;lead3+=+rows.slice(0,3).some(r=>r.label)
 hit+=+!!flags[0]
 top3+=+flags.some(Boolean)
 onlyLead+=+(rows[0].label&&!flags[0])
 onlyTool+=+(!rows[0].label&&!!flags[0])
 flat+=rows.reduce((n,r)=>n+r.label,0)/rows.length
}
console.log({questions:groups.size,pairs:lines.length,answerable:any,top1:hit,top3,firstSentence:lead,firstThree:lead3,onlyLead,onlyTool,randomExpectedHits:+flat.toFixed(2),ambiguousFragments:ambiguous,noLabelledAnswer:zero,abstain,noAnswerWithSuggestion:zero-abstain})
