// Pass parsed JSON from a local file or a browser fetch.
export function createIndex(doc) {
  const {schema, snapshot, networks} = doc;
  const rows = new Map(networks.map(row => [row.ticker, row]));
  if (schema !== 1 || rows.size !== snapshot.total || rows.size !== networks.length)
    throw new Error('Unexpected schema, row count or duplicate ticker');
  for (const {stage} of networks) {
    if (stage !== null && (!Number.isInteger(stage) || stage < 0 || stage > 4))
      throw new Error('Invalid stage');
  }
  return {
    snapshot,
    find: ticker => rows.get(ticker.trim().toUpperCase()) ?? null,
    pending: () => networks.filter(row => row.stage === null),
    mainnet: () => networks.filter(row => [3, 4].includes(row.stage))
  };
}
