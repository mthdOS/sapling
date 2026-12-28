const FENCE = /(^```[\s\S]*?^```$)/m;

/** A page as plain Markdown: demos become their source and other components keep only their text. */
export function toMarkdown(source: string, demo: (name: string) => string): string {
  return source
    .split(FENCE)
    .map((part) =>
      part.startsWith("```")
        ? part
        : part
            .replace(
              /^<Demo name="([^"]+)" \/>$/gm,
              (_, name: string) => `\`\`\`tsx\n${demo(name)}\n\`\`\``,
            )
            .replace(/<Kbd>(.*?)<\/Kbd>/g, "$1")
            .replace(/^<\/?[A-Z]\w*[^>]*>\n?/gm, ""),
    )
    .join("")
    .replace(/\n{3,}/g, "\n\n");
}
