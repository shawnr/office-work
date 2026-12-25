import { defineConfig } from "vite";

// Relative paths, so the build works at any address, including
// https://<user>.github.io/office-work/.
export default defineConfig({ base: "./" });
