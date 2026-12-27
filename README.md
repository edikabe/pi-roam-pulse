# Pulse

[Français](README.fr.md) · [Changelog](CHANGELOG.md) · [Roadmap](https://github.com/edikabe/pi-roam-pulse/blob/main/ROADMAP.md)

**See which sessions are still working and which answers are ready to read.** Pulse adds live shortcuts near the top of Pi Roam’s Coding sidebar. Your sessions stay in their original folders.

![Coding sidebar: Design system has an unread answer, API v2 is working, and Errors is empty. Both sessions remain in the tree.](docs/screenshots/rail-en.png)

## Install

In Pi Roam **1.12 or later (1.x)**, open **Plugins → Add plugin** and paste:

```text
git:github.com/edikabe/pi-roam-pulse
```

Open Coding. Pulse appears above pinned sessions, below the Dock if you use [Tuning](https://github.com/edikabe/pi-roam-tuning). Tuning is optional.

## Follow a session

| Section | When a session appears | When it leaves |
| --- | --- | --- |
| **Unread answers** | Pi marks a new answer as unread for you. | The answer comes into view, whether you opened it from Pulse or the folder tree. |
| **Working** | An agent starts working. | The run ends. Opening the session does not stop or hide it. |
| **Errors** | Pi reports a failed run. | Pi clears the failure, for example when you retry. Reading the error alone does not clear it. |

Select a shortcut to open the original session. Pulse uses Pi’s permissions and read marks, not a separate inbox. It only lists sessions you can access under the current sidebar root, most recently active first. A session appears in at most one section.

Select a heading to collapse or expand it. An empty section folds automatically and reopens when a session arrives. A **+** after a count means more results are available: choose **Show more** to load them.

## Customize Pulse

Open **your name → Your preferences → Pulse**. Changes apply immediately and follow your account across devices on the same Pi server.

![Pulse settings with the empty-section switch, three visibility toggles and up/down arrows.](docs/screenshots/settings-en.png)

- **Show empty sections** keeps headings visible with a zero count by default. Turn it off to hide Pulse when nothing needs your attention.
- **Sections** lets you hide individual groups and move them with the arrows. Hidden groups keep their position. For example, move **Working** up once to see running agents first.

## Development

Run `npm ci`, `npm test`, `npm run check` and `npm run test:page` (Chrome). To check placement with a local Tuning checkout, run `PULSE_TUNING=/absolute/path/to/tuning npm run test:page`.

[MIT](LICENSE) · Edikabe
