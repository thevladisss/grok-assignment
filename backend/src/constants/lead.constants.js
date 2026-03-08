import { QUALIFICATION_STATUS } from "../enums/lead.enums.js";

export const FALLBACK_QUALIFICATION_REASON = {
  [QUALIFICATION_STATUS.QUALIFIED]:
    "Fallback logic detected role and company signals aligned with SDR ICP.",
  [QUALIFICATION_STATUS.NOT_QUALIFIED]:
    "Fallback logic found limited ICP signals.",
};
