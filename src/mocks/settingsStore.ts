import { ACCOUNT_ORGANIZATIONS, SESSIONS } from "./account";
import { createCollectionStore } from "./collectionStore";
import { MAINTENANCE_WINDOWS } from "./maintenance";
import { NOTIFICATIONS } from "./notifications";
import { PROJECTS } from "./projects";

export const projectStore = createCollectionStore(PROJECTS);
export const maintenanceStore = createCollectionStore(MAINTENANCE_WINDOWS);
export const notificationStore = createCollectionStore(NOTIFICATIONS);
export const sessionStore = createCollectionStore(SESSIONS);
export const accountOrgStore = createCollectionStore(ACCOUNT_ORGANIZATIONS);
