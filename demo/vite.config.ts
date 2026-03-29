import { defineConfig } from "vite"
import solidPlugin from "vite-plugin-solid"
import { resolve } from "path"
const isDev = process.env.NODE_ENV !== "production"

export default defineConfig(async () => {
  const plugins = []
  if (isDev) {
    const devtools = (await import("solid-devtools/vite")).default
    plugins.push(devtools({ autoname: true }))
  }
  plugins.push(solidPlugin())

  return {
    plugins,
    resolve: {
      alias: [
        { find: "solid-agentation", replacement: resolve(__dirname, "../src/index.ts") },
      ],
    },
    server: {
      port: 3000,
    },
  }
})
