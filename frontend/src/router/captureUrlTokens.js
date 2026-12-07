// Side-effect module: main.js imports it FIRST, so emailed-link tokens leave
// the address bar before the router reads the URL and before any request is
// sent (see urlTokens.js). ES modules run in import order.
import { captureUrlTokens } from "./urlTokens";

captureUrlTokens();
