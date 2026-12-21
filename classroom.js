// Score actual practice responses and generate separate, explicitly synthetic stress tests.
const classroom=(()=>{
 const {cases:keys,grade:score}=typeof module==='undefined'?{cases,grade}:require('./scoring')
 const rate=(n,d)=>d?+(100*n/d).toFixed(1):null
 function summary(rows){
  let found=0,needed=0,extra=0,correct=0,complete=0
  for(const {id,checks} of rows){
   correct+=checks.filter(Boolean).length
   complete+=+checks.every(Boolean)
   for(let j=0;j<4;j++){
    if(keys[id].errors.includes(j)){needed++;found+=+checks[j+2]}
    else if(!checks[j+2])extra++
   }
  }
  const absent=rows.length*4-needed
  return {attempts:rows.length,overall:rate(correct,6*rows.length),found,needed,recall:rate(found,needed),extra,absent,falseAlarm:rate(extra,absent),complete}
 }
 function simulate(strategy){
  if(!['mixed','blank','all'].includes(strategy))throw Error('Unknown synthetic profile')
  let seed=476
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const rows=[]
  for(let k=1;k<=40;k++){
   const p=.5+.4*random()
   const choice=key=>random()<p?key:(key+1+Math.floor(random()*2))%3
   for(let id=1;id<keys.length;id++){
    const c=keys[id],answer=choice(c.answer),evidence=choice(c.evidence)
    // Draw all decisions even when overridden, for a paired comparison.
    const sampled=[0,1,2,3].filter(j=>random()<(c.errors.includes(j)?p:.1))
    const errors=strategy==='mixed'?sampled:strategy==='blank'?[]:[0,1,2,3]
    const {checks}=score({id,answer,evidence,errors})
    rows.push({profile:'SIM-'+k,id,checks})
   }
  }
  return rows
 }
 return {summary,simulate}
})()
if(typeof module!=='undefined'){
 module.exports=classroom
 if(require.main===module){
  console.log('data_type,strategy,synthetic_profile,case_id,verdict_ok,evidence_ok,scope_ok,cause_ok,quantity_ok,outcome_ok,errors_detected,errors_present,false_alarms,checks_correct')
  for(const strategy of ['mixed','blank','all']){
   const rows=classroom.simulate(strategy)
   for(const row of rows){
    const s=classroom.summary([row])
    console.log(['SYNTHETIC_ONLY',strategy,row.profile,row.id,...row.checks.map(Number),s.found,s.needed,s.extra,row.checks.filter(Boolean).length].join(','))
   }
   console.error(strategy,classroom.summary(rows))
  }
 }
}
