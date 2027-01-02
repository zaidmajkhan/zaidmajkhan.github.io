import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const cases = ["greenlit", "pharmasense", "supply-chain-copilot"];

export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    rollupOptions: {
      input: ["index.html", ...cases.map((id) => `work/${id}/index.html`)],
    },
  },
});
