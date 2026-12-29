import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { readGitHub } from "../src/lib/github";
import { describeRepository } from "../src/lib/host";

const answer = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));
const released = (tag: string) => () => Response.json({ tag_name: tag });
const unreleased = () => Response.json({ message: "Not Found" }, { status: 404 });

/** GitHub, for a repository with this many stars, and this answer about its latest release. */
const github = (stars: number, latest: () => Response = unreleased) =>
  vi.fn<typeof fetch>(async (address) =>
    String(address).endsWith("/releases/latest")
      ? latest()
      : Response.json({ stargazers_count: stars }),
  );
const starred = (stars: number) => readGitHub("example/handbook", github(stars));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("readGitHub", () => {
  it("shortens the star count from a thousand", async () => {
    expect(await starred(1)).toEqual({
      host: "GitHub",
      href: "https://github.com/example/handbook",
      stars: "1",
      version: null,
    });
    expect((await starred(0)).stars).toBe("0");
    expect((await starred(999)).stars).toBe("999");
    expect((await starred(1234)).stars).toBe("1.2k");
  });

  it("shows the latest release as its tag names it", async () => {
    const { version } = await readGitHub("example/handbook", github(1, released("v1.2.0")));
    expect(version).toBe("v1.2.0");
  });

  it("shows no version for a repository without releases, and doesn't warn", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect((await starred(1)).version).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it("keeps the stars when only the release can't be read", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const failing = github(1, () => Response.json({}, { status: 500 }));
    expect(await readGitHub("example/handbook", failing)).toEqual({
      host: "GitHub",
      href: "https://github.com/example/handbook",
      stars: "1",
    });
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("no version"));
  });

  it("keeps the link and warns when GitHub gives neither", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const offline = vi.fn<typeof fetch>(async () => {
      throw new Error("offline");
    });
    for (const request of [answer({ message: "rate limit" }, 403), answer({}), offline]) {
      expect(await readGitHub("example/handbook", request)).toEqual({
        host: "GitHub",
        href: "https://github.com/example/handbook",
      });
    }
    expect(warn).toHaveBeenCalledTimes(6);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("403 for example/handbook"));
  });

  it("sends GITHUB_TOKEN only when it is set", async () => {
    const request = answer({ stargazers_count: 1 });
    vi.stubEnv("GITHUB_TOKEN", "");
    await readGitHub("example/handbook", request);
    expect(request.mock.lastCall?.[1]?.headers).not.toHaveProperty("Authorization");
    vi.stubEnv("GITHUB_TOKEN", "test");
    await readGitHub("example/handbook", request);
    expect(request.mock.lastCall?.[1]?.headers).toHaveProperty("Authorization", "Bearer test");
  });

  it("refuses anything but an owner and a name", async () => {
    const address = "https://github.com/example/handbook";
    await expect(readGitHub(address, answer({}))).rejects.toThrow('"owner/name"');
  });
});

describe("describeRepository", () => {
  it("says the stars in words, and leaves out a missing count", async () => {
    expect(describeRepository("Handbook", await starred(1))).toBe("Handbook on GitHub, 1 star");
    expect(describeRepository("Handbook", await starred(0))).toBe("Handbook on GitHub, 0 stars");
    expect(describeRepository("Handbook", await starred(1234))).toBe(
      "Handbook on GitHub, 1.2k stars",
    );
    expect(describeRepository("Handbook", { host: "GitHub", href: "" })).toBe("Handbook on GitHub");
  });
});
