module.exports = (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { url } = req;

  if (url === "/api/health") {
    return res.json({
      status: "OK",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
    });
  }

  res.json({
    message: "JSO JobMatch Agent API running",
    version: "1.0.0",
    endpoints: ["/api/match-jobs", "/api/chat", "/api/market-insights", "/api/health"],
  });
};
