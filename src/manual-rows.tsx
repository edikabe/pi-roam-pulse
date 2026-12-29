import { arr, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { plugin, useLocate, usePageSlot, useRegistry, useWorkspace } from "@earendil-works/pi-roam/v1/web";
import { CodingRailActions } from "@earendil-works/pi-roam/v1/web/coding";
import { useCallback, useLayoutEffect, useState } from "react";
import { manualParent, mergeManual } from "./manual.ts";
import type { ShortcutRow } from "./rows.ts";

// Read-only mirror of Tuning's v1 slot. Its clear action is registered only while markers are enabled and ready.
const tuning = plugin("edikabe.tuning");
const marks = tuning.pageSlot<WorkspaceId[]>("unread-ids", {
	initial: [],
	stored: { version: 1, schema: arr(WorkspaceId, { max: 500 }) },
});
type Update = (id: WorkspaceId, row?: ShortcutRow) => void;
function Resolve({ root, id, update }: { root: WorkspaceId; id: WorkspaceId; update: Update }) {
	const location = useLocate({ kind: "workspace", workspace: id });
	const parent = location.kind === "ready" ? manualParent(root, id, location.path) : undefined;
	const hold = useWorkspace(parent, ["children"]);
	const child = hold.kind === "ready" ? hold.held.data.children.rows.find((c) => c.workspace === id) : undefined;
	useLayoutEffect(() => {
		if (!parent || child?.presence.kind !== "present") return;
		update(id, { ...child.presence, row: id, parent, name: child.name, kind: child.kind });
		return () => update(id);
	}, [parent, child, id, update]);
	return null;
}
export function useManual(root: WorkspaceId, active: boolean, rows: readonly ShortcutRow[]) {
	const actions = useRegistry(CodingRailActions);
	const [stored] = usePageSlot(marks);
	const ids = active && actions?.some((a) => a.id === tuning.id("clear-unread")) ? stored : [];
	const [found, set] = useState(new Map<WorkspaceId, ShortcutRow>());
	const update = useCallback<Update>(
		(id, row) =>
			set((old) => {
				const next = new Map(old);
				if (row) next.set(id, row);
				else next.delete(id);
				return next;
			}),
		[],
	);
	return {
		items: mergeManual(rows, ids, found),
		watch: ids.map((id) => <Resolve key={id} root={root} id={id} update={update} />),
	};
}
