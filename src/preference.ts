import { bool } from "@earendil-works/pi-roam/v1";
import { pulsePlugin } from "./plugin.ts";
export const showEmpty = pulsePlugin.preference<boolean>("show-empty", { version: 1, schema: bool(), default: true });
export function groupState(count: number, keepEmpty: boolean) {
	if (count > 0) return "active";
	return keepEmpty ? "empty" : "hidden";
}
