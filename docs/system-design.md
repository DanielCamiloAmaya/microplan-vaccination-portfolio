# System design

[Portfolio](../README.md) · [Architecture](architecture.md) · [Implementation scope](technical-overview.md)

## Offline-first synchronization

The Android field workflows supported offline persist work locally under an authorized context before communicating with the API. Files that a record depends on must be accepted before the related operation can be confirmed.

```mermaid
sequenceDiagram
    actor Field as Field user
    participant Mobile as Android client
    participant Queue as Encrypted local store
    participant API as Application API
    participant DB as Operational data
    Field->>Mobile: Save supported operation
    Mobile->>Queue: Persist operation and dependencies
    Mobile-->>Field: Pending
    Note over Mobile,API: Connectivity becomes available
    Mobile->>API: Send required files and queued operation
    API->>DB: Check scope and version, then commit
    alt Accepted or already applied
        DB-->>API: Confirmed result
        API-->>Mobile: Receipt
        Mobile->>Queue: Record confirmation
    else Retryable failure
        Mobile->>Queue: Keep operation pending
    else Validation or version conflict
        Mobile->>Queue: Preserve operation for review
        Mobile-->>Field: Show what requires attention
    end
```

Stable operation identities allow retries after a response is lost. Version checks give concurrent edits a path for review. Mobile authorization and the ability to use the network depend on the supported workflow and device state.

## Spreadsheet processing

```mermaid
flowchart LR
    X["Workbook or CSV"] --> P["Parse and normalize"]
    P --> V["Validate cells and match to authorized sessions"]
    V --> R{"Rows ready?"}
    R -->|Needs review| D["Show row diagnostics"]
    D --> V
    R -->|Ready| C["User confirms the batch"]
    C --> W["Revalidate and persist"]
    W --> E["Record outcomes and provenance"]
```

A preview makes errors actionable by identifying the affected row or field. The confirmation step accounts for changes after preview. The authoritative session comes from campaign planning. Multiple plausible matches remain unresolved until enough information identifies the session.

## Report generation

```mermaid
flowchart LR
    F["Authorized scope and date cutoff"] --> Q["Read planned sessions, outcomes and review status"]
    Q --> G["Apply domain aggregation"]
    G --> D["Dashboard and tables"]
    G --> X["Spreadsheet output"]
    G --> P["PDF output"]
```

The reporting scope is explicit. Applied doses, outcomes without a dose, and administrative validations have their own meanings. Campaign summaries and formal documents can be regenerated as source records change.
