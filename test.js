const assert=require('node:assert/strict'),{grade}=require('./api/check')
for(const [id,answer,evidence,errors] of [[0,1,0,[0,1,2]],[1,2,1,[1,2,3]],[2,0,2,[]]]){
 assert.equal(grade({id,answer,evidence,errors}).score,6)
 assert.equal(grade({id,answer:(answer+1)%3,evidence,errors}).score,5)
}
for(const id of [-1,0.5,18,'0'])assert.throws(()=>grade({id,answer:0,evidence:0,errors:[]}))
assert.throws(()=>grade({id:0,answer:0,evidence:1,errors:[1,1]}))
console.log('11 assertions passed')
const {cases,extraLessons,recommend,inspect}=require('./scoring')
assert.equal(cases.length,18)
for(const [id,c] of cases.entries()){
 assert.equal(grade({...c,id}).score,6)
 assert.equal(grade({...c,id,evidence:(c.evidence+1)%3}).score,5)
 if(id>=3)assert.equal(extraLessons[id-3][2].length,3)
}
const misses=[{id:1,checks:[true,true,true,false,true,true]}]
assert.ok(cases[recommend(misses)[0]].errors.includes(1))
assert.equal(new Set(recommend([])).size,3)
const analysis=inspect('It rained. Attendance was up 20%.','All attendance improves 20%.')
assert.equal(analysis.best.s,'Attendance was up 20%.')
assert.equal(analysis.warnings.length,3)
assert.equal(inspect('Completely unrelated','Different words').best.matches.length,0)
console.log('18 answer keys, 18 wrong evidence choices, case format, adaptive selection and local analysis passed')
