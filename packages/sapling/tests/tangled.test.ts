import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { describeRepository } from "../src/lib/host";
import { readTangled } from "../src/lib/tangled";

const PATH = "example.tngl.sh/handbook";
const HREF = `https://tangled.org/${PATH}`;
const IDENTIFIER = "did:plc:abc123";

const moved = () =>
  new Response(null, {
    status: 307,
    headers: { location: `https://knot.example/${IDENTIFIER}/info/refs?service=git-upload-pack` },
  });

/** Tangled, with these answers for the repository's address and for its stars. */
const tangled = (count: () => Response, address: () => Response = moved) =>
  vi.fn<typeof fetch>(async (url) => (String(url).startsWith(HREF) ? address() : count()));

afterEach(() => {
  vi.restoreAllMocks();
});

describe("readTangled", () => {
  it("counts each person's star once, and shortens the count", async () => {
    const request = tangled(() => Response.json({ count: 1300, distinctAuthors: 1234 }));
    const repository = await readTangled(PATH, request);
    expect(repository).toEqual({ host: "Tangled", href: HREF, stars: "1.2k" });
    expect(describeRepository("Handbook", repository)).toBe("Handbook on Tangled, 1.2k stars");
    const asked = new URL(String(request.mock.lastCall?.[0]));
    expect(asked.searchParams.get("subject")).toBe(IDENTIFIER);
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
      expect(await readTangled(PATH, request)).toEqual({ host: "Tangled", href: HREF });
    }
    expect(warn).toHaveBeenCalledTimes(failures.length);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`404 for ${PATH}`));
  });

  it("refuses anything but an owner and a name", async () => {
    await expect(readTangled(HREF)).rejects.toThrow(
      'Set tangled in docs.config.ts to "owner/name"',
    );
  });
});
