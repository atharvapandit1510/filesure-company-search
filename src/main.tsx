import {createRoot} from 'react-dom/client'
import {useDeferredValue,useEffect,useMemo,useRef,useState} from 'react'
import Papa from 'papaparse'
import {Search,X,ChevronDown} from 'lucide-react'
import csv from './data/companies.csv?raw'
import {search,type Company,type Hit} from './lib/search'
import './index.css'

const data=Papa.parse<Company>(csv,{header:true,skipEmptyLines:true}).data
const uniq=(k:'state'|'status')=>[...new Set(data.map(c=>c[k]).filter(Boolean))].sort()
const date=(s:string)=>s?new Date(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Not available'
const rupees=(s:string)=>s?'₹'+Number(s).toLocaleString('en-IN'):'Not available'
const tone:Record<string,string>={Active:'bg-emerald-50 text-emerald-800',Amalgamated:'bg-sky-50 text-sky-800','Strike Off':'bg-rose-50 text-rose-800','Under Liquidation':'bg-amber-50 text-amber-900'}
const old=data.find(c=>c.old_name)!
const examples=[data[1].name,old.old_name,data[3].company_number]

function Filter({label,k,hits,sel,set}:{label:string;k:'state'|'status';hits:Hit[];sel:string[];set:(v:string[])=>void}){
  return <details className="rounded-lg border border-slate-300 bg-white">
    <summary className="cursor-pointer px-4 py-2.5 text-sm font-medium">{label}{sel.length?` (${sel.length})`:''}</summary>
    <div className="max-h-64 overflow-auto px-4 pb-3">{uniq(k).map(v=><label key={v} className="flex min-h-10 items-center gap-2 text-sm">
      <input type="checkbox" checked={sel.includes(v)} onChange={()=>set(sel.includes(v)?sel.filter(x=>x!==v):[...sel,v])}/>{v}
      <span className="ml-auto pl-4 text-slate-500">{hits.filter(h=>h.c[k]===v).length}</span></label>)}</div>
  </details>
}

function Card({h}:{h:Hit}){
  const c=h.c
  return <li><details className="group border-b border-slate-200 bg-white">
    <summary className="flex cursor-pointer list-none gap-3 p-4 hover:bg-indigo-50/40 sm:px-6">
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold break-words">{c.name}</h2>
        {c.old_name&&<p className="text-sm text-slate-600">Previously {c.old_name}</p>}
        {h.why&&<p className="mt-1 inline-block rounded bg-indigo-50 px-2 text-sm text-indigo-800">{h.why}</p>}
        <p className="mt-2 font-mono text-sm break-all">{c.company_number}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
          <span className={`rounded-full px-2.5 py-0.5 font-medium ${tone[c.status]??'bg-slate-100'}`}>{c.status||'Status not available'}</span>
          <span>{c.state||'State not available'}</span><span>Incorporated {date(c.incorporated)}</span>
        </div>
      </div>
      <ChevronDown aria-hidden className="size-5 shrink-0 transition group-open:rotate-180"/>
    </summary>
    <p className="px-4 pb-4 text-sm sm:px-6">Paid-up capital: <b>{rupees(c.paid_up_capital_inr)}</b></p>
  </details></li>
}

function App(){
  const [q,setQ]=useState(''),[states,setStates]=useState<string[]>([]),[statuses,setStatuses]=useState<string[]>([])
  const [sort,setSort]=useState('relevance'),[limit,setLimit]=useState(25)
  const input=useRef<HTMLInputElement>(null)
  const dq=useDeferredValue(q)
  const hits=useMemo(()=>search(data,dq),[dq])
  const shown=useMemo(()=>{
    const f=hits.filter(h=>(!states.length||states.includes(h.c.state))&&(!statuses.length||statuses.includes(h.c.status)))
    if(sort==='name')f.sort((a,b)=>a.c.name.localeCompare(b.c.name))
    if(sort==='newest')f.sort((a,b)=>b.c.incorporated.localeCompare(a.c.incorporated))
    return f
  },[hits,states,statuses,sort])
  useEffect(()=>setLimit(25),[dq,states,statuses,sort])
  useEffect(()=>{const f=(e:KeyboardEvent)=>{if(e.key==='/'&&document.activeElement!==input.current){e.preventDefault();input.current?.focus()}};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[])
  const clearFilters=()=>{setStates([]);setStatuses([])}
  const reset=()=>{setQ('');clearFilters();input.current?.focus()}
  const active=states.length+statuses.length>0
  return <>
    <header className="border-b border-slate-200 bg-white"><nav className="mx-auto flex max-w-4xl items-center gap-6 px-4 py-4">
      <button onClick={reset} className="text-xl font-bold tracking-tight">FileSure</button>
      <button onClick={reset} className="text-sm font-medium">Companies</button>
      <span className="ml-auto hidden text-sm text-slate-500 sm:block">Company Intelligence</span></nav></header>
    <main className="mx-auto max-w-4xl px-4 pb-16">
      <section className={q?'py-6':'py-12 sm:py-20'}>
        {!q&&<><p className="text-sm font-semibold tracking-widest text-indigo-700">COMPANY INTELLIGENCE</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Find any Indian company.<br/><span className="font-normal">Even if you don’t know its name.</span></h1>
          <p className="my-5 text-slate-600">Search company records by name, CIN, or previous registered name.</p></>}
        <form role="search" onSubmit={e=>{e.preventDefault();input.current?.blur()}} className="flex items-center gap-3 rounded-xl border-2 border-slate-800 bg-white px-4 focus-within:border-indigo-700">
          <Search aria-hidden className="size-5 shrink-0"/>
          <input ref={input} value={q} onChange={e=>setQ(e.target.value)} maxLength={120} aria-label="Search companies" placeholder="Search company name, CIN or previous name..." className="min-w-0 flex-1 py-4 text-base outline-none"/>
          {q?<button type="button" onClick={reset} aria-label="Clear search" className="p-2"><X className="size-5"/></button>:<kbd className="hidden rounded border px-2 text-sm sm:block">/</kbd>}
        </form>
        {!q&&<><p className="mt-3 text-sm text-slate-600">Spelling mistakes and Pvt Ltd or Private Limited variations are handled. Try one of these:</p>
          <div className="mt-3 flex flex-wrap gap-2">{examples.map(x=><button key={x} onClick={()=>setQ(x)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-left text-sm hover:border-indigo-700">{x}</button>)}</div></>}
      </section>
      {q&&<>
        <div className="grid items-start gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <Filter label="State" k="state" hits={hits} sel={states} set={setStates}/>
          <Filter label="Status" k="status" hits={hits} sel={statuses} set={setStatuses}/>
          <select aria-label="Sort results" value={sort} onChange={e=>setSort(e.target.value)} className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm">
            <option value="relevance">Best match</option><option value="name">Name A–Z</option><option value="newest">Newest first</option></select>
        </div>
        {active&&<div className="mt-3 flex flex-wrap gap-2 text-sm">{[...states,...statuses].map(v=><button key={v} aria-label={`Remove filter ${v}`} onClick={()=>{setStates(states.filter(x=>x!==v));setStatuses(statuses.filter(x=>x!==v))}} className="rounded-full bg-indigo-100 px-3 py-1">{v} ×</button>)}<button onClick={clearFilters} className="underline">Clear all filters</button></div>}
        <p aria-live="polite" className="my-4 text-sm break-all text-slate-600">{shown.length} {shown.length===1?'company':'companies'} for “{dq}”</p>
        {shown.length?<ul className="overflow-hidden rounded-xl border border-slate-200">{shown.slice(0,limit).map(h=><Card key={h.c.company_number} h={h}/>)}</ul>
        :<div className="rounded-xl border border-slate-200 bg-white p-8 text-center"><h2 className="text-lg font-semibold">No companies found</h2>
          <p className="mt-1 text-slate-600">{hits.length?`Your filters are hiding ${hits.length} matches.`:'Try a different spelling, search using a CIN, or check a previous company name.'}</p>
          {active&&<button onClick={clearFilters} className="mt-3 underline">Clear all filters</button>}</div>}
        {shown.length>limit&&<button onClick={()=>setLimit(limit+25)} className="mt-4 w-full rounded-lg border border-slate-300 bg-white py-3 text-sm font-medium">Show more</button>}
      </>}
      <footer className="mt-12 text-sm text-slate-500">Demo with {data.length} fictional records. These are not real registered companies.</footer>
    </main></>
}
createRoot(document.getElementById('root')!).render(<App/>)
