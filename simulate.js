// Synthetic planning model. No observed data. Run: node simulate.js
let state=476
function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
function test(ability,n){
 let total=0
 for(let i=0;i<n*4;i++)total+=Number(random()<ability)
 return total/n
}
function group(n,delta){
 let sum=0,sq=0
 for(let i=0;i<n;i++){
 const p=.20+.50*random()
 const change=test(p+.05+delta/4,2)-test(p,1)
 sum+=change;sq+=change*change
 }
 return {mean:sum/n,varMean:(sq-sum*sum/n)/(n-1)/n}
}
function simulate(n,delta){
 const N=10000
 let forward=0,conclusive=0,sum=0,both=0,ds=[]
 for(let i=0;i<N;i++){
 const a=group(n,delta),b=group(n,0)
 const diff=a.mean-b.mean, positive=diff-2.03*Math.sqrt(a.varMean+b.varMean)>0
 ds.push(diff);sum+=diff
 forward+=Number(diff>=.5-1e-8)
 conclusive+=Number(positive)
 both+=Number(positive&&diff>=.5-1e-8)
 }
 ds.sort((a,b)=>a-b)
 return [n,delta,sum/N,ds[249],ds[9749],forward/N,conclusive/N,both/N].map(x=>+x.toFixed(4))
}
console.log('per_arm,assumed_advantage,mean_difference,p025,p975,half_point_rate,positive_interval_rate,both_rate')
for(const n of [20,50,100])for(const delta of [0,.25,.5,.75])console.log(simulate(n,delta).join(','))
