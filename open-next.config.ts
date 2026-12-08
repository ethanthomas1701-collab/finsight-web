import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Les pages préparées à la construction sont servies depuis les fichiers statiques.
// Ce cache ne sait pas les rafraîchir : à revoir si une page utilise `revalidate`.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
