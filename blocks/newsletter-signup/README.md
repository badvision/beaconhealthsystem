# newsletter-signup

Custom **form** block. Purpose: Simple email newsletter signup that submits (GET) to the Salesforce Marketing Cloud signup page and keeps a visible fallback link to it..

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Optional heading/text rows. A row with the signup page link (https://cloud.e.beaconhealthsystem.org/newsletter-signup) used as form action and fallback link. Optional config rows (key | value): Email Param (default email), Label, Placeholder, Button Label, Fallback Label, Target (new)..

## Supported variations

No variations.

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `prefill` | `{ first_name, last_name, email, zip }` fills matching fields; wire `header-1.location` here to fill Zip Code |
| out | `submitted` | `{ status: "handoff", action, data }` on a valid submit, before the hand-off |

Registers as `newsletter-signup-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

Rendering: the forms plugin's `form` block (blocks/form) renders the sheet definition
`/forms/newsletter-signup.json` (config `Form` overrides; on localhost `/content/forms/...` is
tried first). The definition was migrated with `forms-excat:excat-form-migration` from the SFMC
page (First Name*, Last Name*, Email*, Zip Code; the Web-to-Lead hidden fields are left out). A
repo copy is `tools/importer/forms/newsletter-signup.json`; it must be published to DA as
`/forms/newsletter-signup` (Phase C). Until then the block renders its original email-only
form, so nothing regresses.

Submit: the SFMC page is a Salesforce Web-to-Lead form behind reCAPTCHA, which cannot be posted
from this site. A valid submit therefore opens the signup page with the values as query params
(GET, as before; `Target: new` opens a new tab), and the fallback link to it always stays. The
form block's own AEM Forms submission is never used here.

## Universal Editor fields

N/A (Document Authoring project)
