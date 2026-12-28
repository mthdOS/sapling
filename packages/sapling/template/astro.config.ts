import { sapling } from "@method/sapling";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [sapling()],
});
