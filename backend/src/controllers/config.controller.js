import { getPublicConfig } from "../config/public-config.js";

export function getConfig(_req, res) {
  res.json({
    ok: true,
    data: getPublicConfig(),
  });
}
