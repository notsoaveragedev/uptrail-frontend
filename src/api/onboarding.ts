import { useMutation, useQueryClient } from "@tanstack/react-query";
import { newOrganization } from "@/lib/account";
import { fakeRequest } from "@/lib/fakeRequest";
import { newId } from "@/lib/ids";
import { DEFAULT_VALUES, type MonitorFormValues } from "@/lib/monitorForm";
import { isIncluded, type OnboardingDraft } from "@/lib/onboarding";
import { newProject } from "@/lib/projects";
import { blankStatusPage } from "@/lib/statusPages";
import { monitorRule } from "@/mocks/alertRuleFactory";
import { alertChannelStore, alertRuleStore } from "@/mocks/alertStore";
import { createdMonitor } from "@/mocks/monitorFactory";
import { accountOrgStore, projectStore } from "@/mocks/settingsStore";
import { statusPageStore } from "@/mocks/statusPageStore";
import { currentUser } from "@/mocks/workspace";
import type { AlertChannel } from "@/types/alerts";
import { addMonitors } from "./monitors";

export async function isStatusSlugFree(slug: string) {
  await fakeRequest(300);
  return !statusPageStore.list().some((page) => page.slug === slug);
}

export function useFinishOnboarding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (draft: OnboardingDraft) => {
      await fakeRequest(900);
      const { organization, statusPage } = draft;
      const project = newProject({ ...draft.project, description: "", tags: [] });
      const channels = newChannels(draft);
      const values = monitorValues(draft);
      const monitors = isIncluded(draft, "monitor") ? [createdMonitor(values)] : [];

      accountOrgStore.upsert(newOrganization(organization.name, organization.slug));
      projectStore.upsert(project);
      channels.forEach((channel) => alertChannelStore.upsert(channel));
      if (monitors.length) await addMonitors(queryClient, organization.slug, monitors);
      if (monitors.length && channels.length) {
        const channelIds = channels.map((channel) => channel.id);
        alertRuleStore.upsert({ ...monitorRule(monitors[0], values, null), channelIds });
      }
      if (statusPage.isEnabled)
        statusPageStore.upsert(blankStatusPage({ ...statusPage, project: project.slug }, monitors));
      await queryClient.invalidateQueries();
    },
  });
}

function monitorValues(draft: OnboardingDraft): MonitorFormValues {
  return {
    ...DEFAULT_VALUES,
    ...draft.monitor,
    project: draft.project.slug,
    createAlertRule: isIncluded(draft, "alerts"),
    channels: draft.alerts.isSlackOn ? ["email", "slack"] : ["email"],
  };
}

function newChannels(draft: OnboardingDraft): AlertChannel[] {
  if (!isIncluded(draft, "alerts")) return [];
  const { email, isSlackOn, slackUrl } = draft.alerts;
  const emailChannel: AlertChannel = {
    id: newId("ch"),
    type: "email",
    name: "Team email",
    target: email,
    verified: email === currentUser.email,
    lastTestAt: null,
  };
  const slackChannel: AlertChannel = {
    id: newId("ch"),
    type: "slack",
    name: "Slack alerts",
    target: slackUrl,
    verified: false,
    lastTestAt: null,
  };
  return isSlackOn ? [emailChannel, slackChannel] : [emailChannel];
}
