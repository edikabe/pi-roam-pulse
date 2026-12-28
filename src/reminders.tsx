import type { SelectionRow, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useWorkspace } from "@earendil-works/pi-roam/v1/web";
import { useCallback, useEffect, useState } from "react";
import { keepReminder, matches, sameTab, usableTime } from "./delay.ts";
import { track } from "./visibility.ts";

type Row = SelectionRow<WorkspaceId>;
const children = ["children"] as const;
// Follow the parent even after the native unread selection drops the row.
function Watch({ row, seconds, remove }: { row: Row; seconds: number; remove: (row: Row) => void }) {
	const hold = useWorkspace(row.parent, children);
	const current =
		hold.kind === "ready" ? hold.held.data.children.rows.find((child) => child.workspace === row.row) : undefined;
	const p = current?.presence;
	const at = Number(row.summary?.answeredAt);
	const valid = p?.kind === "present" && matches(at, p.attention, p.summary?.answeredAt) && current?.name === row.name;
	useEffect(() => {
		if (!keepReminder(hold.kind, valid)) {
			remove(row);
			return;
		}
		return track(row.row, at, seconds, () => remove(row));
	}, [hold.kind, valid, at, row, remove, seconds]);
	return null;
}
export function useReminders(rows: readonly Row[], seconds: number) {
	const [pending, set] = useState<Row[]>([]);
	const remove = useCallback((row: Row) => set((old) => old.filter((r) => r !== row)), []);
	useEffect(() => {
		if (!seconds) set([]);
	}, [seconds]);
	// Pulse and the native tree both render RailRowView. Capture before navigation
	// removes the answer from Pi's unread selection, without handling the navigation.
	useEffect(() => {
		if (!seconds || !rows.length) return;
		const capture = (event: MouseEvent) => {
			if (!(event.target instanceof Element)) return;
			const link = event.target.closest<HTMLAnchorElement>("a[data-coding-row]");
			if (!link || !sameTab(event, link.target)) return;
			const row = rows.find((candidate) => candidate.row === link.dataset.codingRow);
			if (!row || !usableTime(row.summary?.answeredAt)) return;
			set((old) => (old.some((r) => r.row === row.row) ? old : [row, ...old]));
		};
		document.addEventListener("click", capture, true);
		return () => document.removeEventListener("click", capture, true);
	}, [rows, seconds]);
	const extra = seconds ? pending.filter((r) => !rows.some((n) => n.row === r.row)) : [];
	return {
		items: [...extra, ...rows],
		watch: seconds ? pending.map((row) => <Watch key={row.row} row={row} seconds={seconds} remove={remove} />) : null,
	};
}
