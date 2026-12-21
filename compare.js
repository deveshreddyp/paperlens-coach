// Compare the first one and three visible candidates at fixed cutoffs.
// Usage: node compare.js DATA_DIR [path/to/previous/scoring.js]
const {sci,wiki}=require('./datasets')
const path=require('node:path')
const dir=process.argv[2]
const versions={current:require('./scoring').inspect}
if(process.argv[3])versions.previous=require(path.resolve(process.argv[3])).inspect

function results(groups,inspect){
 let positives=0,top1=0,top3=0,full=0,noEvidence=0,withheld=0,missed=0
 for(const {q,ss,gold,sets} of groups){
  let hits=[]
  if(!inspect) hits=[0,1,2].slice(0,ss.length)
  else{
   const {best,alternatives}=inspect(ss.join('\n'),q)
   const visible=best.matches.length||best.related||best.indirect?[best,...alternatives]:[]
   if(!visible.length)gold.length?missed++:withheld++
   hits=visible.map(item=>{
    // Recover sentence ID from unique source text. Never credit a cross-boundary snippet.
    const indexes=ss.flatMap((s,i)=>item.s&&s.includes(item.s)?[i]:[])
    return indexes.length===1?indexes[0]:-1
   })
  }
  if(!gold.length){noEvidence++;continue}
  positives++
  top1+=+gold.includes(hits[0])
  top3+=+hits.some(i=>gold.includes(i))
  if(sets)full+=+sets.some(r=>r.every(i=>hits.includes(i)))
 }
 return {positives,top1,top3,full:groups[0].sets?full:undefined,missed,noEvidence,withheld}
}
for(const [name,groups] of [['SciFact',sci(dir,'dev')],['WikiQA',wiki(dir+'/wiki-test.tsv')],['Additional WikiQA',wiki(dir+'/wiki-fresh.tsv')]]){
 const out={originalOrder:results(groups)}
 for(const [key,inspect] of Object.entries(versions))out[key]=results(groups,inspect)
 console.log(name,groups.length)
 console.table(out)
}
