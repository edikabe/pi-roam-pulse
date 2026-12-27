import type { Status } from "./activity.ts";
import { pulsePlugin as pulse } from "./plugin.ts";
export const labels = {
	en: {
		display: "Display",
		sections: "Sections",
		up: "Move up",
		down: "Move down",
		title: "Pulse",
		empty: "Show empty sections",
		failed: "Errors",
		unread: "Unread answers",
		working: "Working",
		more: "Show more",
	},
	fr: {
		display: "Affichage",
		sections: "Rubriques",
		up: "Monter",
		down: "Descendre",
		title: "Pulse",
		empty: "Afficher les sections vides",
		failed: "En erreur",
		unread: "Réponses à lire",
		working: "En réflexion",
		more: "Afficher plus",
	},
} satisfies Record<
	"en" | "fr",
	Record<Status | "display" | "sections" | "up" | "down" | "more" | "title" | "empty", string>
>;
export const messages = pulse.messages(labels);
