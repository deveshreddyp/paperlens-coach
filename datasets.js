// Load local benchmark files only. Raw data is not bundled.
const fs=require('node:fs'), assert=require('node:assert/strict')
function lines(p){return fs.readFileSync(p,'utf8').trimEnd().split(/\r?\n/)}
function wiki(path){
 const data=lines(path), groups=new Map()
 const full=data[0].startsWith('QuestionID\t')
 if(full)data.shift()
 for(const line of data){
  const t=line.split('\t')
  const [id,q,doc,,,s,y]=full?t:[t[1],t[1],t[1],null,null,t[2],t[0]]
  assert.ok(q&&s&&/^[01]$/.test(y))
  if(!groups.has(id))groups.set(id,{q,doc,ss:[],gold:[]})
  const g=groups.get(id)
  assert.equal(g.q,q)
  if(y==='1')g.gold.push(g.ss.length)
  g.ss.push(s)
 }
 return [...groups.values()]
}
function sci(dir,split){
 const corpus=new Map(lines(dir+'/corpus.jsonl').map(l=>{const d=JSON.parse(l);return [String(d.doc_id),d.abstract]}))
 const pairs=[]
 for(const l of lines(dir+'/claims_'+split+'.jsonl')){
  const c=JSON.parse(l)
  const docs=Object.keys(c.evidence)
  for(const doc of docs.length?docs:c.cited_doc_ids.map(String)){
   const sets=(c.evidence[doc]||[]).map(r=>r.sentences)
   const ss=corpus.get(doc)
   const gold=[...new Set(sets.flat())]
   assert.ok(ss&&gold.every(i=>i>=0&&i<ss.length))
   pairs.push({q:c.claim,doc,ss,gold,sets})
  }
 }
 return pairs
}
module.exports={wiki,sci}
if(require.main===module){
 const {features}=require('./retrieval')
 const dir=process.argv[2]
 const data={}
 for(const [name,training,excluded] of [
  ['claim',sci(dir,'train'),sci(dir,'dev')],
  ['question',wiki(dir+'/wiki-train.tsv'),wiki(dir+'/wiki-test.tsv').concat(wiki(dir+'/wiki-fresh.tsv'))]
 ]){
  const documents=new Set(excluded.map(g=>g.doc))
  const sentences=new Set(excluded.flatMap(g=>g.ss))
  const queries=new Set(excluded.map(g=>g.q.toLowerCase()))
  const groups=training.filter(g=>!documents.has(g.doc)&&!queries.has(g.q.toLowerCase())&&!g.ss.some(s=>sentences.has(s)))
  data[name]=groups.map(g=>({doc:g.doc,y:g.ss.map((_,i)=>+g.gold.includes(i)),x:features(g.q,g.ss).map(a=>a.base)}))
  console.error(name,groups.length,'groups, excluded',training.length-groups.length)
 }
 console.log(JSON.stringify(data))
}
