export function profile(data, ticker) {
  const key = ticker.trim().toUpperCase();
  if (!/^[A-Z0-9-]+$/.test(key) || data.schema !== 1 || data.ticker !== key ||
      !Array.isArray(data.timeline) || !data.timeline.length)
    throw new Error('Unexpected profile');
  return data;
}
export function changes({timeline}) {
  return timeline.filter((item, i) => i > 0 &&
    (item.tracked !== timeline[i-1].tracked || item.stage !== timeline[i-1].stage));
}
