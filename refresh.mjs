// Run with Node 22 in GitHub Actions. No third-party packages.
import {writeFileSync as write} from 'node:fs'
const token=process.env.GH_TOKEN, demo=process.argv.includes('--design')
const owner='IsiraDilum',api='https://api.github.com'
async function query(q){
 const res=await fetch(api+'/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query:q})})
 if(!res.ok)throw Error('GitHub returned '+res.status)
 let {data,errors}=await res.json()
 if(errors?.length)throw Error(errors[0].message)
 return data.user
}
let cal,repo=[],followers,counts
if(!demo){
 if(!token)throw Error('Use GH_TOKEN in Actions')
 let cursor=null
 do{
 const u=await query(`query{user(login:"IsiraDilum"){followers{totalCount} contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}} repositories(first:100,after:${JSON.stringify(cursor)},privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){pageInfo{hasNextPage endCursor}nodes{stargazerCount languages(first:8,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`)
 cal=u.contributionsCollection.contributionCalendar;followers=u.followers.totalCount
 repo.push(...u.repositories.nodes);cursor=u.repositories.pageInfo.hasNextPage?u.repositories.pageInfo.endCursor:null
 }while(cursor)
}
let weeks=cal?.weeks.slice(-53)??Array.from({length:53},(_,x)=>({contributionDays:Array.from({length:7},(_,y)=>({contributionCount:Math.floor(9*Math.pow((Math.sin(x*84+y*144)*4302%1+1)%1,2))}))}))
let cells=weeks.flatMap(w=>w.contributionDays),max=Math.max(1,...cells.map(d=>d.contributionCount))
const bg='#081125',mint='#65ffcf',white='#ebf7ff',grey='#9eb4d7',pink='#cc8bff',gold='#ffd875'
const svg=(h,content,alt)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 ${h}" width="960" height="${h}" role="img"><title>${alt}</title><rect width="960" height="${h}" rx="16" fill="${bg}"/><g font-family="DejaVu Sans Mono, monospace" font-weight="bold">${content}</g></svg>`
const text=(x,y,t,f=white,n=16)=>`<text x="${x}" y="${y}" fill="${f}" font-size="${n}">${t}</text>`
const rect=(x,y,w,h,f,r=3,ext='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}">${ext}</rect>`
let snake=text(30,38,'03   /   GRID SNAKE',mint,22)+text(714,38,'▶  PLAY SNAKE',white,21)
let path=[],dur=23
for(let j=0;j<7;j++)for(let k=0;k<53;k++){
 let i=j%2?52-k:k,x=31+i*17,y=60+j*17,d=weeks[i]?.contributionDays[j]?.contributionCount??0
 let f=['#172c44','#155059','#17866e','#26bf89',mint][Math.ceil(4*Math.sqrt(d/max))]
 let at=(path.length/371).toFixed(5)
 snake+=rect(x,y,14,14,f,3,d?`<animate attributeName="fill" values="${f};#172c44;${f}" keyTimes="0;0.01;1" begin="${(+at*dur).toFixed(2)}s" dur="${dur}s" calcMode="discrete" repeatCount="indefinite"/>`:'')
 path.push(x+' '+y)
}
for(let n=9;n>=0;n--){
 let pos=path[35-n].split(' ')
 snake+='<g transform="translate('+pos.join(' ')+')">'+rect(0,0,15,15,n?['','#edbaff','#de98ff','#cb84ff','#b371ff','#a458fa','#923fe9','#8134db','#732cca','#6622ba'][n]:'#ffdeff',4)+(n?'':rect(9,3,3,3,bg,1)+rect(9,9,3,3,bg,1))+`<animateTransform attributeName="transform" type="translate" calcMode="discrete" dur="${dur}s" begin="-${((35-n)*dur/371).toFixed(3)}s" repeatCount="indefinite" values="${path.join(';')}"/></g>`
}
snake+=text(31,211,cal?'CONTRIBUTIONS   /   '+cells.at(-1).date:'ARCADE MODE   /   EAT 25 CELLS TO WIN',grey,16)
for(let i=0;i<5;i++)snake+=rect(830+i*19,198,15,15,['#172c44','#155059','#17866e','#26bf89',mint][i])
write('grid.svg',svg(235,snake,'Grid Snake'))
let stats=''
if(cal){
 let streak=0,longest=0,current=0,days=cal.weeks.flatMap(w=>w.contributionDays)
 for(let d of days){streak=d.contributionCount?streak+1:0;longest=Math.max(streak,longest)}
 for(let d of days.slice(0,days.at(-1).contributionCount?days.length:-1).reverse()){if(!d.contributionCount)break;current++}
 let lang=new Map()
 for(let r of repo)for(let e of r.languages.edges)lang.set(e.node.name,(lang.get(e.node.name)||0)+e.size)
 let top=[...lang].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([s])=>s.replace(/[^A-Za-z0-9+#. -]/g,'').slice(0,12)).join(' · ')
 let values=[['Contributions',cal.totalContributions],['Current streak',current+'d'],['Best streak',longest+'d'],['Repos',repo.length],['Stars',repo.reduce((s,r)=>s+r.stargazerCount,0)],['Followers',followers]]
 stats=text(28,33,'GITHUB   /   LAST YEAR OF ACTIVITY',mint)+text(760,33,days.at(-1).date,grey)
 values.forEach(([l,v],i)=>{let x=28+i*155;stats+=text(x,84,v,[mint,pink,gold][i%3],31)+text(x,111,l,white,15)})
 stats+=text(28,153,'TOP LANGUAGES   /   '+top,grey,15)
}else stats=text(30,42,'GITHUB   /   ISIRA DILUM',mint,21)+text(30,81,'Explore my public repositories and contribution history  ↗',white,19)
write('activity.svg',svg(cal?178:110,stats,'GitHub activity'))
