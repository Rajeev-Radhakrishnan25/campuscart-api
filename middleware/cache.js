const NodeCache = require("node-cache");

// OPTIMIZATION: In-memory cache with 60-second TTL
// useClones: false avoids deep-cloning Mongoose documents (which breaks on internal properties)
var cache = new NodeCache({ stdTTL: 60, checkperiod: 120, useClones: false });

function cacheMiddleware(duration) {
  return function(req, res, next) {
    if (req.method !== "GET") {
      return next();
    }

    var key = req.originalUrl || req.url;
    var cachedResponse = cache.get(key);

    if (cachedResponse) {
      return res.status(200).json(cachedResponse);
    }

    var originalJson = res.json.bind(res);
    res.json = function(body) {
      if (res.statusCode === 200) {
        // Store a plain JSON copy, not the Mongoose document
        cache.set(key, JSON.parse(JSON.stringify(body)), duration);
      }
      return originalJson(body);
    };

    next();
  };
}

function invalidateCache(pattern) {
  var keys = cache.keys();
  for (var i = 0; i < keys.length; i++) {
    if (keys[i].indexOf(pattern) !== -1) {
      cache.del(keys[i]);
    }
  }
}

function getCacheStats() {
  return cache.getStats();
}

module.exports = { cacheMiddleware, invalidateCache, getCacheStats };
