/**
 * Scores open orders for a given delivery guy based on:
 *  1. Proximity — how close the pickup area is
 *  2. Direction alignment — whether the order is along their heading
 * 
 * Returns top 3 orders sorted by score descending.
 */

function toRad(deg) {
  return deg * (Math.PI / 180);
}

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // metres
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Bearing from point A to point B in degrees [0, 360)
 */
function bearing(lat1, lon1, lat2, lon2) {
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/**
 * Angular difference between two bearings [0, 180]
 */
function angleDiff(a, b) {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

/**
 * Score a list of orders for a given user location + heading.
 *
 * @param {Array}  orders       - Open order objects with { id, pickupLocation, ... }
 * @param {Array}  orderCoords  - Parallel array of [lat, lng] for each order's pickup area
 * @param {Array}  userLocation - [lat, lng] of the delivery person
 * @param {number} userHeading  - Compass heading in degrees (0 = North)
 * @returns {Array} top 3 scored orders
 */
function scoreOrders(orders, orderCoords, userLocation, userHeading = 0) {
  const MAX_DISTANCE = 2000; // metres — beyond this, score drops hard

  const scored = orders.map((order, i) => {
    const [pickLat, pickLng] = orderCoords[i] || userLocation; // fallback to user pos if unknown
    const dist = haversineDistance(userLocation[0], userLocation[1], pickLat, pickLng);

    // Proximity score: 1 at 0m, 0 at MAX_DISTANCE
    const proximityScore = Math.max(0, 1 - dist / MAX_DISTANCE);

    // Direction score: 1 if order is dead ahead, 0 if behind
    const toBearing = bearing(userLocation[0], userLocation[1], pickLat, pickLng);
    const diff = angleDiff(userHeading, toBearing);
    const directionScore = Math.max(0, 1 - diff / 180);

    // Weighted composite (proximity matters more)
    const score = 0.65 * proximityScore + 0.35 * directionScore;

    return { ...order, _score: score, _distanceM: Math.round(dist) };
  });

  return scored.sort((a, b) => b._score - a._score).slice(0, 3);
}

module.exports = { scoreOrders, haversineDistance };
