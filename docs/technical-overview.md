# Technical overview

[Portfolio](../README.md) · [System design](system-design.md) · [Engineering decisions](engineering-challenges.md)

| Area | Verified implementation or evidence |
| --- | --- |
| Production application | Responsive Next.js web client and supporting API deployed for operational use. |
| Android | Signed distribution and physical-device verification documented. Selected offline writes, retry recovery and evidence handling are implemented. |
| iOS | Project preparation and JavaScript bundle export are documented. Native execution and release are unverified in the reviewed materials. |
| Bulk processing | Spreadsheet preview and confirmation, normalized input, session matching, row validation and duplicate handling are implemented. |
| Reporting | Aggregated dashboards, spreadsheet export and PDF documents are implemented. Some operational reports use automated generation scripts. |
| Automated checks | Unit, type, integration, database and browser coverage are documented. Android scenarios were also tested on an emulator and physical devices. |
| Performance | Isolated load exercises and device measurements are documented. The reports distinguish logical document volume from physical object writes. A production throughput figure or SLA is unavailable here. |

## How the components work together

A team session is the join point between the plan and daily operations. A successful import links results to that session and retains their origin. Evidence remains linked to the corresponding session or visit. Reviewers can record observations and workflow decisions under the same authorization model. Summary queries use outcomes within the chosen reporting scope.

## Verification basis

This portfolio was prepared by reviewing the application workspace, including the web, mobile, API and shared domain modules, database migrations, test suites and release notes. No operational volume, participant count or production benchmark is reproduced here. Screenshots are captures of the independent demo.
