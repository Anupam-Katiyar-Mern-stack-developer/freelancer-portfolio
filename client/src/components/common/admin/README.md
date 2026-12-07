# Admin components

Shared admin UI lives here. Route pages belong in `src/pages/admin`; shared layout composition belongs in `src/layouts/AdminLayout.jsx`.

| Component | Purpose |
| --- | --- |
| `AdminButton` | Button variants, loading indicator and disabled state; defaults to `type="button"` |
| `AdminPageHeader`, `AdminCard` | Page and section structure |
| `AdminSidebar`, `AdminTopbar` | Desktop and mobile workspace navigation |
| `FormField`, `CheckboxField`, `FormActions` | Accessible controls and submit/cancel actions |
| `Alert` | Success and failure messages |
| `DataTable` | Column rendering, stable row keys, loading, error and empty states |
| `LoadingState`, `EmptyState` | Shared request and empty-state presentation |
| `StatusBadge`, `StatCard` | Status labels and dashboard metrics |
| `SearchInput`, `Pagination` | Search and pagination for lists already fetched from the API |
| `ConfirmDialog` | Native modal with focus containment and destructive-action confirmation |
| `PrivateLink` | Private URL display and clipboard feedback |
| `AdminErrorBoundary` | Page-level render failure recovery |

Use `useReduxQuery(module, thunk, args)` for cancelable reads and retry, and `useReduxAction(module, thunk)` for mutation loading/error state and duplicate-submit prevention. Pages dispatch thunks; module services own API calls. See `src/store/README.md` for the data-flow conventions.

Projects, services, skills and testimonials use `ContentManagerPage` with field definitions from `src/config/adminContent.js`. Separate route pages wrap it so each admin route has its own file. Defaults, required fields and boolean values match the current PostgreSQL services. Create requests never supply a database ID.

Settings sends only editable settings fields. Content forms generate a slug when a project/service title has no explicit slug. Comma-separated feature and tech-stack controls are serialized as arrays before submission.

The frontend retains the existing API paths. Content CRUD, contacts, settings and dashboard endpoints are implemented. Unfinished client onboarding/payment handlers can still return `501`; these appear as errors with a retry action, rather than empty data or successful saves.
