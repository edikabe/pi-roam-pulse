import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { MonitoringIcon } from "@earendil-works/pi-roam/v1/web";
import { CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import { preferenceSection } from "@earendil-works/pi-roam/v1/web/preferences";
import { railOrder } from "./activity.ts";
import { Settings } from "./control.tsx";
import { messages } from "./messages.ts";
import { pulsePlugin as pulse } from "./plugin.ts";
import { Panel } from "./section.tsx";
export default defineFacet((_host, self) => {
	self.contribute(Translations, messages.translations);
	preferenceSection(self, {
		name: "pulse",
		icon: MonitoringIcon,
		title: messages.message("title"),
		component: Settings,
	});
	self.contribute(CodingRailSections, [
		{ slot: "body", part: pulse.id("activity"), order: railOrder, component: Panel },
	]);
});
