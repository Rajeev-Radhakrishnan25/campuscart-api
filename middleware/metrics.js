const promClient = require("prom-client");

// Create a Registry
var register = new promClient.Registry();

// Add default metrics (CPU, memory, event loop, etc.)
promClient.collectDefaultMetrics({ register: register });

// Custom metric: HTTP request duration
var httpRequestDuration = new promClient.Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5]
});
register.registerMetric(httpRequestDuration);

// Custom metric: HTTP request counter
var httpRequestTotal = new promClient.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"]
});
register.registerMetric(httpRequestTotal);

// Middleware to track request metrics
function metricsMiddleware(req, res, next) {
  var start = Date.now();
  res.on("finish", function() {
    var duration = (Date.now() - start) / 1000;
    var route = req.route ? req.route.path : req.path;
    httpRequestDuration.observe(
      { method: req.method, route: route, status_code: res.statusCode },
      duration
    );
    httpRequestTotal.inc(
      { method: req.method, route: route, status_code: res.statusCode }
    );
  });
  next();
}

module.exports = { register, metricsMiddleware };
