import { afterEach, expect, it, vi } from "vite-plus/test";

const site = vi.hoisted(() => ({
  github: "example/handbook",
  tangled: "example.tngl.sh/handbook",
}));
vi.mock("@site/docs.config", () => ({ default: site }));

const tangled = { host: "Tangled", href: "https://tangled.org/example", version: "v1.2.0" };
const readGitHub = vi.hoisted(() => vi.fn());
vi.mock("../src/lib/github", () => ({ readGitHub }));
vi.mock("../src/lib/tangled", () => ({ readTangled: async () => tangled }));

afterEach(() => vi.resetModules());

it("takes the version from Tangled when GitHub has no releases", async () => {
  readGitHub.mockResolvedValue({
    host: "GitHub",
    href: "https://github.com/example",
    version: null,
  });
  const { released, repository } = await import("../src/lib/repository");
  expect(repository?.host).toBe("GitHub");
  expect(released).toBe(tangled);
});

it("takes the version from GitHub when it has a release", async () => {
  readGitHub.mockResolvedValue({ host: "GitHub", href: "", version: "v2.0.0" });
  const { released } = await import("../src/lib/repository");
  expect(released).toMatchObject({ host: "GitHub", version: "v2.0.0" });
});

it("shows no version when GitHub doesn't answer, because Tangled's may be older", async () => {
  readGitHub.mockResolvedValue({ host: "GitHub", href: "https://github.com/example" });
  const { released } = await import("../src/lib/repository");
  expect(released).toMatchObject({ host: "GitHub" });
  expect(released?.version).toBeUndefined();
});
