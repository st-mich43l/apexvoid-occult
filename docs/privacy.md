# Data handling

The [user-facing disclosure](https://fate.apexvoid.net/privacy) describes the native application.

| Boundary | Current behavior |
|---|---|
| Browser | Native Tử Vi and Bát Tự drafts and generated snapshots are held in memory across internal navigation. Native assistant history is held in memory. Appearance and Kinh Dịch reading preferences use browser storage. Compatibility Bát Tự stores its form locally. |
| FastAPI | Interpretation includes the generated chart DTO and chart text, the question, bounded history, and temporal snapshots when requested by the existing handshake. Optional name, occupation and relationship fields are populated only after opt-in. |
| Gemini | The backend builds a system prompt and user turn using the question, chart context, retrieved knowledge and any shared profile fields. Prior request history is passed as conversation turns. The API credential lives on the server. |
| MongoDB | Eligible requests can schedule observations and self-reported events. Collections include a derived chart fingerprint, year and palace. Reported events can include valence, domain and a note. Handshakes do not schedule writes. Confirmation and cancellation in the browser do not control these writes. |
| Logs | Nginx and the application can record request metadata or error diagnostics. Backend provider and database exception logging sites warrant an operator review for sensitive fields. Production log access and expiry were not verified. |
| Clear conversation | Clears the browser conversation and aborts an active browser request. Provider activity and stored backend records follow their own lifecycle. |

The application declares no TTL for these MongoDB collections. The fingerprint is a correlation identifier derived from chart attributes. Avoid treating it as proof of anonymity.

Before stable release, the owner must establish provider and infrastructure retention settings, review log fields and access, and decide how users can request deletion of eligible records. This release introduces no retention settings or schema changes.
