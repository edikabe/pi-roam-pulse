import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before, test } from "node:test";
import {
	BACKGROUND_CONTEXT as ctx,
	type SessionId,
	sessionOf,
	until,
	uuidv7,
	Workspace,
	withTicks,
} from "@earendil-works/pi-roam/v1";
import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { AgentConversation, ReadAt, ROOT_MAIN, SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	BROWSER_SKIP,
	callAnswer,
	DESKTOP,
	ids,
	type OpenedPage,
	openPage,
	owner,
	TEST_MODEL_PROVIDER,
	testModelProvider,
	within,
} from "@earendil-works/pi-roam/v1/testing";

// Keep the Pi Roam host outside the tested source tree, as in a local folder install.
// Chord refuses published contracts from a node_modules inside the plugin under test.
let staged: string;
const plugins = [TEST_MODEL_PROVIDER];
before(async () => {
	staged = await mkdtemp(join(tmpdir(), "pulse-page-"));
	const sources = [join(import.meta.dirname, "..")];
	if (process.env.PULSE_TUNING) sources.push(process.env.PULSE_TUNING);
	for (const source of sources) {
		const dest = join(staged, basename(source));
		await cp(source, dest, {
			recursive: true,
			filter: (path) => !["node_modules", ".git", "test"].includes(basename(path)),
		});
		plugins.push(dest);
	}
});
after(async () => {
	if (staged) await rm(staged, { recursive: true, force: true });
});
async function submit(page: OpenedPage, session: SessionId) {
	const client = await page.server.client(page.as, ctx);
	await client.root(async (root) => {
		const feed = await root.get(AgentConversation, { session, conversation: ROOT_MAIN });
		await withTicks(feed, "send")!.submit(
			{ parts: ["Inspect the toolbar."], whenBusy: "steer", requestId: uuidv7() },
			root,
		);
	}, ctx);
}

async function preference(page: OpenedPage, key: "language" | "theme", value: string) {
	const client = await page.server.client(page.as, ctx);
	await client.root(
		async (root) => (await root.get(MyPreferences, { key: `pi.chrome.${key}` })).set({ version: 1, value }, root),
		ctx,
	);
}
test("Native session shortcuts: activity, language, fold, read", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
	const b = page.browser;
	try {
		const pi = await page.server.host.root(async (root) => (await root.get(Things, {})).pi({}, root), ctx);
		const provider = await testModelProvider(
			page.server,
			{
				workspace: pi,
				by: page.as,
				script: [
					`Initial answer${"\n\nEarlier paragraph.".repeat(55)}`,
					callAnswer("bash", { command: "sleep 2" }),
					"Next answer",
					"Before reload",
					"Third answer",
				],
			},
			ctx,
		);
		const model = { provider, model: ids.model("faux-1"), thinking: "off" } as const;
		const make = (name: string) =>
			page.server.host.root(
				async (root) =>
					sessionOf(
						(
							await makeWorkspace(
								await root.get(Things, {}),
								SessionWorkspace,
								{ workspace: pi, name, input: { model }, by: { kind: "person", person: page.as.person } },
								root,
							)
						).workspace,
					),
				ctx,
			);
		const session = await make("Pulse test");
		const other = await make("Other");
		await preference(page, "language", "en");
		await page.open(`/at/w/${session}?app=pi.coding.app`);
		await submit(page, session);
		await b.wait(`document.body.innerText.includes('Initial answer')`);
		// An empty unread list also means no read mark yet. Do not navigate away until Pi acknowledges it.
		const client = await page.server.client(page.as, ctx);
		await client.root(async (root) => {
			const parent = await root.get(Workspace, { workspace: pi });
			await until(
				parent.children,
				({ rows }) => {
					const presence = rows.find((row) => row.workspace === session)?.presence;
					if (presence?.kind !== "present") return false;
					const read = presence.marks[ReadAt.name],
						answered = presence.summary?.answeredAt;
					return typeof read === "number" && typeof answered === "number" && read >= answered;
				},
				within("first answer marked read", root),
			);
		}, ctx);
		await b.wait(
			`document.querySelectorAll('[data-pulse]').length===3 && !document.querySelector('[data-pulse-row]')`,
		);
		await b.wait(`!!document.querySelector('[data-coding-row]:not([aria-current=page])')`);
		assert.equal(
			await b.evaluate(`(()=>{
const native=getComputedStyle(document.querySelector('[data-coding-row]:not([aria-current=page])'));
const headers=Array.from(document.querySelectorAll('[data-pulse-panel] [data-pulse] button'));
return headers.length===3 && headers.every(e=>getComputedStyle(e).font===native.font && e.getBoundingClientRect().height<=30 && e.getAttribute('aria-expanded')==='false' && e.getAttribute('aria-disabled')==='true');
})()`),
			true,
		);
		await page.open(`/at/w/${other}?app=pi.coding.app`);
		await b.wait(`document.body.innerText.includes('Pulse test')`);
		await submit(page, session);
		await b.wait(`document.querySelector('[data-pulse=working]')?.innerText.includes('Pulse test')`);
		await b.wait(`document.querySelector('[data-pulse=unread] [data-pulse-row]')?.innerText.includes('Pulse test')`);
		assert.equal(
			await b.evaluate(`(()=>{
const group=document.querySelector('[data-pulse=unread]');
const panel=group.closest('[data-pulse-panel]');
const bounds=selector=>group.querySelector(selector).getBoundingClientRect();
const gap=bounds('[data-pulse-row]').top-bounds('button').bottom;
const indent=bounds('[data-pulse-row] a').left-bounds('[data-pulse-label]').left;
return Math.abs(gap)<1 && indent>=8 && getComputedStyle(panel).borderTopWidth==='0px' && getComputedStyle(panel,'::after').height==='1px';
})()`),
			true,
			"Rows sit directly under their heading with a visible indent and only a bottom separator",
		);
		if (process.env.PULSE_TUNING)
			await b.wait(
				`document.querySelector('[data-tuning-dock]')?.getBoundingClientRect().bottom <= document.querySelector('[data-pulse=unread]').getBoundingClientRect().top`,
			);
		await preference(page, "language", "fr");
		await b.wait(`document.querySelector('[data-pulse=unread]')?.innerText.includes('Réponses à lire')`);
		await b.click("[data-pulse=unread] button[aria-expanded=true]");
		await b.wait(`!document.querySelector('[data-pulse-row]')`);
		await b.click("[data-pulse=unread] button[aria-expanded=false]");
		const shortcut = `[data-pulse-row="${session}"] a`;
		await b.click(`[data-coding-row="${session}"]:not([data-pulse-row] *)`);
		await b.wait(
			`document.body.innerText.includes('Next answer') && !!document.querySelector('[data-coding-session="${session}"] [data-transcript-answer=final] time')`,
		);
		// Do not mistake a slow native read for a retained shortcut.
		await b.wait(`document.querySelectorAll('[data-transcript-answer=final] time').length===2`);
		const latest = await b.evaluate(
			`Date.parse(Array.from(document.querySelectorAll('[data-transcript-answer=final] time')).at(-1)?.dateTime)`,
		);
		await client.root(async (root) => {
			const parent = await root.get(Workspace, { workspace: pi });
			await until(
				parent.children,
				({ rows }) => {
					const p = rows.find((r) => r.workspace === session)?.presence;
					return p?.kind === "present" && p.marks[ReadAt.name] === latest && p.summary?.answeredAt === latest;
				},
				within("native read while Pulse retains the shortcut", root),
			);
		}, ctx);
		await new Promise((resolve) => setTimeout(resolve, 500));
		assert.equal(await b.evaluate(`document.querySelectorAll('${shortcut}').length`), 1);
		await b.click(`[data-coding-row="${other}"]`);
		await b.wait(`!!document.querySelector('[data-coding-session="${other}"]')`);
		await new Promise((resolve) => setTimeout(resolve, 3200));
		assert.equal(await b.evaluate(`document.querySelectorAll('${shortcut}').length`), 1);
		await b.click(shortcut);
		await b.wait(`document.body.innerText.includes('Next answer')`);
		// Use a real background tab rather than overriding document.hidden.
		await b.call("Emulation.setFocusEmulationEnabled", { enabled: false });
		const tab = await b.callBrowser("Target.createTarget", { browserContextId: b.context, url: "about:blank" });
		assert.ok(tab && typeof tab === "object" && "targetId" in tab);
		try {
			await b.callBrowser("Target.activateTarget", { targetId: tab.targetId });
			await b.wait("document.hidden");
			await new Promise((resolve) => setTimeout(resolve, 3200));
			assert.equal(await b.evaluate(`document.querySelectorAll('${shortcut}').length`), 1);
		} finally {
			await b.callBrowser("Target.closeTarget", { targetId: tab.targetId });
			await b.call("Page.bringToFront");
			await b.call("Emulation.setFocusEmulationEnabled", { enabled: true });
		}
		await b.wait("!document.hidden");
		const last = `Array.from(document.querySelectorAll('[data-transcript-answer=final]')).at(-1)`;
		await b.evaluate(`document.querySelector('[data-transcript-answer=final]').scrollIntoView({block:'start'})`);
		await b.wait(`${last}.getBoundingClientRect().top>innerHeight`);
		await new Promise((resolve) => setTimeout(resolve, 3200));
		assert.equal(await b.evaluate(`document.querySelectorAll('${shortcut}').length`), 1);
		await b.evaluate(`${last}.scrollIntoView({block:'center'})`);
		await new Promise((resolve) => setTimeout(resolve, 1200));
		assert.equal(await b.evaluate(`document.querySelectorAll('${shortcut}').length`), 1);
		await b.wait(
			`document.body.innerText.includes('Next answer') && document.querySelectorAll('[data-pulse] button[aria-expanded=false]').length===3 && !document.querySelector('[data-pulse-row]')`,
		);
		// A retained shortcut is not restored after a page reload.
		await b.click(`[data-coding-row="${other}"]`);
		await b.wait(`!!document.querySelector('[data-coding-session="${other}"]')`);
		await submit(page, session);
		await b.wait(`!!document.querySelector('${shortcut}')`);
		await b.click(shortcut);
		await b.wait(`document.body.innerText.includes('Before reload')`);
		await new Promise((resolve) => setTimeout(resolve, 500));
		await b.click(`[data-coding-row="${other}"]`);
		await b.wait(`!!document.querySelector('[data-coding-session="${other}"]')`);
		assert.equal(await b.evaluate(`document.querySelectorAll('${shortcut}').length`), 1);
		await b.reload();
		await b.wait(`document.querySelectorAll('[data-pulse]').length===3 && !document.querySelector('${shortcut}')`);
		await page.open("/?app=pi.coding.app&modal=pi.chrome.me/pulse");
		await b.wait(`document.body.innerText.includes('Afficher les sections vides')`);
		await b.wait(
			`document.body.innerText.includes('Délai de lecture') && document.querySelector('[data-pulse-delay]').value==='3'`,
		);
		await preference(page, "language", "en");
		await b.wait(`document.body.innerText.includes('Reading delay')`);
		await b.evaluate(
			`(()=>{const s=document.querySelector('[data-pulse-delay]');s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}));return true})()`,
		);
		await b.wait(`document.querySelector('[data-pulse-delay]').value==='0'`);
		const sidebar = `Array.from(document.querySelectorAll('[data-pulse]'),e=>e.dataset.pulse).join(',')`;
		await b.click('[data-pulse-setting=working] [data-pulse-move="-1"]');
		await b.wait(`${sidebar}==='working,unread,failed'`);
		await b.click("[data-pulse-enable=failed]");
		await b.wait(`${sidebar}==='working,unread'`);
		await page.open("/?app=pi.coding.app&modal=pi.chrome.me/pulse");
		await b.wait(
			`${sidebar}==='working,unread' && !!document.querySelector('[data-pulse-empty]') && document.querySelector('[data-pulse-delay]').value==='0'`,
		);
		await b.click("[data-pulse-empty]");
		await b.wait(`!document.querySelector('[data-pulse]')`);
		await page.open(`/at/w/${other}?app=pi.coding.app`);
		await b.wait(`document.body.innerText.includes('Pulse test')`);
		await submit(page, session);
		await b.wait(
			`document.querySelector('[data-pulse=unread] [data-pulse-row]') && document.querySelectorAll('[data-pulse]').length===1`,
		);
		await b.click(shortcut);
		await b.wait(`document.body.innerText.includes('Third answer') && !document.querySelector('[data-pulse-row]')`);
	} catch (e) {
		console.error(await b.evaluate("document.body.innerText.slice(0,800)"));
		throw e;
	} finally {
		await page.close(ctx);
	}
});

const shown = (selector: string) => `document.querySelector('${selector}')?.getClientRects().length > 0`;
const item = (id: string) => `[data-coding-item="${id}"]`;
test("Tuning: marks and highlight in Pulse", { skip: BROWSER_SKIP || !process.env.PULSE_TUNING }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
	const b = page.browser;
	try {
		const [first, second] = await page.server.host.root(async (host) => {
			const things = await host.get(Things, {});
			const workspace = await things.pi({}, host);
			const make = async (name: string) =>
				(
					await makeWorkspace(
						things,
						SessionWorkspace,
						{ workspace, name, input: {}, by: { kind: "person", person: page.as.person } },
						host,
					)
				).workspace;
			return [await make("One"), await make("Two")] as const;
		}, ctx);
		await page.open("/?app=pi.coding.app&modal=pi.chrome.me/tuning");
		await b.wait(shown("[data-tuning-tab=sidebar]"));
		await b.click("[data-tuning-tab=sidebar]");
		await b.wait(shown('[data-tuning-manual-unread][aria-checked="false"]'));
		await b.click('[data-tuning-highlight="sidebar"]');
		await b.click("[data-tuning-manual-unread]");
		await b.wait(shown('[data-tuning-manual-unread][aria-checked="true"]'));
		await page.open("/?app=pi.coding.app");
		await b.wait(shown(item(first)));
		async function action(id: string, command: string) {
			const box = await b.box(item(id));
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x + 25, y: box.y + 12 });
			const more = `${item(id)} [data-coding-more]`;
			await b.settled(more);
			await b.click(more);
			const button = `[data-coding-action="${command}"]`;
			await b.wait(shown(button));
			await b.wait(shown(`${button} svg`));
			await b.click(button);
			// The marker can appear before Pi finishes closing the old row menu.
			await b.wait(`!document.querySelector('[data-coding-menu]')`);
		}

		const mark = `${item(first)} [data-tuning-unread]`;
		const absent = `!document.querySelector('${mark}')`;
		await action(first, "edikabe.tuning.mark-unread");
		await b.wait(shown(mark));
		const pulseRow = `[data-pulse="unread"] [data-pulse-row="${first}"]`;
		await b.wait(shown(pulseRow));
		await action(first, "edikabe.tuning.clear-unread");
		await b.wait(absent);
		await b.wait(`!document.querySelector('${pulseRow}')`);
		await b.click(`[data-coding-row="${second}"]`);
		await b.wait(shown(`[data-coding-row="${second}"][aria-current="page"]`));
		await action(first, "edikabe.tuning.mark-unread");
		await b.wait(shown(pulseRow));
		await b.click(`${pulseRow} [data-coding-row="${first}"]`);
		await b.wait(absent);
		await b.wait(`!document.querySelector('${pulseRow}')`);
		await b.wait(shown(`${item(first)} [aria-current="page"]`));
		await action(first, "edikabe.tuning.mark-unread");
		await b.wait(shown(pulseRow));
		const shadow = (selector: string) =>
			b.evaluate(
				`getComputedStyle(document.querySelector('${selector} [data-coding-row="${first}"]').parentElement).boxShadow`,
			);
		const native = await shadow(item(first));
		assert.match(String(native), /inset/);
		assert.equal(await shadow(pulseRow), native);
		await b.click(`[data-coding-row="${second}"]`);
		await b.wait(shown(`[data-coding-row="${second}"][aria-current="page"]`));
		assert.doesNotMatch(String(await shadow(pulseRow)), /inset/);
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await page.close(ctx);
	}
});
