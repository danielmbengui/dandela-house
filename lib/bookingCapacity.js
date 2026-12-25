/** Aligné sur `ClassRoomSettings` (API) — défauts SQL / effectifs. */
const OCCUPANCY_DEFAULT_ADULTS = 2;
const OCCUPANCY_DEFAULT_CHILDRENS = 0;
const OCCUPANCY_DEFAULT_BABIES = 0;
const OCCUPANCY_MAX = 20;

/**
 * @param {{ count_adults?: number|null, count_childrens?: number|null, count_babies?: number|null, count_people?: number|null }} input
 */
export function effectiveOccupancyCaps(input = {}) {
  const maxAdults = effectiveCountAdults(input.count_adults);
  const maxChildren = effectiveCountChildrens(input.count_childrens);
  const maxBabies = effectiveCountBabies(input.count_babies);
  const explicitPeople = parseCapacity(input.count_people);
  const maxPeople =
    explicitPeople != null && explicitPeople > 0
      ? Math.min(OCCUPANCY_MAX, explicitPeople)
      : Math.max(1, Math.min(OCCUPANCY_MAX, maxAdults + maxChildren));

  return { maxAdults, maxChildren, maxBabies, maxPeople };
}

function parseCapacity(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.trunc(n);
}

function effectiveCountAdults(value) {
  const n = parseCapacity(value);
  if (n === null || n <= 0) return OCCUPANCY_DEFAULT_ADULTS;
  return Math.min(OCCUPANCY_MAX, n);
}

function effectiveCountChildrens(value) {
  const n = parseCapacity(value);
  if (n === null) return OCCUPANCY_DEFAULT_CHILDRENS;
  return Math.max(0, Math.min(OCCUPANCY_MAX, n));
}

function effectiveCountBabies(value) {
  const n = parseCapacity(value);
  if (n === null) return OCCUPANCY_DEFAULT_BABIES;
  return Math.max(0, Math.min(OCCUPANCY_MAX, n));
}

function capsForRoom(room) {
  if (!room) {
    return effectiveOccupancyCaps({});
  }
  return effectiveOccupancyCaps({
    count_adults: room.capacityAdults,
    count_childrens: room.capacityChildren,
    count_babies: room.capacityBabies,
    count_people: room.capacityPeople,
  });
}

/**
 * Plafonds par chambre ou agrégés (toutes chambres réservables).
 * @param {{ capacityAdults?: number|null, capacityChildren?: number|null, capacityBabies?: number|null, capacityPeople?: number|null, comingSoon?: boolean }[]} rooms
 * @param {string} [roomId] — `any` ou uid chambre
 */
export function bookingCapacityLimits(rooms = [], roomId = "any") {
  const bookable = (rooms ?? []).filter((r) => r && !r.comingSoon);

  if (roomId && roomId !== "any") {
    const room = bookable.find((r) => r.id === roomId || r.slug === roomId);
    return capsForRoom(room);
  }

  const caps = bookable.map((r) => capsForRoom(r));
  if (!caps.length) {
    return effectiveOccupancyCaps({});
  }

  return {
    maxAdults: Math.max(...caps.map((c) => c.maxAdults)),
    maxChildren: Math.max(...caps.map((c) => c.maxChildren)),
    maxBabies: Math.max(...caps.map((c) => c.maxBabies)),
    maxPeople: Math.max(...caps.map((c) => c.maxPeople)),
  };
}

/** @returns {number[]} */
export function adultOptions(maxAdults, { children = 0, maxPeople } = {}) {
  const adultsCap = Math.max(1, Math.trunc(Number(maxAdults) || OCCUPANCY_DEFAULT_ADULTS));
  const peopleCap = Math.max(1, Math.trunc(Number(maxPeople) || adultsCap));
  const partyChildren = Math.max(0, Math.trunc(Number(children) || 0));
  const max = Math.min(adultsCap, Math.max(1, peopleCap - partyChildren));
  return Array.from({ length: max }, (_, i) => i + 1);
}

/** @returns {number[]} */
export function childOptions(maxChildren, { adults = 0, maxPeople } = {}) {
  const childrenCap = Math.max(0, Math.trunc(Number(maxChildren) || 0));
  const peopleCap = Math.max(1, Math.trunc(Number(maxPeople) || OCCUPANCY_DEFAULT_ADULTS));
  const partyAdults = Math.max(0, Math.trunc(Number(adults) || 0));
  const max = Math.min(childrenCap, Math.max(0, peopleCap - partyAdults));
  return Array.from({ length: max + 1 }, (_, i) => i);
}

/** @returns {number[]} */
export function babyOptions(maxBabies) {
  const max = Math.max(0, Math.trunc(Number(maxBabies) || 0));
  return Array.from({ length: max + 1 }, (_, i) => i);
}