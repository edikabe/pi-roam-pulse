import assert from "node:assert/strict";
import { test } from "node:test";
import { type Layout, layout, move, ordered, shownGroups, toggle } from "../src/layout.ts";

const original = layout.default;
const shown = (value: Layout) => shownGroups(value).map((g) => g.status);
test("moving one section keeps the default intact and stops at both ends", () => {
	assert.equal(move(original, "unread", -1), original);
	assert.equal(move(original, "failed", 1), original);
	const first = move(original, "working", -1);
	assert.deepEqual(shown(first), ["working", "unread", "failed"]);
	assert.deepEqual(move(first, "working", 1), original);
	assert.deepEqual(shown(original), ["unread", "working", "failed"]);
});
test("hidden sections keep their position; hiding every section is reversible", () => {
	let value = original;
	for (const key of original.order) value = toggle(value, key, false);
	assert.deepEqual(shown(value), []);
	value = move(value, "failed", -1);
	assert.deepEqual(shown(toggle(value, "working", true)), ["working"]);
	assert.deepEqual(shown(toggle(toggle(value, "working", true), "failed", true)), ["failed", "working"]);
});
test("incomplete or duplicated orders still expose every control once", () => {
	assert.deepEqual(ordered([]), original.order);
	assert.deepEqual(ordered(["failed", "failed"]), ["failed", "unread", "working"]);
});
