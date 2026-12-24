type SettingsNavItem = { key: string; label: string; permission: string };

export const SETTINGS_NAV: SettingsNavItem[] = [
  { key: "general", label: "General", permission: "org:settings" },
  { key: "members", label: "Members", permission: "member:read" },
  { key: "roles", label: "Roles", permission: "role:read" },
  { key: "billing", label: "Usage & billing", permission: "billing:read" },
  { key: "api-keys", label: "API keys", permission: "apikey:manage" },
  { key: "audit-log", label: "Audit log", permission: "auditlog:view" },
];
