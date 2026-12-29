import type { SelectionRow, WorkspaceId } from "@earendil-works/pi-roam/v1";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";
export type ShortcutRow = Pick<
	SelectionRow<WorkspaceId>,
	"row" | "parent" | "name" | "kind" | "marks" | "attention" | "summary" | "touchedAt"
>;
export function shortcut({ row, kind, parent, name, touchedAt, attention, summary, marks }: ShortcutRow): RailRow {
	return {
		kind: "workspace",
		workspace: row,
		workspaceKind: kind,
		name,
		path: [parent, row],
		presence: { kind: "present", touchedAt, attention, summary, marks },
		access: undefined,
	};
}
export function countLabel(count: number, more: boolean, locale: string | undefined) {
	return count.toLocaleString(locale) + (more ? "+" : "");
}
