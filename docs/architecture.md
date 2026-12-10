# Architecture

[Portfolio](../README.md) · [System design](system-design.md) · [Security](security-overview.md)

The architecture follows the lifecycle of an operational record from planning through field capture, reconciliation, and reporting. Components are shown by responsibility.

![Conceptual architecture showing the clients, application API, identity, relational data and document storage](../assets/diagrams/architecture.svg)

| Component | Responsibility |
| --- | --- |
| Next.js web client | Planning, daily records, imports, review, follow-up and reporting through responsive screens. |
| React Native and Expo client | Field and supervisory workflows with device-specific capabilities and offline support for selected operations on Android. |
| Shared TypeScript domain | Reusable validation, reporting calculations and file-related rules consumed by application layers. |
| Fastify API | Authentication context, scope enforcement, server-side validation, transactional writes and access to integration services. |
| PostgreSQL | Operational source of truth for schedules, records, outcomes, reviews, follow-ups and document metadata. |
| Managed identity and document services | Account identity is managed separately from operational data. File bytes live in object storage with their application association recorded in the database. |

## Integration boundaries

- **Clients to API.** Web and mobile clients request authorized data and submit operations under an authenticated context. Saved and pending states differ in the field interface.
- **API to durable data.** Related operational writes use database transactions. The file workflow coordinates object persistence and the association to the relevant record.
- **Reports to operational records.** Reports aggregate data by an explicit scope and period. An administrative review and a clinical count represent distinct facts.
- **Demo to browser.** This portfolio serves a static demo. Its sample data, queue and export run locally in the browser.
