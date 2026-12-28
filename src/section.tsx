import { Button, SideNavigation } from "@earendil-works/elanor-react";
import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { ErrorLine, KeyboardArrowDownIcon, useAction, useMessages, useSelection } from "@earendil-works/pi-roam/v1/web";
import { type RailModel, RailRowView } from "@earendil-works/pi-roam/v1/web/coding";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { useState } from "react";
import type { groups } from "./activity.ts";
import { layout, shownGroups } from "./layout.ts";
import { messages } from "./messages.ts";
import { pulsePlugin as pulse } from "./plugin.ts";
import { delay, groupState, showEmpty } from "./preference.ts";
import { useReminders } from "./reminders.tsx";
import { countLabel, shortcut } from "./rows.ts";
import styles from "./section.module.css";

const screen = pulse.id("sidebar");
function Section({ root, model, group }: { root: WorkspaceId; model: RailModel; group: (typeof groups)[number] }) {
	const [keepEmpty] = usePreference(showEmpty);

	const list = useSelection(group.selection, { workspace: root, screen });
	const [seconds] = usePreference(delay);
	const { items, watch, remember } = useReminders(
		list.kind === "ready" ? list.rows : [],
		group.status === "unread" ? seconds : 0,
	);
	if (list.kind === "failed") return <ErrorLine text={list.error} />;
	if (list.kind !== "ready") return null;
	const state = groupState(items.length, keepEmpty);
	if (state === "hidden") return null;
	// Reset a manual fold only when a new batch arrives after an empty list.
	return (
		<>
			{watch}
			<Group key={state} list={{ ...list, rows: items }} model={model} group={group} remember={remember} />
		</>
	);
}
type List = ReturnType<typeof useSelection<WorkspaceId>>;
function Group({
	remember,
	list,
	model,
	group,
}: {
	remember: ReturnType<typeof useReminders>["remember"];
	list: Extract<List, { kind: "ready" }>;
	model: RailModel;
	group: (typeof groups)[number];
}) {
	const { t, locale } = useMessages(messages);
	const action = useAction();
	const [expanded, setOpen] = useState(true);
	const empty = list.rows.length === 0;
	const open = !empty && expanded;
	const label = t(group.status);
	return (
		<SideNavigation.Root className={styles.group} data-pulse={group.status} aria-label={label}>
			<Button
				className={styles.toggle}
				hierarchy="tertiary"
				aria-expanded={open}
				aria-disabled={empty}
				tabIndex={empty ? -1 : 0}
				onClick={empty ? undefined : () => setOpen(!open)}
			>
				<span aria-hidden className={styles.arrow}>
					<KeyboardArrowDownIcon />
				</span>
				<span data-pulse-label="">{label}</span>
				<span className={styles.count}>{countLabel(list.rows.length, list.moreAfter, locale)}</span>
			</Button>
			{open && (
				<>
					<SideNavigation.List
						className={styles.items}
						onClickCapture={(e) => {
							if (
								e.button !== 0 ||
								e.ctrlKey ||
								e.metaKey ||
								e.shiftKey ||
								e.altKey ||
								!(e.target instanceof Element)
							)
								return;
							const id = e.target.closest("a")?.closest("[data-pulse-row]")?.getAttribute("data-pulse-row");
							const row = list.rows.find((r) => r.row === id);
							if (row) remember(row);
						}}
					>
						{list.rows.map((row) => (
							<SideNavigation.Item key={row.row} data-pulse-row={row.row}>
								<RailRowView model={model} row={shortcut(row)} />
							</SideNavigation.Item>
						))}
					</SideNavigation.List>
					{list.moreAfter && (
						<Button hierarchy="tertiary" pending={action.pending} onClick={() => action.run(list.more)}>
							{t("more")}
						</Button>
					)}
					<ErrorLine text={action.error} />
				</>
			)}
		</SideNavigation.Root>
	);
}

export function Panel({ root, model }: { root: WorkspaceId; model: RailModel }) {
	const [settings] = usePreference(layout);
	return (
		<div data-pulse-panel="" className={styles.panel}>
			{shownGroups(settings).map((group) => (
				<Section key={`${root}:${group.status}`} root={root} model={model} group={group} />
			))}
		</div>
	);
}
