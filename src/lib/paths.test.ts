import { describe, expect, it } from "vitest";
import { findNavItem } from "./navigation";
import { paths, withoutLegacyPrefix } from "./paths";
import { createOrganizationSchema, projectSchema } from "./schemas";

describe("organization paths", () => {
  it("puts every section directly under the organization", () => {
    expect(paths.overview("acme")).toBe("/acme/overview");
    expect(paths.section("acme", "monitors")).toBe("/acme/monitors");
  });

  it("finds the nav item for a page", () => {
    expect(findNavItem("/acme/overview")?.label).toBe("Overview");
    expect(findNavItem("/acme/alerts/rules")?.label).toBe("Alerts");
    expect(findNavItem("/acme/upgrade")).toBeUndefined();
  });

  it("drops the old /o prefix and never points to another site", () => {
    expect(withoutLegacyPrefix("/o/acme/monitors")).toBe("/acme/monitors");
    expect(withoutLegacyPrefix("/o")).toBe("/");
    expect(withoutLegacyPrefix("/o//evil.com")).toBe("/evil.com");
  });
});

describe("reserved organization slugs", () => {
  it("rejects our own addresses for organizations only", () => {
    expect(createOrganizationSchema.safeParse({ name: "Status", slug: "status" }).success).toBe(false);
    expect(createOrganizationSchema.safeParse({ name: "Acme", slug: "acme" }).success).toBe(true);
    expect(projectSchema.safeParse({ name: "Status", slug: "status", description: "" }).success).toBe(true);
  });
});
