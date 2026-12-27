import { growth } from '../../goals-model.mjs';

// Purchases are local cosmetics. Never use the coin balance to authorise a paid
// benefit or rank learners. XP remains derived exclusively from study.days.
export const wardrobe = [
  { id: 'scarf', name: 'Khăn quàng cam', price: 0 },
  { id: 'sprout', name: 'Mầm nhỏ', price: 5 },
  { id: 'bow', name: 'Nơ dâu', price: 10 },
  { id: 'cap', name: 'Mũ thủy thủ', price: 20 },
  { id: 'wizard', name: 'Phù thủy đêm', price: 30 },
  { id: 'crown', name: 'Vua cá ngừ', price: 200 },
];
const outfitById = new Map(wardrobe.map((x) => [x.id, x]));
const missions = [
  { id: 'start', target: 1, value: 5 },
  { id: 'challenge', target: 1, value: 10 },
  { id: 'variety', target: 3, value: 15 },
];
export const chestValue = 10;
const allClaimed = (1 << missions.length) - 1;
const dayValue = (bits) =>
  missions.reduce(
    (sum, q, i) => sum + (bits & (1 << i) ? q.value : 0),
    bits === allClaimed ? chestValue : 0,
  );
const object = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const date = (x) =>
  typeof x === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(x) &&
  Number.isFinite(Date.parse(x)) &&
  new Date(x).toISOString().startsWith(x);
const credited = (claims) => Object.values(claims).reduce((n, v) => n + dayValue(v), 0);
const spent = (owned) => owned.reduce((n, id) => n + outfitById.get(id).price, 0);
export const newRewards = () => ({
  claims: {},
  owned: ['scarf'],
  outfit: 'scarf',
  humor: true,
  play: '',
  care: '',
  at: 0,
});

export function validRewards(row) {
  if (
    !object(row) ||
    Object.keys(row).length !== 7 ||
    !Object.keys(newRewards()).every((k) => Object.hasOwn(row, k))
  )
    return false;
  const { claims, owned, outfit, humor, play, care, at } = row;
  return (
    object(claims) &&
    Object.keys(claims).length <= 3650 &&
    Object.entries(claims).every(
      ([d, v]) => date(d) && Number.isInteger(v) && v > 0 && v <= allClaimed,
    ) &&
    Array.isArray(owned) &&
    owned.length <= wardrobe.length &&
    new Set(owned).size === owned.length &&
    owned.includes('scarf') &&
    owned.includes(outfit) &&
    owned.every((id) => outfitById.has(id)) &&
    typeof humor === 'boolean' &&
    (care === '' || date(care)) &&
    (play === '' || date(play)) &&
    Number.isSafeInteger(at) &&
    at >= 0 &&
    at <= 8640000000000000 &&
    spent(owned) <= credited(claims)
  );
}

const isChallenge = (event) =>
  /^(?:daily:|story-|curriculum-|workshop-|mentor-recall-|ending-|opening:|exam:|quiz:|lesson:|drill:|sentences:|hsk:(?:check|write):|check-|weekly-|arena-|talk-|review:|dictation:|aptis:)/.test(
    event,
  );
function missionProgress(days, today, bits) {
  const events = Object.entries(days?.[today] || {})
    .filter(([, ok]) => ok === true)
    .map(([key]) => key);
  const amounts = [events.length, Number(events.some(isChallenge)), events.length];
  return missions.map((q, i) => {
    const claimed = !!(bits & (1 << i)),
      done = claimed || amounts[i] >= q.target;
    return { ...q, current: done ? q.target : amounts[i], claimed, done };
  });
}

export function rewardSummary(days, today, data) {
  const r = validRewards(data) ? data : newRewards(),
    ledger = r.claims[today] || 0;
  const stats = growth(days || {}, today),
    { level } = stats;
  const title =
    level >= 5
      ? 'Mew thông thái'
      : level >= 3
        ? 'Mew thám hiểm'
        : level >= 2
          ? 'Mew chăm chỉ'
          : 'Mew bé nhỏ';
  const quests = missionProgress(days, today, ledger);
  const ready = quests.filter((q) => q.done && !q.claimed).length;
  const completed = quests.filter((q) => q.done).length;
  const earned = credited(r.claims);
  const todayXp =
    Math.min(5, Object.values(days?.[today] || {}).filter((v) => v === true).length) * 10;
  return {
    ...stats,
    title,
    coins: earned - spent(r.owned),
    earned,
    todayXp,
    ready,
    completed,
    goal: quests.length,
    quests,
    focused: days?.[today]?.['focus-25'] === true,
    chest: ledger === allClaimed,
    owned: r.owned,
    outfit: r.outfit,
    outfitName: outfitById.get(r.outfit).name,
    humor: r.humor,
    played: r.play === today,
    cared: r.care === today,
  };
}

// Dates come from dayKey() at activation, never from values interpolated into
// the page. Re-read the current snapshot before each operation.
export function rewardMove(row, days, today, action, id, at = Date.now()) {
  if (!validRewards(row) || !date(today)) return row;
  let next;
  if (action === 'claim') {
    const old = row.claims[today] || 0;
    const quests = missionProgress(days, today, old),
      i = quests.findIndex((q) => q.id === id);
    if (i < 0 || !quests[i].done || quests[i].claimed) return row;
    next = { ...row, claims: { ...row.claims, [today]: old | (1 << i) } };
  } else if (action === 'buy') {
    const item = outfitById.get(id);
    if (!item || row.owned.includes(id) || item.price > credited(row.claims) - spent(row.owned))
      return row;
    next = { ...row, outfit: id, owned: [...row.owned, id] };
  } else if (action === 'equip') {
    if (!row.owned.includes(id) || row.outfit === id) return row;
    next = { ...row, outfit: id };
  } else if (action === 'humor') {
    if (typeof id !== 'boolean' || row.humor === id) return row;
    next = { ...row, humor: id };
  } else if (action === 'play' || action === 'care') {
    if (row[action] === today) return row;
    next = { ...row, [action]: today };
  } else return row;
  next.at = at;
  return validRewards(next) ? next : row;
}

export function mergeRewards(a, b) {
  if (!validRewards(a)) return validRewards(b) ? b : newRewards();
  if (!validRewards(b)) return a;
  // A claim can be earned only once per calendar day, including after import.
  const claims = { ...a.claims };
  for (const [date, bits] of Object.entries(b.claims)) claims[date] = (claims[date] || 0) | bits;
  const owned = [...a.owned];
  let available = credited(claims) - spent(owned);
  // Two offline copies might have spent the same coins differently. Keep local
  // items first, then accept affordable additions in their original order.
  for (const id of b.owned) {
    const price = outfitById.get(id).price;
    if (!owned.includes(id) && price <= available) {
      owned.push(id);
      available -= price;
    }
  }
  const last = a.at >= b.at ? a : b;
  return {
    claims,
    owned,
    outfit: owned.includes(last.outfit) ? last.outfit : a.outfit,
    humor: last.humor,
    play: a.play > b.play ? a.play : b.play,
    care: a.care > b.care ? a.care : b.care,
    at: last.at,
  };
}
// A short matching game, deliberately separate from the study log and coins.
export function startPairs(random = Math.random) {
  const cards = ['fish', 'paw', 'star', 'fish', 'paw', 'star'];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return { cards, revealed: [], paired: [], tries: 0 };
}
export function flipPair(game, index) {
  if (
    !game ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= game.cards.length ||
    game.paired.includes(index)
  )
    return game;
  const revealed = game.revealed.length === 2 ? [] : game.revealed;
  if (!revealed.length) return { ...game, revealed: [index] };
  if (revealed[0] === index) return game;
  const match = game.cards[revealed[0]] === game.cards[index];
  return {
    ...game,
    tries: game.tries + 1,
    revealed: match ? [] : [revealed[0], index],
    paired: match ? [...game.paired, revealed[0], index] : game.paired,
  };
}
