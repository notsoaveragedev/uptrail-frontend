import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { fakeRequest } from "@/lib/fakeRequest";
import { initials } from "@/lib/people";
import { ACCOUNT, NOTIFICATION_PREFERENCES, SECURITY } from "@/mocks/account";
import { memberStore } from "@/mocks/orgStores";
import { accountOrgStore, sessionStore } from "@/mocks/settingsStore";
import { CURRENT_MEMBER_ID } from "@/mocks/team";
import { currentUser } from "@/mocks/workspace";
import type { Account, AccountOrganization, NotificationPreference, SecurityState } from "@/types/account";
import { useRemoveMutation, useUpsertMutation } from "./optimistic";

let account = ACCOUNT;
let security = SECURITY;
let notificationPreferences = NOTIFICATION_PREFERENCES;

const ACCOUNT_KEY = ["account"] as const;
const SECURITY_KEY = ["account", "security"] as const;
const SESSIONS_KEY = ["account", "sessions"] as const;
const PREFERENCES_KEY = ["account", "notification-preferences"] as const;
const ORGANIZATIONS_KEY = ["account", "organizations"] as const;

export const accountQuery = queryOptions({
  queryKey: ACCOUNT_KEY,
  queryFn: async () => {
    await fakeRequest(250);
    return account;
  },
});

export const securityQuery = queryOptions({
  queryKey: SECURITY_KEY,
  queryFn: async () => {
    await fakeRequest(300);
    return security;
  },
});

export const sessionsQuery = queryOptions({
  queryKey: SESSIONS_KEY,
  queryFn: async () => {
    await fakeRequest(300);
    return sessionStore.list();
  },
});

export const notificationPreferencesQuery = queryOptions({
  queryKey: PREFERENCES_KEY,
  queryFn: async () => {
    await fakeRequest(300);
    return notificationPreferences;
  },
});

export const accountOrganizationsQuery = queryOptions({
  queryKey: ORGANIZATIONS_KEY,
  queryFn: async () => {
    await fakeRequest(300);
    return accountOrgStore.list();
  },
});

function useSaveValue<Value>(queryKey: readonly string[], write: (value: Value) => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (value: Value) => {
      await fakeRequest(500);
      write(value);
      return value;
    },
    onSuccess: (value) => queryClient.setQueryData(queryKey, value),
  });
}

export function useSaveAccount() {
  const queryClient = useQueryClient();
  return useSaveValue<Account>(ACCOUNT_KEY, (value) => {
    writeAccount(value);
    queryClient.invalidateQueries({ queryKey: ["members"] });
  });
}

function writeAccount(next: Account) {
  account = next;
  const { name, email } = next;
  Object.assign(currentUser, { name, email, initials: initials(name) });
  for (const org of accountOrgStore.list()) {
    const store = memberStore(org.slug);
    const member = store.get(CURRENT_MEMBER_ID);
    if (member) store.upsert({ ...member, name, email });
  }
}

export function useSaveSecurity() {
  return useSaveValue<SecurityState>(SECURITY_KEY, (value) => {
    security = value;
  });
}

export function useSaveNotificationPreferences() {
  return useSaveValue<NotificationPreference[]>(PREFERENCES_KEY, (value) => {
    notificationPreferences = value;
  });
}

export function useRevokeSessions() {
  return useRemoveMutation(SESSIONS_KEY, sessionStore);
}

export function useSaveAccountOrganization() {
  return useUpsertMutation<AccountOrganization>(ORGANIZATIONS_KEY, accountOrgStore);
}

export function useLeaveOrganizations() {
  return useRemoveMutation<AccountOrganization>(ORGANIZATIONS_KEY, accountOrgStore);
}

type EmailConfirmFailure = "expired" | "invalid" | "already_confirmed";

type EmailConfirmResult =
  { ok: true; email: string; previousEmail: string } | { ok: false; reason: EmailConfirmFailure; email: string };

const CONFIRM_FAILURES: Record<string, EmailConfirmFailure> = {
  expired: "expired",
  invalid: "invalid",
  used: "already_confirmed",
};

export function emailConfirmQuery(token: string) {
  return queryOptions({
    queryKey: ["account", "email-confirm", token],
    queryFn: async (): Promise<EmailConfirmResult> => {
      await fakeRequest(900);
      const nextEmail = account.pendingEmail ?? "meera.iyer@pixelcraft.io";
      const failure = token ? CONFIRM_FAILURES[token] : "invalid";
      if (failure)
        return { ok: false, reason: failure, email: failure === "already_confirmed" ? nextEmail : account.email };
      const previousEmail = account.email;
      writeAccount({ ...account, email: nextEmail, pendingEmail: null });
      return { ok: true, email: nextEmail, previousEmail };
    },
    staleTime: Infinity,
    retry: false,
  });
}
