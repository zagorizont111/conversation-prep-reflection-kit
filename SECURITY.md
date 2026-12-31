# Security and privacy notes

This is a local-only development prototype. Do not expose the loopback server to a public network. Keep real personal or health-related data out of test fixtures, screenshots, logs and bug reports. Use synthetic examples only.

Notes and backup exports are intentionally plain text; the tool provides no encryption, user authentication or secure deletion guarantee. Browser storage is bound to the profile and origin. The application stores no record on a server and makes no external network requests. Import validates version, field lengths, entry count, timestamps and duplicate identifiers before mutating local state. UI rendering uses textContent, not HTML injection.

There is no public repository or disclosure address yet. Before release, the owner should establish an appropriate private security-reporting channel and review the threat model.
