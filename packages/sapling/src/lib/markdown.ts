/** A fence of four backticks holds one of three as an example, so it's found first. */
const FENCE = /(^````[\s\S]*?^````$|^```[\s\S]*?^```$)/m;

/**
 * A page as plain Markdown: demos become their source and other components keep only their text. The `npm` fences, which
 * are Sapling's own, become `bash`.
 */
export function toMarkdown(source: string, demo: (name: string) => string): string {
  return source
    .split(FENCE)
    .map((part) =>
      part.startsWith("```")
        ? part.replace(/^```npm\n/, "```bash\n")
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
