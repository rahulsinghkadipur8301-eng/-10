// Local devotional counter behavior reference; no network or political/civic profile data.
export const BEADS = 108;
export const emptySnapshot = () => ({ total: 0, digitalStack: [], lastEventId: null });
export function display(total) {
  if (!Number.isSafeInteger(total) || total < 0) throw new Error("Invalid total");
  return { total, malas: Math.floor(total / BEADS), remainder: total % BEADS,
    bead: total === 0 ? 0 : total % BEADS || BEADS };
}
export function apply(snapshot, event) {
  const s = structuredClone(snapshot);
  if (!event?.eventId) throw new Error("Missing event ID");
  if (event.type === "chant") {
    if (event.delta !== 1) throw new Error("Invalid chant");
    s.digitalStack.push(event.eventId);
  } else if (event.type === "manual") {
    if (!Number.isSafeInteger(event.delta) || event.delta <= 0) throw new Error("Invalid manual count");
  } else if (event.type === "undo") {
    if (event.delta !== -1 || s.digitalStack.at(-1) !== event.reversesEventId || !event.reversesEventId)
      throw new Error("Undo must reverse latest available digital chant");
    s.digitalStack.pop();
  } else throw new Error("Invalid event type");
  s.total += event.delta;
  display(s.total);
  s.lastEventId = event.eventId;
  return s;
}
export function manualDelta(malas, extra) {
  if (!Number.isSafeInteger(malas) || malas < 0 || !Number.isSafeInteger(extra) || extra < 0 || extra >= BEADS)
    throw new Error("Invalid manual counts");
  const n = malas * BEADS + extra;
  if (!Number.isSafeInteger(n) || n === 0) throw new Error("Invalid manual count");
  return n;
}
export const localDay = date => new Intl.DateTimeFormat("en-CA", {
  timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"
}).format(date);
