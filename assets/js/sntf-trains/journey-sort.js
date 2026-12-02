// Stable, deterministic ordering for direct journeys and one-transfer itineraries.
const firstLeg = item => item.second ? item.first : item;
const lastLeg = item => item.second ? item.second : item;
const duration = item => lastLeg(item).arrival - firstLeg(item).departure;

export function sortJourneys(items, mode = 'departure') {
  const compare = mode === 'arrival'
    ? (a, b) => lastLeg(a).arrival - lastLeg(b).arrival
    : mode === 'duration'
      ? (a, b) => duration(a) - duration(b)
      : (a, b) => firstLeg(a).departure - firstLeg(b).departure;
  return [...items].sort((a, b) =>
    compare(a, b) ||
    firstLeg(a).departure - firstLeg(b).departure ||
    lastLeg(a).arrival - lastLeg(b).arrival ||
    (a.wait ?? 0) - (b.wait ?? 0)
  );
}
