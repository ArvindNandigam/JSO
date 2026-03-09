const { setCorsHeaders, JOB_MARKET_INSIGHTS } = require("./_lib/utils");

module.exports = (req, res) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  res.json(JOB_MARKET_INSIGHTS);
};
