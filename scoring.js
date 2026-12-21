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
