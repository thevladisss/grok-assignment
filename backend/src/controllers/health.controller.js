import { getMongoStatus } from "../db/mongoose.js";
import { getGrokStatus } from "../services/grok.service.js";

export function getHealth(_req, res) {
  const mongo = getMongoStatus();

  res.json({
    ok: true,
    data: {
      service: "grok-sdr-api",
      timestamp: new Date().toISOString(),
      dependencies: {
        mongo,
        grok: getGrokStatus(),
      },
    },
  });
}
