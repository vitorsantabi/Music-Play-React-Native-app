import type { Track } from "./catalog";

export function shuffle<T>(input: T[]) {
  const copy = [...input];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeQueue(list: Track[], first: Track, random = false) {
  const index = list.indexOf(first);
  if (index < 0) throw Error("Faixa fora da fila");
  return {
    original: list,
    order: random ? [first, ...shuffle(list.filter((t) => t !== first))] : list,
    index: random ? 0 : index,
    random,
  };
}
export type Queue = ReturnType<typeof makeQueue>;
export function advance(q: Queue, step: 1 | -1) {
  return { ...q, index: (q.index + step + q.order.length) % q.order.length };
}
export function playNext(q: Queue, track: Track) {
  if (q.order[q.index] === track) return q;
  const order = q.order.filter((t) => t !== track);
  const index = order.indexOf(q.order[q.index]);
  order.splice(index + 1, 0, track);
  return {
    ...q,
    order,
    index,
    original: q.original.includes(track) ? q.original : [...q.original, track],
  };
}
