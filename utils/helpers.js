// utils/helpers.js
function parseItinerary(rawData) {
  try {
    return typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
  } catch (e) {
    console.error('Error parsing itinerary:', e);
    return {};
  }
}

module.exports = {
  parseItinerary
};
