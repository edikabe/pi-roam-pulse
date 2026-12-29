import assert from "node:assert/strict";
import { test } from "node:test";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { groups, railOrder } from "../src/activity.ts";
import { labels } from "../src/messages.ts";
import { countLabel, shortcut, shortcutAttributes } from "../src/rows.ts";

test("between Dock and Pinned; all three live queries include nested sessions only, newest first", () => {
	assert.equal(railOrder, 6);
	assert.deepEqual(
		groups.map((g) => g.status),
		["unread", "working", "failed"],
	);
	for (const {
		selection: { spec },
	} of groups) {
		assert.equal(spec.depth, "below");
		assert.deepEqual(spec.rows, { kind: "kinds", kinds: ["pi.sessions.session"] });
		assert.deepEqual(spec.sort, [{ by: "touchedAt", dir: "desc" }]);
	}
});
test("errors and active runs precede old unread answers; idle sessions require a read mark behind the answer", () => {
	assert.deepEqual(
		groups.map((g) => g.selection.spec.where),
		[
			{
				op: "and",
				conditions: [
					{ op: "attention", values: ["none"] },
					{ op: "before", mark: "pi.sessions.read-at", field: "summary.answeredAt" },
				],
			},
			{ op: "attention", values: ["working"] },
			{ op: "attention", values: ["failed"] },
		],
	);
});
test("native row keeps the original nested target, viewer marks and failure state", () => {
	const row = ids.workspace("session"),
		parent = ids.workspace("folder"),
		kind = ids.kind("pi.sessions.session");
	const facts = {
		marks: { "pi.sessions.read-at": 5 },
		summary: { answeredAt: 8 },
		attention: "failed" as const,
		touchedAt: ids.epochMs(10),
	};
	assert.deepEqual(shortcut({ row, parent, kind, name: "Review", ...facts }), {
		kind: "workspace",
		workspace: row,
		workspaceKind: kind,
		name: "Review",
		path: [parent, row],
		presence: { kind: "present", ...facts },
		access: undefined,
	});
});
test("counts mark incomplete pages and respect the reader locale", () => {
	assert.equal(countLabel(1, false, "fr"), "1");
	assert.equal(countLabel(1000, true, "en"), "1,000+");
	assert.equal(countLabel(1000, false, "fr"), "1\u202f000");
});
test("English fallback and French labels have matching keys and no placeholders", () => {
	assert.deepEqual(Object.keys(labels), ["en", "fr"]);
	assert.deepEqual(Object.keys(labels.fr).sort(), Object.keys(labels.en).sort());
	for (const locale of Object.values(labels)) for (const text of Object.values(locale)) assert.match(text, /^[^{}]+$/);
});

import { groupState, showEmpty } from "../src/preference.ts";

test("empty headings are visible by default and can be hidden without hiding activity", () => {
	assert.equal(showEmpty.default, true);
	assert.equal(groupState(0, true), "empty");
	assert.equal(groupState(0, false), "hidden");
	for (const enabled of [true, false]) assert.equal(groupState(1, enabled), "active");
});

test("Pulse rows opt into session styling without creating a second tree identity", () => {
	const id = ids.workspace("session");
	assert.deepEqual(shortcutAttributes(id), { "data-pulse-row": id, "data-coding-item-of": "session" });
});
