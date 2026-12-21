# Development use only

Use localhost, synthetic inputs and a unique test password. This starter has open registration, local-only cookies by default, no login throttling or recovery and no multi-member workspaces. The database retains graphs and result snapshots. Temporal development UI has no account isolation. Never expose its ports publicly.

Do not paste real secrets into graph fields, prompts, logs or screenshots. A configured AI provider receives prompt text and may bill the account. Keep keys in backend/.env outside Git. Rotate any exposed tokens. Report suspected leaks to the repository owner privately.

Before production review identity, secure cookies over TLS, CSRF and request limits, tenant permissions, dependency updates, data retention, provider terms, backups and isolation. Never run customer code or untrusted connectors inside API or worker processes.
