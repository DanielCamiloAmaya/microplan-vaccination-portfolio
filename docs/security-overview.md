# Security and privacy

[Portfolio](../README.md) · [Architecture](architecture.md) · [Report an issue](../SECURITY.md)

```mermaid
flowchart LR
    U["User"] --> I["Account identity"]
    I --> M["Additional verification where required"]
    M --> R["Authenticated application context"]
    R --> G["Role and assignment checks"]
    G --> D["Authorized records and documents"]
    G --> L["Scoped database policies"]
```

- **Identity and privileges.** Activation verifies the account channel. Administrative access adds multi-factor authentication. The application associates sessions with an authenticated identity and applies role and assignment checks to data access and changes.
- **Defense in depth.** Server-side authorization and database access policies work together. The UI reflects permissions, while enforcement lives at the application and data boundaries.
- **Offline protection.** Encrypted local storage holds work needed for supported field workflows. Pending commands, conflicts and rejected uploads retain enough state to support recovery without assuming successful submission.
- **Traceability.** Import origins, document links, archived entries and review outcomes help staff reconstruct what changed. Routine corrections preserve accountability.
- **Publication boundary.** The case study uses conceptual architecture and synthetic assets. The demo exposes no login, upload form, production integration or analytics. Its content security policy restricts network connections.

This document summarizes implemented mechanisms. It provides no compliance certification or guarantee of security coverage.
