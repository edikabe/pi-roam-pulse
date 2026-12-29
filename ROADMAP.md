# Pulse roadmap

[Published versions](https://github.com/edikabe/pi-roam-pulse/releases) · [Changelog](CHANGELOG.md)

## Release history

- [v0.2.2](https://github.com/edikabe/pi-roam-pulse/releases/tag/v0.2.2) — Respect Tuning’s manual unread markers and current session highlight.
- [v0.2.1](https://github.com/edikabe/pi-roam-pulse/releases/tag/v0.2.1) — Apply the reading delay to direct session clicks in the Coding tree.
- [v0.2.0](https://github.com/edikabe/pi-roam-pulse/releases/tag/v0.2.0) — Configurable reading delay for unread shortcuts.
- v0.1.0 — Live session shortcuts, foldable groups, personal settings and English/French labels.

## In progress

No active implementation.

## Planned investigation — waiting for your reply (version TBD)

- [ ] Distinguish sessions waiting for the person’s reply, decision or approval from unread answers and agents still working. Pi Roam 1.12 does not currently emit `needs-you` for sessions.
- [ ] Evaluate explicit pending requests and a manual “Reply later” action for ordinary questions. Avoid inferring intent from punctuation.
- [ ] Define when a reminder clears (reply, approval, dismissal or cancellation), how it behaves across devices and how to avoid duplicate rows. Opening or reading the session alone should not clear it.

## Unscheduled ideas (suggestions)

- Filter by folder or show elapsed time for running sessions.
