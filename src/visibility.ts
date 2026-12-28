import { continuous } from "./delay.ts";
// Only the Coding frame exposes the session id. Never count an older answer or the entire frame.
export function track(session: string, at: number, seconds: number, done: () => void) {
	const stamp = new Date(at).toISOString();
	const selector = `[data-coding-session="${CSS.escape(session)}"]`;
	const update = continuous(seconds, done);
	let row: Element | undefined;
	let visible = false;
	const change = () => update(visible && !document.hidden && !!row?.isConnected);
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries)
				if (entry.target === row) {
					visible = entry.isIntersecting && entry.intersectionRect.height > 0;
					change();
				}
		},
		{ threshold: [0, 0.00001] },
	);
	const scan = () => {
		const frame = document.querySelector(selector);
		const time = frame?.querySelector(
			`[data-transcript-answer="final"] [data-transcript-answer-foot] time[datetime="${stamp}"]`,
		);
		const next = time?.closest("[data-transcript-answer]") ?? undefined;
		if (next === row) return;
		observer.disconnect();
		row = next;
		visible = false;
		change();
		if (row) observer.observe(row);
	};
	const mutations = new MutationObserver(scan);
	mutations.observe(document.body, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: ["datetime", "data-coding-session"],
	});
	document.addEventListener("visibilitychange", change);
	scan();
	return () => {
		mutations.disconnect();
		observer.disconnect();
		document.removeEventListener("visibilitychange", change);
		update(false);
	};
}
