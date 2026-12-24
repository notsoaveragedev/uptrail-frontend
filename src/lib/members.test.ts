import { describe, expect, it } from "vitest";
import { MEMBERS, ROLES } from "@/mocks/team";
import { expandPermissions } from "./permissions";
import { checkInviteEmails, filterMembers, holdersText, isLastOwner, memberEditCheck, newInvitation } from "./members";

const admin = expandPermissions(ROLES.find((role) => role.key === "admin")!.permissions);
const owner = MEMBERS.find((member) => member.roleId === "role_owner")!;
const editor = MEMBERS.find((member) => member.roleId === "role_editor")!;

describe("member safeguards", () => {
  it("protects the only owner", () => {
    expect(isLastOwner(owner, MEMBERS)).toBe(true);
    expect(memberEditCheck(owner, MEMBERS, ROLES, admin).allowed).toBe(false);
  });

  it("lets an admin edit an editor", () => {
    expect(memberEditCheck(editor, MEMBERS, ROLES, admin)).toEqual({ allowed: true, reason: null });
  });
});

describe("role holders", () => {
  it("counts and filters members who hold the role in one project only", () => {
    const visible = filterMembers(MEMBERS, { query: "", roles: ["role_editor"] });
    expect(holdersText(MEMBERS, "role_editor")).toBe("4 members, 1 by project");
    expect(visible).toHaveLength(4);
  });
});

describe("checkInviteEmails", () => {
  it("lets an expired invite be sent again", () => {
    const invitation = newInvitation("new@x.io", "role_viewer", "Meera Iyer");
    const check = (now: number) => checkInviteEmails(["new@x.io"], MEMBERS, [invitation], now)[0].problem;
    expect(check(invitation.expiresAt - 1)).toBe("Already invited");
    expect(check(invitation.expiresAt)).toBeNull();
  });

  it("flags invalid, duplicate and existing addresses", () => {
    const checks = checkInviteEmails(["new@x.io", "nope", "new@x.io", owner.email], MEMBERS, [], 0);
    expect(checks.map((check) => check.problem)).toEqual([null, "Not a valid email", "Duplicate", "Already a member"]);
  });
});
