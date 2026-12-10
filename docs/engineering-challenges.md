# Engineering decisions and trade-offs

[Portfolio](../README.md) · [System design](system-design.md) · [Security](security-overview.md)

| Challenge | Implemented decision | Trade-off |
| --- | --- | --- |
| Connectivity can fail after a write is accepted | Keep queued intent durable and use a stable identity on retry. | More states must be explained to users, particularly when confirmation is delayed. |
| Records and evidence travel independently | Model dependencies between a file and its associated command. | Upload recovery needs its own feedback and bookkeeping. |
| Spreadsheets contain inconsistent and ambiguous rows | Validate and preview a batch before applying it, with diagnostics tied to the input. | A blocked row requires resolution before confirmation. Preparation and reconciliation take extra time. |
| Review and clinical results evolve differently | Keep outcome types, target attainment and administrative review distinguishable. | Reports and interfaces need to communicate the meaning of each indicator. |
| Permissions depend on team and territory | Apply role and assignment checks in the application and data layers. | New operations require permission coverage across roles and scopes. |
| Benchmarks may overstate capacity | Use isolated load and device tests, and document the measured path and data volume. | Throughput for physical uploads or sustained field usage needs its own evidence. |

## Research directions

1. **Distributed systems.** Measure time to authoritative confirmation under interrupted connectivity, repeated submissions and file dependencies.
2. **Health information systems.** Evaluate whether exposing provenance and review status improves the completion of evidence workflows.
3. **Human-computer interaction.** Compare correction time and error recurrence with different levels of spreadsheet diagnostics.
4. **Systems performance.** Study concurrent attachment workloads with representative file sizes and degraded uplinks. Separate upload throughput, database latency and perceived responsiveness.

These are candidate evaluations. Results would require a defined protocol and suitable synthetic or authorized data.
