import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { describeRepository, readRepository } from "../src/lib/github";

const answer = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));
const starred = (stars: number) =>
  readRepository("example/handbook", answer({ stargazers_count: stars }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("readRepository", () => {
  it("shortens the star count from a thousand", async () => {
    expect(await starred(1)).toEqual({ href: "https://github.com/example/handbook", stars: "1" });
    expect((await starred(0)).stars).toBe("0");
    expect((await starred(999)).stars).toBe("999");
    expect((await starred(1234)).stars).toBe("1.2k");
  });

  it("keeps the link and warns when GitHub gives no count", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const offline = vi.fn<typeof fetch>(async () => {
      throw new Error("offline");
    });
    for (const request of [answer({ message: "rate limit" }, 403), answer({}), offline]) {
      expect(await readRepository("example/handbook", request)).toEqual({
        href: "https://github.com/example/handbook",
      });
    }
    expect(warn).toHaveBeenCalledTimes(3);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("403 for example/handbook"));
  });

  it("sends GITHUB_TOKEN only when it is set", async () => {
    const request = answer({ stargazers_count: 1 });
    vi.stubEnv("GITHUB_TOKEN", "");
    await readRepository("example/handbook", request);
    expect(request.mock.lastCall?.[1]?.headers).not.toHaveProperty("Authorization");
    vi.stubEnv("GITHUB_TOKEN", "test");
    await readRepository("example/handbook", request);
    expect(request.mock.lastCall?.[1]?.headers).toHaveProperty("Authorization", "Bearer test");
  });

  it("refuses anything but an owner and a name", async () => {
    const address = "https://github.com/example/handbook";
    await expect(readRepository(address, answer({}))).rejects.toThrow('"owner/name"');
  });
});

describe("describeRepository", () => {
  it("says the stars in words, and leaves out a missing count", async () => {
    expect(describeRepository("Handbook", await starred(1))).toBe("Handbook on GitHub, 1 star");
    expect(describeRepository("Handbook", await starred(0))).toBe("Handbook on GitHub, 0 stars");
    expect(describeRepository("Handbook", await starred(1234))).toBe(
      "Handbook on GitHub, 1.2k stars",
    );
    expect(describeRepository("Handbook", { href: "" })).toBe("Handbook on GitHub");
  });
});
