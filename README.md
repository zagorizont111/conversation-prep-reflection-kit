# Conversation Prep & Reflection Kit

A small, local-first notebook for preparing for a difficult or important conversation, or reflecting afterwards. It helps put thoughts into a shareable structure without requiring an account, AI provider, backend, or external network access.

## What it does

- A guided, optional four-part prompt: situation, thoughts, needs, and one next step.
- Optional self-described mood (no score, clinical interpretation, or prediction).
- Create, read, edit and delete local notes.
- Review a text-only preview before manually copying selected thoughts.
- JSON backup export and conflict-safe import; no silent overwrites.
- English and Russian interfaces, keyboard focus, semantic labels, responsive layout.

No external dependencies, trackers, APIs, ad scripts, accounts, remote AI, analytics, or commercial brand assets. This is independent new code, not a release of any commercial service.

## Run locally

Requires Node.js 20+ (24 tested) for the local server and automated tests. No npm install is needed.

    npm start

Open http://127.0.0.1:4321/ in your browser. The server binds to loopback only and serves a fixed set of static files. It does not collect or store notes. Alternatively, open index.html directly; persistence on file:// URLs is browser-dependent, so the loopback route is recommended. Keep the same URL/port and browser profile between sessions. To stop the local server, press Ctrl+C in its terminal.

The app works offline after the files are available locally.

## Safety and privacy

This is a non-clinical reflection tool, not psychotherapy, diagnosis, medical advice, crisis care, or a replacement for a human. It does not infer a mental-health condition. If you feel unsafe or need urgent help, use local emergency services or speak with someone you trust. Skip prompts at any time.

Notes are **unencrypted** in browser localStorage. Anyone who can access that browser profile may be able to read them. Do not store highly sensitive information on a shared device. There is no cloud synchronization, recovery service, authentication, or automatic sending. A draft is only saved when you click Save. A private window or browser data purge may remove notes. Export JSON backups to a secure location. Export copies are also unencrypted. Delete all removes the app's localStorage key and current in-memory notes; it cannot erase previously downloaded backups, clipboard history or browser/OS backups.

If storage is unavailable or corrupt, the app keeps changes in memory without overwriting earlier unreadable data. It warns that notes may be lost on close. Export before closing; delete all only if you intend to remove the app's stored data.

## Test

    npm run check
    npm test

The tests use Node's built-in test runner: validation, editing and deletion, JSON round-trip, limits, conflict handling, storage failures, static HTML checks, and direct readback of all assets through the actual localhost entry point. No external service or real user records are used.

## Example (synthetic)

Title: Team check-in
Situation: Our deadline is unclear.
Thoughts: I would like to know what is realistic.
Needs: A shared understanding of responsibilities.
Next step: Ask for an agreed timeline.

The notebook starts empty. No example is inserted into a user's data.

## Publication status

Local development prototype, version 0.1.0; there is no verified public repository, usage or adoption yet. The independent new code is licensed under MIT (see LICENSE); no commercial product source, design assets or personal data are included. The package is marked private to prevent accidental npm publishing. Do not describe this as an existing widely used open-source project.

For Russian documentation see README.ru.md.
