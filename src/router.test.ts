import type { RouteObject } from "react-router";
import { expect, it, vi } from "vitest";
import { RESERVED_ORG_SLUGS } from "@/lib/reservedSlugs";

vi.mock("react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router")>()),
  createBrowserRouter: (routes: RouteObject[]) => ({ routes }),
}));

function topLevelNames(routes: RouteObject[]): string[] {
  return routes.flatMap((route) => (route.path ? route.path.split("/")[0] : topLevelNames(route.children ?? [])));
}

it("reserves every top-level address", async () => {
  const { router } = await import("./router");
  const names = topLevelNames(router.routes as RouteObject[]).filter((name) => !/^[:*]/.test(name));
  expect(names).toContain("login");
  expect(names.filter((name) => !RESERVED_ORG_SLUGS.has(name))).toEqual([]);
}, 20_000);
