export function errorBudgetLeft(uptime: number, slo: number) {
  const left = ((uptime - slo) / (100 - slo)) * 100;
  return Math.max(0, Math.round(left));
}

export function sampleEvery(values: number[], count: number) {
  if (values.length <= count) return values;
  const step = (values.length - 1) / (count - 1);
  return Array.from({ length: count }, (_, index) => values[Math.round(index * step)]);
}
