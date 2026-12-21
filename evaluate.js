// Run with Node 20+. Fictional diagnostics, not a student study.
const {inspect,cases,extraLessons}=require('./scoring')
const fs=require('node:fs')
const first=JSON.parse(fs.readFileSync('index.html','utf8').split('const lessons=')[1].split('const verdicts')[0].trim().replaceAll("'",'"'))
const set=first.concat(extraLessons).map(([title,claim,source],i)=>[claim,source,cases[i].evidence])
// Deliberately adversarial. The target is the result sentence, including null results.
const stress=[
 ['The new timetable raised attendance.',['The new timetable was designed to raise attendance.','Attendance stayed at 71% after the switch.'],1],
 ['Reading scores rose by 12 points.',['Reading scores rose by 12 points, our hypothesis stated.','The final test showed a gain of three points.'],1],
 ['The sample included 200 adults.',['We recruited 200 adults.','The sample size target was 250.'],0],
 ['Students who used the guide earned higher grades.',['The guide was designed for students.','Users and nonusers earned identical grades.'],1],
 ['The city added 12 routes.',['The city announced plans to expand routes.','Twelve bus lines entered service.'],1],
 ['Fuel use fell by 25%.',['Fuel use fell by 25%.','The trial ran for a month.'],0],
 ['All schools used tablets.',['The survey included all schools.','Only two used tablets.'],1],
 ['The club doubled enrolment.',['The club advertised a membership drive.','Membership went from 40 to 80.'],1],
 ['Average travel time was 30 minutes.',['Travel time was measured twice.','The average was 30 minutes.'],1],
 ['The clinic recorded no missed visits.',['Missed visits were tracked at the clinic.','The clinic recorded 12 missed visits.'],1],
 ['The filter removed lead.',['We tested whether the filter removed lead.','Lead concentrations were unchanged.'],1],
 ['The group waited less.',['Delays shortened.','Survey responses arrived.'],0]
]
// Written after setting the ranking rules. Kept separate from development examples.
// null means no corresponding passage. A match identifies relevant evidence, not entailment.
const fresh=[
 ['Installing fountains lowered bottle sales.',['Bottle sales were a priority for the university.','Fountains were installed on campus.','Monthly bottle sales remained steady after installation.'],2],
 ['The bridge shortened travel times by half.',['Average travel times went from 10 minutes to 5 minutes.','The council wanted the bridge to shorten travel times.'],0],
 ['Fewer pupils failed the course.',['The course was taught on Friday.','The number of failing pupils dropped from 30 to 19.'],1],
 ['Scores were 10 percent higher in May.',['Scores in May rose from 60 to 70 points.','May was rainy.'],0],
 ['Every team completed the race.',['We asked whether every team completed the race.','Four teams withdrew.'],1],
 ['Local farms doubled their yield.',['A harvest of 20 tonnes followed a harvest of 10 tonnes.','Local farms replaced their machinery.'],0],
 ['The policy saved electricity.',['We predicted that the policy would save electricity.','Meter readings for electricity increased.'],1],
 ['The bus arrives at noon.',['The bus arrives at noon.','The depot reported 18 arrivals.'],0],
 ['Rain reduced the number of visitors.',['The number of visitors stayed constant.','Rain was forecast for Tuesday.'],0],
 ['Early classes improved sleep.',['Earlier starts were adopted in April.','Pupils slept fewer hours after the change.'],1],
 ['The library hired three people.',['Snow covered the town.','The garden reopened.'],null],
 ['The tuition fee rose by 15%.',['The art gallery recorded 40 visits in week one and 70 in week two.','Its curator changed the exhibit.'],null]
]
function run(items){
 const rows=items.map(([c,source,target])=>{
 const r=inspect(source.join(' '),c)
 return {claim:c,selected:(r.best.matches.length||r.best.related||r.best.indirect)?source.indexOf(r.best.s):null,target,alsoShown:(r.alternatives||[]).some(a=>a.s===source[target])}
 })
 const right=rows.filter(r=>r.selected===r.target).length
 return {total:rows.length,right,abstained:rows.filter(r=>r.selected===null).length,visible:rows.filter(r=>r.selected===r.target||r.alsoShown).length,misses:rows.filter(r=>r.selected!==r.target).map(r=>r.claim)}
}
console.log(JSON.stringify({practice:run(set),challenge:run(stress),fresh:run(fresh)},null,2))
