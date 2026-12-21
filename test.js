const assert=require('node:assert/strict'),{grade}=require('./api/check')
for(const [id,answer,evidence,errors] of [[0,1,0,[0,1,2]],[1,2,1,[1,2,3]],[2,0,2,[]]]){
 assert.equal(grade({id,answer,evidence,errors}).score,6)
 assert.equal(grade({id,answer:(answer+1)%3,evidence,errors}).score,5)
}
for(const id of [-1,0.5,3,'0'])assert.throws(()=>grade({id,answer:0,evidence:0,errors:[]}))
assert.throws(()=>grade({id:0,answer:0,evidence:1,errors:[1,1]}))
console.log('11 assertions passed')
