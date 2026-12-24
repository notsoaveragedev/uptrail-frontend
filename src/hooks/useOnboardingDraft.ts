import { useState } from "react";
import { emptyDraft, withoutSlackUrl, type OnboardingDraft } from "@/lib/onboarding";
import { readJson, removeStored, writeJson } from "@/lib/storage";
import { currentUser } from "@/mocks/workspace";

const DRAFT_KEY = "uptrail:onboarding";

export function useOnboardingDraft() {
  const [draft, setDraft] = useState<OnboardingDraft>(() => readJson(DRAFT_KEY, emptyDraft(currentUser.email)));

  function update(next: OnboardingDraft) {
    setDraft(next);
    writeJson(DRAFT_KEY, withoutSlackUrl(next));
  }

  return [draft, update, () => removeStored(DRAFT_KEY)] as const;
}
