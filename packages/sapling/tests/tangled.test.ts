import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { describeRepository, releasePage } from "../src/lib/host";
import { readTangled } from "../src/lib/tangled";

const PATH = "example.tngl.sh/handbook";
const HREF = `https://tangled.org/${PATH}`;
const IDENTIFIER = "did:plc:abc123";

const SERVER = `https://knot.example/${IDENTIFIER}/info/refs?service=git-upload-pack`;

const moved = () => new Response(null, { status: 307, headers: { location: SERVER } });

/** Git's list for a repository with these tags. */
const list = (...tags: string[]) =>
  new Response(
    ["heads/main", ...tags.map((tag) => `tags/${tag}`)]
      .map((ref) => `003e0a1b refs/${ref}\n`)
      .join(""),
  );

/** Tangled, with these answers for the repository's stars, its address and its tags. */
const tangled = (
  count: () => Response,
  address: () => Response = moved,
  tags: () => Response = () => list(),
) =>
  vi.fn<typeof fetch>(async (url) => {
    if (String(url).startsWith(HREF)) return address();
    return String(url) === SERVER ? tags() : count();
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("readTangled", () => {
  it("counts each person's star once, and shortens the count", async () => {
    const request = tangled(() => Response.json({ count: 1300, distinctAuthors: 1234 }));
    const repository = await readTangled(PATH, request);
    expect(repository).toEqual({ host: "Tangled", href: HREF, stars: "1.2k", version: null });
    expect(describeRepository("Handbook", repository)).toBe("Handbook on Tangled, 1.2k stars");
    const asked = request.mock.calls.map(([url]) => new URL(String(url)).searchParams);
    expect(asked.map((search) => search.get("subject"))).toContain(IDENTIFIER);
  });

  it("shows the highest version, and links to its tag", async () => {
    const counted = () => Response.json({ distinctAuthors: 1 });
    const tags = () =>
      list("v0.10.0", "v0.2.0", "v0.9.1", "v1.0.0-beta.1", "v0.10.0-rc.2", "nightly");
    const repository = await readTangled(PATH, tangled(counted, moved, tags));
    expect(repository.version).toBe("v0.10.0");
    expect(releasePage(repository)).toBe(`${HREF}/tags/v0.10.0`);
  });

  it("keeps the stars when Tangled doesn't give the tags", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const counted = () => Response.json({ distinctAuthors: 1 });
    const broken = () => new Response("", { status: 502 });
    const repository = await readTangled(PATH, tangled(counted, moved, broken));
    expect(repository).toEqual({ host: "Tangled", href: HREF, stars: "1" });
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("no version"));
  });

  it("keeps the link and warns when Tangled doesn't give the stars", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const counted = () => Response.json({ distinctAuthors: 1 });
    const missing = () => new Response("", { status: 404 });
    const offline = vi.fn<typeof fetch>(async () => {
      throw new Error("offline");
    });
    const failures = [
      tangled(counted, missing),
      tangled(missing),
      tangled(() => Response.json({})),
      offline,
    ];
    for (const request of failures) {
      const repository = await readTangled(PATH, request);
      expect(repository).toMatchObject({ host: "Tangled", href: HREF });
      expect(repository.stars).toBeUndefined();
    }
    // Without the address there are no tags either, which is a second warning.
    expect(warn).toHaveBeenCalledTimes(failures.length + 2);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`404 for ${PATH}`));
  });

  it("refuses anything but an owner and a name", async () => {
    await expect(readTangled(HREF)).rejects.toThrow(
      'Set tangled in docs.config.ts to "owner/name"',
    );
  });
});
