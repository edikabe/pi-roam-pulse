export function usableTime(at: unknown): at is number {
	return typeof at === "number" && at > 0 && Number.isSafeInteger(at) && Number.isFinite(new Date(at).getTime());
}
export function keepReminder(state: "loading" | "ready" | "failed" | "unavailable", valid: boolean) {
	return state === "loading" || (state === "ready" && valid);
}
// A reminder belongs to one answer, never to the session's next run.
export function matches(at: number, attention: string, latest: unknown) {
	return attention === "none" && usableTime(at) && latest === at;
}
export function continuous(
	seconds: number,
	done: () => void,
	clock: Pick<typeof globalThis, "setTimeout" | "clearTimeout"> = globalThis,
) {
	let timer: ReturnType<typeof setTimeout> | undefined;
	return (visible: boolean) => {
		if (!visible) {
			clock.clearTimeout(timer);
			timer = undefined;
		} else if (timer === undefined) timer = clock.setTimeout(done, seconds * 1000);
	};
}

export function sameTab(
	event: Pick<MouseEvent, "button" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">,
	target: string,
) {
	return (
		event.button === 0 &&
		!event.ctrlKey &&
		!event.metaKey &&
		!event.altKey &&
		!event.shiftKey &&
		(!target || target.toLowerCase() === "_self")
	);
}
