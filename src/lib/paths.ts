type Search = Record<string, string>;

function withSearch(path: string, search?: Search) {
  const query = new URLSearchParams(search).toString();
  return query ? `${path}?${query}` : path;
}

function org(orgSlug: string) {
  return `/${orgSlug}`;
}

export function withoutLegacyPrefix(pathname: string) {
  return pathname.replace(/^\/o\/*/, "/");
}

export const ONBOARDING_PATH = "/onboarding";

export const paths = {
  overview: (orgSlug: string) => `${org(orgSlug)}/overview`,
  section: (orgSlug: string, section: string) => `${org(orgSlug)}/${section}`,
  monitors: (orgSlug: string, search?: Search) => withSearch(`${org(orgSlug)}/monitors`, search),
  monitor: (orgSlug: string, monitorId: string) => `${org(orgSlug)}/monitors/${monitorId}`,
  monitorEdit: (orgSlug: string, monitorId: string) => `${org(orgSlug)}/monitors/${monitorId}/edit`,
  monitorNew: (orgSlug: string, search?: Search) => withSearch(`${org(orgSlug)}/monitors/new`, search),
  monitorImport: (orgSlug: string) => `${org(orgSlug)}/monitors/import`,
  logs: (orgSlug: string, search?: Search) => withSearch(`${org(orgSlug)}/logs`, search),
  incidents: (orgSlug: string) => `${org(orgSlug)}/incidents`,
  incident: (orgSlug: string, incidentId: string) => `${org(orgSlug)}/incidents/${incidentId}`,
  incidentsList: (orgSlug: string, search?: Search) => withSearch(`${org(orgSlug)}/incidents`, search),
  statusPages: (orgSlug: string) => `${org(orgSlug)}/status-pages`,
  statusPageEdit: (orgSlug: string, pageId: string) => `${org(orgSlug)}/status-pages/${pageId}/edit`,
  publicStatus: (slug: string) => `/status/${slug}`,
  publicIncident: (slug: string, incidentId: string) => `/status/${slug}/incidents/${incidentId}`,
  publicSubscribeConfirm: (slug: string, token: string) => `/status/${slug}/subscribe/confirm?token=${token}`,
  publicUnsubscribe: (slug: string, token: string) => `/status/${slug}/unsubscribe?token=${token}`,
  alerts: (orgSlug: string) => `${org(orgSlug)}/alerts`,
  alertRules: (orgSlug: string, search?: Search) => withSearch(`${org(orgSlug)}/alerts/rules`, search),
  alertRuleNew: (orgSlug: string) => `${org(orgSlug)}/alerts/rules/new`,
  alertRule: (orgSlug: string, ruleId: string) => `${org(orgSlug)}/alerts/rules/${ruleId}`,
  alertChannels: (orgSlug: string) => `${org(orgSlug)}/alerts/channels`,
  alertHistory: (orgSlug: string, search?: Search) => withSearch(`${org(orgSlug)}/alerts/history`, search),
  dashboards: (orgSlug: string) => `${org(orgSlug)}/dashboards`,
  dashboard: (orgSlug: string, dashboardId: string, search?: Search) =>
    withSearch(`${org(orgSlug)}/dashboards/${dashboardId}`, search),
  dashboardTv: (orgSlug: string, dashboardId: string) => `${org(orgSlug)}/dashboards/${dashboardId}/tv`,
  projects: (orgSlug: string, search?: Search) => withSearch(`${org(orgSlug)}/projects`, search),
  project: (orgSlug: string, projectSlug: string, tab = "overview") =>
    `${org(orgSlug)}/projects/${projectSlug}${tab === "overview" ? "" : `/${tab}`}`,
  maintenance: (orgSlug: string, search?: Search) => withSearch(`${org(orgSlug)}/maintenance`, search),
  notifications: (orgSlug: string) => `${org(orgSlug)}/notifications`,
  billing: (orgSlug: string) => `${org(orgSlug)}/settings/billing`,
  upgrade: (orgSlug: string, search?: Search) => withSearch(`${org(orgSlug)}/upgrade`, search),
  emailConfirm: (token: string) => `/account/email/confirm?token=${token}`,
  settings: (orgSlug: string, page = "general", search?: Search) =>
    withSearch(`${org(orgSlug)}/settings/${page}`, search),
  role: (orgSlug: string, roleId: string) => `${org(orgSlug)}/settings/roles/${roleId}`,
  account: (page = "profile") => `/account/${page}`,
};
