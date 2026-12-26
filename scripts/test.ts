import {readFileSync} from 'node:fs'
import Papa from 'papaparse'
import {search,type Company} from '../src/lib/search'
const d=Papa.parse<Company>(readFileSync('src/data/companies.csv','utf8'),{header:true,skipEmptyLines:true}).data
let fail=0
const t=(label:string,q:string,ok:(r:ReturnType<typeof search>)=>boolean)=>{const r=search(d,q),p=ok(r);if(!p)fail++;console.log(p?'PASS':'FAIL',label,JSON.stringify(q.slice(0,40)),r.length,r[0]?`${r[0].c.name} | ${r[0].why}`:'')}
const top=(n:string)=>(r:ReturnType<typeof search>)=>r[0]?.c.name===n
const Q='Quillon Agro India Private Limited'
t('exact',Q,top(Q));t('partial','quill',r=>r.some(h=>h.c.name===Q));t('typo','Quilon Agro Indai',top(Q))
t('suffix+punctuation','  QUILLON,  agro india pvt. ltd ',top(Q))
t('old name','Everline Foods',r=>r.some(h=>h.c.name===Q&&h.why.includes('previous')))
t('exact CIN','u91543wb1991ptc100411',r=>r.length===1&&r[0].c.name===Q)
t('wrong CIN','U91543WB1991PTC999999',r=>!r.length)
t('random','zxqvbn plmk',r=>!r.length);t('one char','a',r=>!r.length);t('long','x'.repeat(5000),r=>!r.length)
t('same name','Chandika Textiles',r=>r.filter(h=>h.c.name==='Chandika Textiles Private Limited').length>1)
console.log('records',d.length,'failures',fail);process.exit(fail?1:0)
