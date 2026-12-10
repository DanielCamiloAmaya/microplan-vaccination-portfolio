# Microplan Vacunación 2.0

**A production system for coordinating vaccination campaigns in Colombia**

[Interactive demo](https://danielcamiloamaya.github.io/microplan-vaccination-portfolio/) · [Español](README.es.md) · [Architecture](docs/architecture.md) · [Engineering decisions](docs/engineering-challenges.md)

![Recreated Microplan dashboard showing indicators and trends with synthetic data](assets/screenshots/campaign-overview.png)

## Project overview

Microplan Vacunación 2.0 brings campaign planning, field records, supporting evidence and supervisory review into a shared workflow. This portfolio documents the production application. Its Spanish-language demo recreates selected screens and workflows with fictional data.

## Problem statement

Vaccination teams work across sites with uneven connectivity. Coordinators need to reconcile plans with daily outcomes, supporting files and supervisor decisions. A workbook can be convenient in the field, but forwarding copies makes it difficult to resolve duplicates, identify the authoritative record or distinguish missing evidence from an unmet target.

## Proposed solution

Each field session is associated with a date, team and site. Authorized staff record outcomes or import a spreadsheet, then attach evidence to the relevant session or follow-up. Supervisors review within their assigned scope. Consolidated views and reports use those records to show progress and outstanding work.

## Production status

The responsive web application and its backend are in production. Signed Android builds have been distributed and tested on physical devices. The codebase includes iOS preparation and a JavaScript bundle export. Native iOS execution and public distribution are outside the verified scope. Documented performance exercises used isolated workloads. They establish neither a production concurrency guarantee nor an availability SLA.

## Key features

| Workflow | Implemented capability |
| --- | --- |
| Planning | Schedule teams, dates and sites. Track sessions against numeric targets or a separately reviewed area sweep. |
| Daily operations | Record doses and non-vaccination outcomes as distinct categories. Reconcile results against the relevant plan. |
| Bulk import | Preview spreadsheets, resolve row-level errors and conflicts, and confirm the validated batch. |
| Evidence and review | Attach supporting files, retain review history and record supervisor observations. |
| Follow-up | Track scheduled post-vaccination follow-ups for eligible older adults with visit-level evidence. |
| Reporting | Consolidate team and territory results and generate PDF records and spreadsheet exports. |

## Technology stack

| Layer | Technologies |
| --- | --- |
| Web | TypeScript, React, Next.js |
| Mobile | React Native, Expo, SQLite with SQLCipher |
| Backend and data | Node.js, Fastify, PostgreSQL, Supabase Auth and object storage |
| Documents and messaging | ExcelJS, jsPDF, transactional email through Resend |
| Delivery and verification | Vercel for web hosting, Node test runner and Playwright |

## High-level system architecture

```mermaid
flowchart LR
    W["Responsive web"] --> A["Application API"]
    M["Mobile client"] --> A
    M <--> Q["Encrypted local queue"]
    A --> P["PostgreSQL"]
    A --> S["Object storage"]
    A <--> I["Managed identity"]
    A --> E["Transactional email"]
```

The API validates commands and mediates access to operational data. Shared TypeScript domain modules supply common validation and calculations. [Architecture and boundaries](docs/architecture.md)

## Offline-first architecture and data synchronization

On Android, supported field workflows can stage records and files in an encrypted local store. A queued command retains its identity across retries. The synchronization path handles file dependencies before the corresponding record, and the application distinguishes server-confirmed work from local pending work. Conflicts and rejected actions remain visible for resolution. [Synchronization sequence](docs/system-design.md#offline-first-synchronization)

## Software engineering principles

The implementation isolates domain rules from presentation, validates at the server boundary, uses transactional writes and accounts for repeated requests. Tests cover domain logic, application API and database behavior, and browser workflows. Mobile testing covers selected physical-device, emulator and reconnection scenarios. [Engineering evidence](docs/technical-overview.md)

## Security and privacy

The system uses account activation, administrative multi-factor authentication, role-based permissions and assignment-scoped access. Database policies add a second layer of access control. Encrypted local persistence and managed document storage address offline work and sensitive evidence. [Security overview](docs/security-overview.md)

## Technical challenges and engineering solutions

- **Interrupted field work.** Preserve draft work on the device, order dependent uploads and reuse command identifiers on retry.
- **Ambiguous spreadsheet inputs.** Show actionable row diagnostics before confirmation. Reject unsupported or conflicting assignments instead of choosing an ambiguous match automatically.
- **Auditable progress.** Keep vaccination counts separate from service outcomes and administrative review. Generate summaries against an explicit date range.
- **Reliable capacity claims.** Distinguish synthetic workloads, logical document volume and measured device timings when interpreting test results. [Decisions and trade-offs](docs/engineering-challenges.md)

## User interface and user experience

The web application adapts to desktop and mobile. Field views focus on assigned work and its save status, while supervisors can filter across accessible teams and inspect supporting evidence. The demo mirrors the production navigation and layout. It lets readers open a session, review a sample import, explore follow-up rounds and simulate connectivity loss and recovery. Its in-browser implementation covers selected workflows. The production application has server-side authentication, record persistence, evidence storage and additional modules. [Demo walkthrough](demo/README.md)

## Research and innovation relevance

The project offers a case study in health information systems, software and computer engineering, distributed systems, mobile computing, information security and digital transformation. Research questions include how connectivity affects data completeness, whether import feedback reduces correction time, and how to evaluate auditability in distributed field operations.

## Future improvements

Potential work includes native iOS validation, repeatable tests for concurrent evidence uploads and degraded connections, and usability studies using synthetic datasets. Future instrumentation could measure time to sync, correction rates and workflow completion.

## Project author

**Daniel Camilo Amaya Rodríguez** is an electronic engineer with a master's degree in industrial management, a systems engineering student and an independent software developer. His research interests include artificial intelligence, software engineering, distributed systems, the Internet of Things, data science and industrial process optimization. [GitHub](https://github.com/DanielCamiloAmaya)

## Confidentiality and source code availability

The production source is proprietary and maintained in a private repository. This separate portfolio contains original documentation, conceptual diagrams and a standalone synthetic demonstration. [Disclosure and reporting](SECURITY.md)
