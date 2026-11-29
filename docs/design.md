# Design and evidence

## Proposal to implementation

The project builds on the design brief (*Design_Brief_V2.pdf*) and Group 11 poster (*HTCTW_Poster_Group_11_V1.pdf*) developed for UCL's *How to Change the World* programme in 2024.

The proposal included collection-point maps, reservations, availability/queue information, reporting, volunteer support and integration with mosque loudspeakers. The implementation prioritizes the scheduling loop and non-smartphone participation. It uses an illustrative collection-point schematic and displays available-slot counts to show reservable capacity.

### Human-systems design choices

- **Access and inclusion:** assisted bookings share the same reservation pool; a volunteer can book on a resident's behalf. Paper slips and announcements offer non-phone paths. No disability diagnosis is requested.
- **Situation awareness:** status, capacity and closure effects remain visible. A later closure flags existing reservations rather than silently deleting them.
- **User control:** explicit booking and cancellation; repeat cancellation is harmless. A cancellation restores capacity.
- **Privacy:** household codes are synthetic; no contact details, geolocation or free-text sensitive reports. The public noticeboard excludes codes. No telemetry.
- **Low bandwidth:** local assets, system fonts and SVG; no map tiles or remote dependencies.
- **SDG 6:** the project supports coordination and planning for water access. Its effects on access and waiting times require field evaluation.

## Geographic context

The source concerned Rohingya camps in Cox’s Bazar, Bangladesh, but named no individual camp. Public context is available at:

- https://rohingyaresponse.org/resources-data/ — RCP Secretariat / UNHCR Bangladesh resources; camp boundaries listed 24 August 2025.
- https://rohingyaresponse.org/sectors/coxs-bazar/wash/ — WASH maps and infrastructure resources. These are dated publications, not live operational feeds.
- https://data.unhcr.org/en/situations/myanmar_refugees — UNHCR response portal.

The HDX CKAN dataset metadata confirms CC0 for the 12 April 2023 A1 camp outlines. A GeoJSON conversion and rendered historical context map of 33 camp outlines are included in `data/`, with provenance metadata. No water-point records are bundled. These historical outlines do not establish current conditions. Future imports must retain attribution, date, permission and provenance, and stay separate from synthetic booking/status tables.

## Established background used in original proposal

- Akhter et al. (2020), *Drinking Water Security Challenges in Rohingya Refugee Camps of Cox’s Bazar, Bangladesh*. https://doi.org/10.3390/su12187325
- UNHCR, *WASH in Emergencies*. https://emergency.unhcr.org/emergency-assistance/water-sanitation-and-hygiene/wash-emergencies

Original proposal population, smartphone and water-volume figures were historical context, not current facts; the UI does not repeat them as current statistics.

## Before operational use

Work with residents and implementing organizations on language, literacy, device access, participation, safeguarding, accessibility and allocation policy. Validate site conditions and data sources. Add authenticated shared storage, transactional reservations, offline synchronization/conflict management, retention/deletion procedures and accessible audio. Conduct usability evaluation and operational trials to assess outcomes. Fulfilling collection-help requests requires an operational volunteer service.


## Challenge brief added to the evidence base

Mariam Zaqout, UCL STEaPP, *How to Change the World 2024: Rohingya Refugee Camp Challenge Brief* (May 2024), especially pages 14–16: the chosen challenge is a community-led drinking-water initiative, requiring attention to dignity, safety, vulnerable groups, climate adaptation, logistics and sustained operation. Future work should compare assisted coordination, public information and infrastructure capacity changes as complementary ways to support this initiative.

## Simulation models

The repository includes two complementary discrete-event models: a queue sandbox in `src/simulation.js` for comparing arrival patterns, and a resilience lab in `src/resilience.js` for finite water supply and operational disruptions. Both use scenario assumptions for arrival and service distributions; field calibration remains future work.

The queue sandbox uses a finite-horizon, first-come-first-served multi-server queue. Collection continues after the nominal arrival window and overtime is reported. Service durations are uniform from 0.75 to 1.25 times the selected mean. Walk-in arrival time is `window * U²`; staggered appointments include ±5-minute jitter. Both policies use common sampled durations, adherence and base arrivals. Water inventory, refill, outages and paired replications are implemented in the resilience lab described below.

## Resilience lab

The resilience lab uses a finite-day model with a hard close, finite tank, one refill, whole-site outage, repair and three policy arms: walk-in collection, appointments, and appointments with logistics support. A collection session is admitted only when it can finish by closing without overlapping an outage. This conservative rule requires each session to fit within an uninterrupted service period. All collected volumes are charged at service start; every admitted session finishes within the day. Unserved demand includes both queued and late arrivals. Refill accepted/overflow and remaining stock are accounted separately.

Logistics support halves the repair duration and moves the refill earlier by 25%, with the same water quantity, taps and demand. These controlled assumptions distinguish logistics support from scheduling effects. By default, 30 seeded replications produce the mean paired difference in completed households between supported and scheduled policies, together with its standard error. Group completion shows the effect of a synthetic access-barrier scenario: selected households arrive 10 minutes later and require 25% longer service.

Source for the maintenance design: WASH Sector, *Community-Led Repair and Maintenance of WASH Facilities* (November 2025), https://rohingyaresponse.org/wp-content/uploads/2026/07/Guidance-Note-on-Community-Led-Repair-and-Maintenance-of-WASH-Facilities-NOV-2025.pdf . The guidance informs the focus on training, stock, records and agency-supported repairs. Repair and refill parameter values are scenario assumptions for comparison. The model uses the Resource/Container modeling analogy from SimPy's gas-station example, implemented as deterministic JavaScript events: https://simpy.readthedocs.io/en/stable/examples/gas_station_refuel.html .

Validation covers household/water conservation, hard closing, no overlap with outages, no negative stock, tap concurrency, overflow accounting, zero-demand/zero-water cases, identical policies with zero adherence, group coverage and reproducible replications. Field calibration, abandonment, no-shows, multiple sites, travel-time estimation, route geometry and real intervention evaluation remain outside the current model.

## Community-maintenance follow-through

Facility reports follow a lifecycle: awaiting review → reviewed → waiting for parts / work underway → work completed, with a reopening path and timestamped history. This implements the record-keeping and spare-parts concerns in the November 2025 community-led repair guidance. Completing work does not reopen a water point; the operator must separately check and change service status. Existing records without histories remain compatible. Reports store a collection point, issue category, report identifier, workflow status and timestamped updates.

The interface keeps current status, available actions and update history together, applying the proximity and feedback principles in `human-factors-review.md`. Additional guidance is accessible beside the report workflow. The implementation supports a local simulated maintenance queue; operational use requires a connection to the responsible maintenance team.
