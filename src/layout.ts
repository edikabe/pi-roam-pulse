import { arr, bool, obj, oneOf, type Static } from "@earendil-works/pi-roam/v1";
import { groups, type Status } from "./activity.ts";
import { pulsePlugin } from "./plugin.ts";

const schema = obj({
	order: arr(oneOf("unread", "working", "failed"), { max: 3 }),
	enabled: obj({ working: bool(), unread: bool(), failed: bool() }),
});
export type Layout = Static<typeof schema>;
const initial = groups.map((group) => group.status);
export const layout = pulsePlugin.preference<Layout>("layout", {
	version: 1,
	schema,
	default: { order: initial, enabled: { working: true, unread: true, failed: true } },
});
// Fill incomplete orders and ignore duplicates so every switch stays reachable.
export function ordered(order: readonly Status[]) {
	return [...new Set([...order, ...initial])];
}
export function shownGroups(value: Layout) {
	return ordered(value.order)
		.filter((status) => value.enabled[status])
		.map((status) => groups.find((group) => group.status === status)!);
}
export function move(value: Layout, status: Status, delta: -1 | 1): Layout {
	const order = ordered(value.order);
	const from = order.indexOf(status);
	const to = from + delta;
	if (to < 0 || to >= order.length) return value;
	order.splice(from, 1);
	order.splice(to, 0, status);
	return { ...value, order };
}
export function toggle(value: Layout, status: Status, on: boolean): Layout {
	return { ...value, enabled: { ...value.enabled, [status]: on } };
}
