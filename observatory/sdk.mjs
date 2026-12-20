export function compare(data, symbols) {
  if (data?.schema !== 1 || !Array.isArray(symbols) || !symbols.length || symbols.length > 5)
    throw new RangeError('Expected v1 data and 1–5 tickers')
  const ids = symbols.map(x => x.trim().toUpperCase())
  if (new Set(ids).size !== ids.length) throw new RangeError('Duplicate ticker')
  return ids.map(id => {
    const row = data.networks.find(x => x.ticker === id)
    if (!row) throw new RangeError('Unknown ticker '+id)
    return {ticker:id, stage:row.stage, snapshot:data.snapshot.reviewed,
      reference:row.check.url, retrieval:row.check.status, checked:row.check.checked}
  })
}
