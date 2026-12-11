# urgent-care-queue

Custom **custom** block. Purpose: Carousel of urgent care location cards (name, live walk-in queue from ClockwiseMD, today's hours, Save My Spot / Video Visit / Call / Directions buttons); hides the wait line when no data is available..

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Optional config rows (key | value): Wait Endpoint (template with {id}, default https://api.clockwisemd.com/v1/hospitals/{id}/waits), Wait Label (with {count}), Label (carousel aria-label). Then one row per location: cell 1 name heading + hours list; cell 2 (optional) action links; optional cell with the ClockwiseMD clinic id (digits) — otherwise the id is read from a /hospitals/<id> link..

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
