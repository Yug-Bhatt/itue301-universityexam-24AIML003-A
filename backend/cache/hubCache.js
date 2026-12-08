const NodeCache = require('node-cache');

// Reusable cache instance with 60-second TTL
const hubCache = new NodeCache({ stdTTL: 60 });

module.exports = hubCache;
