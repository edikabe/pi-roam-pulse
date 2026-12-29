import assert from "node:assert/strict";
import { test } from "node:test";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { manualParent, mergeManual } from "../src/manual.ts";
import type { ShortcutRow } from "../src/rows.ts";

const root = ids.workspace("root"),
	parent = ids.workspace("folder"),
	id = ids.workspace("one");
const row: ShortcutRow = {
	row: id,
	parent,
	name: "One",
	kind: ids.kind("pi.sessions.session"),
	marks: {},
	summary: {},
	attention: "none",
	touchedAt: ids.epochMs(10),
};
test("manual sessions must be present below this root", () => {
	const session = { workspace: id, present: true, kind: row.kind };
	const path = [
		{ workspace: root, present: true, kind: "pi" },
		{ workspace: parent, present: true, kind: "folder" },
	];
	assert.equal(manualParent(root, id, [...path, session]), parent);
	for (const bad of [
		[],
		[session],
		path,
		[...path, { ...session, present: false }],
		[...path, { ...session, kind: "folder" }],
	])
		assert.equal(manualParent(root, id, bad), undefined);
});
test("manual marks need no answer; native answers and reminders win without duplicates", () => {
	const other = { ...row, row: ids.workspace("two"), touchedAt: ids.epochMs(20) };
	const found = new Map([[id, row]]);
	assert.deepEqual(mergeManual([other], [id, id], found), [other, row]);
	const native = { ...row, summary: { answeredAt: 8 } };
	assert.deepEqual(mergeManual([native], [id], found), [native]);
	assert.deepEqual(mergeManual([], [], found), []);
	assert.deepEqual(mergeManual([], [id], new Map()), []);
	for (const attention of ["working", "failed", "needs-you"] as const)
		assert.deepEqual(mergeManual([], [id], new Map([[id, { ...row, attention }]])), []);
});
