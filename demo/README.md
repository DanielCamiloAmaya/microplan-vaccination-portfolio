# Microplan interface demonstration

[Open the demo](https://danielcamiloamaya.github.io/microplan-vaccination-portfolio/) · [Return to the case study](../README.md)

The Spanish-language interface recreates selected screens from the operational product. The layout follows the production application, including its main navigation, filters, reporting cards, status tables and session details. Every municipality, team, record and outcome in the walkthrough is fictional.

| Screen | What to try |
| --- | --- |
| **Tablero** | Change the municipality or the reporting cutoff. Compare the indicators and the cumulative trend. Export the visible sessions as CSV. |
| **Planeación** | Filter the campaign schedule by team, municipality or site. Inspect nominal activities and area sweeps. |
| **Registro diario de dosis** | Open a session. Inspect dose counts, other outcomes and evidence status. Save a fictional observation and reopen the session to view it. |
| **Registro diario de vacunación** | Load the sample Excel preview, resolve the pending site and confirm the two eligible rows. Review the updated summary. |
| **Seguimiento a mayores de 60 años** | View the three follow-up windows and see how completed and pending rounds differ. |
| **Cola sin conexión** | Simulate a lost connection, queue an operation and restore connectivity. A sample conflict stays available for review. |

This portfolio representation uses a bundled sample batch and an in-memory queue. It covers selected workflows. The production system also includes authentication, server-side data and attachment management, access controls and other operational modules. Demo state resets on reload.

## Screens shown in the portfolio

![Session detail with fictional doses, evidence status and observation](../assets/screenshots/record-review.png)

![Import preview identifying a missing site in the sample rows](../assets/screenshots/import-preview.png)

![Follow-up windows with different visit states](../assets/screenshots/followup-rounds.png)

![Mobile layout with the simulated offline queue](../assets/screenshots/offline-queue-mobile.png)
