import { defineFacet } from "@earendil-works/pi-roam/v1";
import { serveSelections } from "@earendil-works/pi-roam/v1/server";
import { Preferences } from "@earendil-works/pi-roam/v1/server/preferences";
import { groups } from "./activity.ts";
import { layout } from "./layout.ts";
import { delay, showEmpty } from "./preference.ts";
export default defineFacet((host, self) => {
	self.contribute(Preferences, [showEmpty, layout, delay]);
	serveSelections(
		host,
		groups.map((group) => group.selection),
	);
});
