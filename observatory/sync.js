'use strict'
const sourceLog = (() => {
  const url = 'https://raw.githubusercontent.com/Lattivane/quantum-intelligence/main/review-lab/status.json'
  function merge(data, journal, now=Date.now()) {
    const rows = new Map(data.networks.map(r=>[r.ticker,r]))
    if (journal?.schema!==1 || journal.snapshot!==data.snapshot.reviewed ||
        !Array.isArray(journal.records) || journal.records.length!==rows.size) throw Error('Wrong snapshot')
    const updates = new Map()
    for (const x of journal.records) {
      const row = rows.get(x?.ticker)
      const ms = Date.parse(x?.checked+'T00:00:00Z')
      if (!row || updates.has(x.ticker) || !row.sources.includes(x.url) ||
          !x.url.startsWith('https://') || !['excerpt','unconfirmed'].includes(x.status) ||
          !Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10)!==x.checked ||
          x.checked<journal.snapshot || ms>now+86400000) throw Error('Invalid source record')
      const {ticker,url,status,checked}=x
      updates.set(ticker,{ticker,url,status,checked})
    }
    for (const [id,x] of updates) {
      const row=rows.get(id)
      if (x.checked>=row.check.checked) row.check=x
    }
  }
  async function refresh(data) {
    try {
      const response=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8500)})
      if (!response.ok) return false
      merge(data,await response.json())
      return true
    } catch { return false }
  }
  return {merge,refresh}
})()
if(typeof module!=='undefined')module.exports=sourceLog
