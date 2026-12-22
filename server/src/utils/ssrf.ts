/**
 * SSRF guard: re-exported from @yasserzakywafaa/server-core, plus axios agents
 * whose DNS lookup refuses private answers at connect time (DNS rebinding).
 */
import http from "node:http";
import https from "node:https";
import { publicOnlyLookup } from "@yasserzakywafaa/server-core";

export {
  assertPublicHttpUrl,
  isPrivateIp,
  publicOnlyLookup,
  UnsafeUrlError,
} from "@yasserzakywafaa/server-core";

export const publicOnlyAxiosAgents = () => ({
  httpAgent: new http.Agent({ lookup: publicOnlyLookup as never }),
  httpsAgent: new https.Agent({ lookup: publicOnlyLookup as never }),
});
