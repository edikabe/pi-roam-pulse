# Pulse roadmap

[Published versions](https://github.com/edikabe/pi-roam-pulse/releases) · [Changelog](CHANGELOG.md)

## Release history

- [v0.2.0](https://github.com/edikabe/pi-roam-pulse/releases/tag/v0.2.0) — Configurable reading delay for unread shortcuts.
- v0.1.0 — Live session shortcuts, foldable groups, personal settings and English/French labels.

## In progress

### v0.2.1 — Direct session clicks (release candidate)

- [x] Keep loaded unread shortcuts when opening their session directly in the Coding tree. Verify both entry points with and without Tuning.

### Reading delay — completed checks

- [x] Add an optional delay for unread shortcuts (three continuous seconds by default, 1–30 seconds or immediate). Preserve native read marks and existing settings. Reminders belong to the current sidebar only.
- [x] Check navigation, real tab switching, scrolling, reloads, language changes and settings persistence in Chrome with and without Tuning.
- [x] Unit-test new answers, invalid timestamps, interrupted timers and lost access. Visibility tracking relies on Coding’s DOM attributes in Pi Roam 1.12.

## Planned investigation — waiting for your reply (version TBD)

- [ ] Distinguish sessions waiting for the person’s reply, decision or approval from unread answers and agents still working. Pi Roam 1.12 does not currently emit `needs-you` for sessions.
- [ ] Evaluate explicit pending requests and a manual “Reply later” action for ordinary questions. Avoid inferring intent from punctuation.
- [ ] Define when a reminder clears (reply, approval, dismissal or cancellation), how it behaves across devices and how to avoid duplicate rows. Opening or reading the session alone should not clear it.

## Unscheduled ideas (suggestions)

- Filter by folder or show elapsed time for running sessions.
