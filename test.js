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
const classroom=require('./classroom')
const blank=classroom.simulate('blank'),all=classroom.simulate('all'),mixed=classroom.simulate('mixed')
assert.equal(blank.length,40*17)
assert.equal(classroom.summary(blank).recall,0)
assert.equal(classroom.summary(all).falseAlarm,100)
assert.equal(classroom.summary(all).recall,100)
assert.equal(classroom.summary([{id:2,checks:Array(6).fill(true)}]).recall,null)
assert.deepEqual(mixed,classroom.simulate('mixed'))
assert.ok(mixed.every((r,i)=>r.id>0&&r.checks.slice(0,2).every((x,j)=>x===blank[i].checks[j]&&x===all[i].checks[j])))
console.log('Synthetic classroom comparisons and empty denominators passed')
const source='   Dr. Rao assessed progress. The chemistry course aimed to increase attendance. Attendance remained at 68.5% in the chemistry course.   '
const res=inspect(source,'Chemistry course attendance increased.')
assert.equal(res.best.s,'Attendance remained at 68.5% in the chemistry course.')
assert.equal(source.slice(res.best.start,res.best.start+res.best.s.length),res.best.s)
assert.equal(inspect('Sales rose from 50 to 70. The gallery opened.','Tuition fell by 8%.').best.s,'')
assert.equal(inspect('','').best.s,'')
assert.equal(inspect('Shipment numbers fell in April.','').best.s,'')
for(const query of ['What happened to library visits?', 'Library visits increased over the term.']){
 const passage='The library opens on Tuesdays. Staff tracked library visits. Volunteers helped. More books arrived. Library visits increased from 40 to 60. The library remained open.'
 const {best,alternatives}=inspect(passage,query)
 assert.ok(best.s)
 assert.ok(alternatives.length<=2)
 for(const a of [best,...alternatives]){
  assert.equal(passage.slice(a.start,a.start+a.s.length),a.s)
  assert.ok(Number.isFinite(a.strength))
 }
}
console.log('Rankers, source offsets, decimals and abstention passed')
