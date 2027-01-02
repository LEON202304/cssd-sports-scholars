# Private reviewed metadata intake and targeted refresh (V0.6)

This is an opt-in development-branch workflow for **metadata only**. It does not authorize any real paper and does not retrieve PDF bodies. No real registry, source identifiers, titles, reviewer information, proof references or catalogs belong in Git or CI output. The existing full inventory CLI is unchanged; targeted refresh does not call listItems or walk.

## Administrator setup (private Unix server, outside repo and webroot)

Create one owner-only directory (0700) with three distinct absolute paths for SCHOLAR_REVIEW_PATH, SCHOLAR_CATALOG_PATH and SCHOLAR_REVIEW_STATE_PATH. Existing files must be regular, single-link, owned by the service user and inaccessible to group/others (0600 or 0400). Keep IMA credentials and exact scope in private configuration. Start the review registry with an empty JSON array. Do not put it in Git.

To prepare a **pending** batch, privately set SCHOLAR_REVIEW_LOOKUP_QUERY to a specific query and SCHOLAR_PENDING_REVIEW_PATH to a new private file. Run:
```sh
node --env-file=services/knowledge/.env services/knowledge/reviewed-sync-cli.mjs prepare
```
It writes at most 20 pending source identity pairs, with no inferred bibliographic data, no rights, no URL or fulltext. It refuses overwrite. Only aggregate counts and returned coverage are logged. This command is not a license review.

An authorized reviewer checks bibliographic metadata against independent sources and verifies reuse/metadata-display rights before privately adding a record to the review array. Required per record:
- id and exact sourceTitle: the private IMA identity pair from pending staging.
- title, authors, journal, integer year (1900–2100): independently verified bibliographic metadata.
- optional lookupQuery: a nonempty substring of the approved title, at most 200 characters; otherwise the title itself must meet query length.
- license.reviewed: true only after real review; license.evidence: private reference to actual authorization evidence.
- license.reviewer: responsible reviewer; license.reviewedAt: canonical UTC ISO timestamp including milliseconds and Z, not in the future.
- license.actions must contain metadata; license.expiresAt must be a valid unexpired explicit date or timestamp. This workflow always strips other actions and sets commercial=false. It does not validate the authenticity of the human's rights evidence or grant license rights.

Refresh only the reviewed registry:
```sh
node --env-file=services/knowledge/.env services/knowledge/reviewed-sync-cli.mjs
```
The code groups identical queries, verifies actual ID plus exact source title, reuses identical positive verifications for at most 24 hours, and revalidates new/changed/stale items. The default network budget is 20 unique queries per run (configurable 1–100). Removed/expired/revoked records are omitted even with cached verification. Partial IMA responses can confirm exact positive matches, but absence from them is unknown; failed/deferred/unknown rows are not published. Duplicate bibliographic rows collapse deterministically. Exit 2 indicates deferred/partial/upstream failure; aggregate audit distinguishes these from definitive exclusions. Files are replaced individually using atomic rename with an exclusive writer lock; a crash between files may require re-verification. This is not a production database or a guarantee about all IMA resources.

Run the reviewed live mode only in an approved private test service:
```sh
SCHOLAR_SEARCH_MODE=ima-reviewed node --env-file=services/knowledge/.env services/knowledge/server.mjs
```
It reads the current review registry before and after remote matching, verifies exact current approval against the private catalog, and returns only metadata. Missing/malformed registry fails closed. This mode requires an exact configured IMA scope; the legacy modes remain unchanged. Do not expose this service publicly before explicit release, access/rate-limit and rights review. Recheck the registry whenever approval changes; remove revoked entries rather than relying on cache expiry. If refresh fails before the catalog is replaced, stop any legacy catalog-only service until it is safe. The private state is trusted local administrator-maintained cache, not a cryptographic authorization attestation.
