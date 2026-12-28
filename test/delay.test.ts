import assert from "node:assert/strict";
import { test } from "node:test";
import { continuous, keepReminder, matches, sameTab, usableTime } from "../src/delay.ts";
import { delay } from "../src/preference.ts";

test("delay counts continuous visibility only; repeated observations do not postpone it", (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	let reads = 0;
	const visible = continuous(delay.default, () => {
		reads++;
	});
	visible(true);
	t.mock.timers.tick(2500);
	visible(false);
	t.mock.timers.tick(5000);
	visible(true);
	t.mock.timers.tick(2000);
	visible(true);
	t.mock.timers.tick(999);
	assert.equal(reads, 0);
	t.mock.timers.tick(1);
	assert.equal(reads, 1);
});
test("cleanup cancels even just before the deadline", (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const update = continuous(1, () => assert.fail("cancelled"));
	update(true);
	t.mock.timers.tick(999);
	update(false);
	update(false);
	t.mock.timers.tick(3000);
});
test("retain only the same valid idle answer", () => {
	assert.ok(matches(12, "none", 12));
	for (const value of [0, null, undefined, 13, "12"]) assert.ok(!matches(12, "none", value));
	for (const a of ["working", "failed", "needs-you"]) assert.ok(!matches(12, a, 12));
	for (const n of [0, -1, NaN, Infinity]) assert.ok(!matches(n, "none", n));
});
test("discard inaccessible rows and failed holds, including after a valid snapshot", () => {
	assert.ok(keepReminder("ready", true));
	assert.ok(!keepReminder("ready", false));
	assert.ok(!keepReminder("failed", true));
	assert.ok(!keepReminder("unavailable", true));
	assert.ok(!keepReminder("failed", false));
	assert.ok(keepReminder("loading", false));
});
test("missing or invalid timestamps never arm a reminder", () => {
	for (const time of [undefined, null, "42", 0, -1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER])
		assert.ok(!usableTime(time));
	assert.ok(usableTime(123456789));
});
test("only unmodified primary clicks in this tab arm reminders", () => {
	const click = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
	for (const target of ["", "_self", "_SELF"]) assert.ok(sameTab(click, target));
	for (const target of ["_blank", "other"]) assert.ok(!sameTab(click, target));
	for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) assert.ok(!sameTab({ ...click, [key]: true }, ""));
	for (const button of [1, 2]) assert.ok(!sameTab({ ...click, button }, ""));
});
