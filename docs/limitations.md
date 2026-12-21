# Known limitations

Planning only: no application exists; no application tests/builds or Code0 activities have executed.

Intended MVP: local synthetic demonstration without authentication/authorization, public write API, public deployment, department administration, notifications, CSV export, themes or advanced analytics. Local users can modify demonstration data; do not store actual student information. Recent 100 history entries retained; no immutable audit archive or deletion audit. Offset pagination may shift between concurrent reads. No enterprise production-readiness claim.

Tool installation, activation and authentication must be reported separately. See environment-report.md for actual blockers. Dependency versions and lockfile are finalized only after compatibility validation at approved Stage 3.

The disposable test listener at 27018 remains PLANNED; development MongoDB at 27017 was pinged without application data writes.
