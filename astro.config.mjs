// @ts-check
import { unified } from "@astrojs/markdown-remark";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import path from "path";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";

export default defineConfig({
  site: "https://alextio.com",
  markdown: {
    processor: unified({
      rehypePlugins: [
        rehypeSlug,
        [
          rehypeAutolinkHeadings,
          {
            // Append a "#" link after h2/h3 text; it is revealed on hover (see .heading-anchor in global.css).
            behavior: "append",
            test: ["h2", "h3"],
            properties: { className: ["heading-anchor"], ariaLabel: "Link to this section" },
            content: {
              type: "element",
              tagName: "span",
              properties: { ariaHidden: "true" },
              children: [{ type: "text", value: "#" }],
            },
          },
        ],
      ],
    }),
  },
  server: {
    // Allow MagicDNS hostnames when accessing the dev server over Tailscale
    allowedHosts: [".ts.net"],
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve("./src"),
      },
    },
  },
});
