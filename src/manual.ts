import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import type { ShortcutRow } from "./rows.ts";

export function manualParent(
	root: WorkspaceId,
	id: WorkspaceId,
	path: readonly { workspace: WorkspaceId; kind: string; present: boolean }[],
) {
	const last = path.at(-1);
	if (
		!last?.present ||
		last.workspace !== id ||
		last.kind !== SessionWorkspace.name ||
		root === id ||
		!path.some((p) => p.workspace === root)
	)
		return;
	return path.at(-2)?.workspace;
}
export function mergeManual(
	rows: readonly ShortcutRow[],
	ids: readonly WorkspaceId[],
	found: ReadonlyMap<WorkspaceId, ShortcutRow>,
) {
	const seen = new Set(rows.map((r) => r.row));
	const extra: ShortcutRow[] = [];
	for (const id of ids) {
		const row = found.get(id);
		if (!row || row.attention !== "none" || seen.has(id)) continue;
		seen.add(id);
		extra.push(row);
	}
	return extra.length ? [...extra, ...rows].sort((a, b) => b.touchedAt - a.touchedAt) : rows;
}
