import { allOf, attention, unread } from "@earendil-works/pi-roam/v1";
import { ReadAt, SessionSummary, SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { pulsePlugin as pulse } from "./plugin.ts";

// Filter before paging: a busy or failed session can still have an older unread answer.
const filters = {
	failed: attention("failed"),
	unread: allOf(attention("none"), unread(ReadAt, SessionSummary.field("answeredAt"))),
	working: attention("working"),
};
export type Status = keyof typeof filters;
function group(status: Status) {
	return {
		status,
		selection: pulse.selection(status, {
			kinds: [SessionWorkspace],
			depth: "below",
			where: filters[status],
			sort: [{ by: "touchedAt", dir: "desc" }],
		}),
	};
}
export const railOrder = 6;
export const groups = [group("unread"), group("working"), group("failed")];
