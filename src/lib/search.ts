export interface Company { company_number:string; name:string; old_name:string; state:string; incorporated:string; status:string; paid_up_capital_inr:string }
export interface Hit { c:Company; score:number; why:string }

const SUFFIX = ['private','limited','pvt','ltd','llp']
/** Edit distance where swapping two neighbouring letters costs 1. */
function dist(a:string,b:string){
  const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i&&j?0:i+j))
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1))
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)
  }
  return d[a.length][b.length]
}
const isSuffix=(w:string)=>SUFFIX.includes(w)||(w.length>5&&(dist(w,'private')<2||dist(w,'limited')<2))
export const words=(s:string)=>s.normalize('NFKD').toLowerCase().replace(/&/g,' and ').split(/[^a-z0-9]+/).filter(w=>w&&!isSuffix(w))

function match(q:string[],name:string[]):{tier:number;cost:number}|null{
  if(!name.length)return null
  const qs=q.join(' '), ns=name.join(' ')
  if(qs===ns)return{tier:1,cost:0}
  if(ns.startsWith(qs))return{tier:3,cost:0}
  let cost=0
  const all=q.every(t=>{
    if(name.some(w=>w.startsWith(t)))return true
    const max=t.length>=8?2:t.length>=4?1:0
    const best=Math.min(...name.map(w=>dist(t,w)))
    cost+=best
    return best<=max
  })
  if(all)return{tier:cost?4:5,cost}
  const j=q.join('')
  return j.length>=4&&name.join('').includes(j)?{tier:5,cost:0}:null
}

export function search(data:Company[],raw:string):Hit[]{
  const input=raw.slice(0,120)
  const id=input.toUpperCase().replace(/[^A-Z0-9]/g,'')
  // Number-like input is never fuzzy matched: a near-miss CIN is a different company.
  if(/^[UL]?\d{5}/.test(id))
    return data.filter(c=>c.company_number.startsWith(id)).map(c=>({c,score:0,why:'Company number'}))
  const q=words(input)
  if(q.join('').length<2)return[]
  const hits:Hit[]=[]
  for(const c of data){
    const cur=match(q,words(c.name)), old=match(q,words(c.old_name))
    // Old names sit just behind current names of the same tier.
    const a=cur?cur.tier+cur.cost/10:99
    const b=old?(old.tier===1?2:old.tier+0.05)+old.cost/10:99
    if(Math.min(a,b)<99)hits.push({c,score:Math.min(a,b),why:b<a?'Matched via previous name':cur!.cost?'Close spelling':''})
  }
  return hits.sort((x,y)=>x.score-y.score||x.c.name.localeCompare(y.c.name)||x.c.company_number.localeCompare(y.c.company_number))
}
