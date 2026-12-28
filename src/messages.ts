import type { Status } from "./activity.ts";
import { pulsePlugin as pulse } from "./plugin.ts";
export const labels = {
	en: {
		delay: "Reading delay",
		immediate: "Immediate",
		scope: "For unread answers opened from Pulse or the session tree. Reminders last until this sidebar closes or the page reloads. Pi marks answers read immediately.",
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
		delay: "Délai de lecture",
		immediate: "Immédiat",
		scope: "Pour les réponses à lire ouvertes depuis Pulse ou l’arborescence des sessions. Les rappels disparaissent à la fermeture du panneau ou au rechargement. Pi marque les réponses comme lues immédiatement.",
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
	Record<
		Status | "delay" | "immediate" | "scope" | "display" | "sections" | "up" | "down" | "more" | "title" | "empty",
		string
	>
>;
export const messages = pulse.messages(labels);
