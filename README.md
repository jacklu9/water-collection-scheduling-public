# Water-Collection Scheduling

A browser-based water collection planner and supply-system simulator, developed from **Meeting water needs in the Rohingya Refugee Camp**, a 2024 UCL group project. **The application uses simulated collection points, water supplies, reservations and demand.** Its geographic reference layer contains historical camp boundaries from April 2023; the operational schematic is a separate constructed scenario.

The project connects three practical questions: how people find and reserve collection times, how a community desk follows up on access and facility problems, and how scheduling interacts with the physical limits of a water supply system.

## Use the application

Requires **Python 3** to serve the site and **Node.js 18+** to run the tests. There are no packages to install or API keys to configure.

```sh
npm start
# Open http://localhost:8080

npm test
npm run check
```

A static server also works: `python3 -m http.server 8080 --bind 127.0.0.1`.

### Plan collection

Choose a point using its card or the schematic, check availability and access information, and reserve a time using a household code. Capacity checks prevent overbooking; each code can hold one active reservation. Cancelling releases the place. Reservation slips can be printed, and the same form supports someone entering a booking on another person's behalf.

### Request and review assistance

“I need help collecting water” creates a request alongside the reservation. The community desk reviews it, and the reservation shows the updated status. This keeps the resident's request and the desk's response connected. The public noticeboard prints collection information separately from household assistance records.

### Follow up on facilities

Residents can report water, equipment, queue or access problems. The desk follows each report through review, waiting for parts, work underway and completion, with a timestamped history and an option to reopen the report. Collection-point service status is controlled separately, so completing a maintenance record leaves the operator to check the facility before reopening it. Closures are also reflected in affected reservations.

### Compare operating strategies

**Queue analysis** compares walk-in demand with staggered appointments. **Supply & repairs** adds inventory, replenishment, outages and closing time. Controls expose the assumptions, and charts and summaries show both waiting and service completion.

## Human-factors design

The interface draws on Wickens, Hollands, Banbury and Parasuraman's *Engineering Psychology and Human Performance*, fourth edition. The principles are translated into concrete interaction decisions:

| Principle | Implementation |
| --- | --- |
| Proximity compatibility, Ch. 3 §3.5 | A point's status, access information, next available slot and booking action appear together. |
| Minimize mental operations, Ch. 4 §1.3 | One collection-assistance request replaces overlapping choices about who enters a booking and who needs help. |
| Establish context, Ch. 6 §5.2 | Task-specific headings organize planning, reservations, community operations and system analysis. |
| Distinguish commands from status, Ch. 6 §5.3 | Availability and progress labels are separate from actions such as reserving, reviewing or reopening. |
| Meaningful feedback, Ch. 12 §9.1 | Booking, cancellation, assistance review and maintenance updates remain visible in the relevant record. |

Native disclosure controls provide short explanations beside unfamiliar terms. Text labels, keyboard focus, a skip link and polite status announcements support navigation. A text list complements the map, while printable slips and the noticeboard provide alternatives to keeping a screen open. The current interface is English.

[Design notes](docs/design.md) and the [human-factors review](docs/human-factors-review.md) give the rationale and checks in more detail.

## Architecture and technology

The application is a static site built with semantic HTML, CSS and JavaScript ES modules. It has no external JavaScript, font, analytics or map dependencies. Pure domain functions separate reservation and reporting rules from DOM rendering; the simulation engines are independent of reservation records.

| File | Responsibility |
| --- | --- |
| `index.html` | Navigation, forms, analysis controls and page structure |
| `src/app.js` | Rendering, events, browser storage, printing and results presentation |
| `src/domain.js` | Capacity and reservation rules, assistance review, facility reports and maintenance transitions |
| `src/simulation.js` | Multi-server walk-in and appointment queue comparison |
| `src/resilience.js` | Event-driven inventory, outage, repair and closing-time model; paired replications |
| `src/style.css` | Responsive layout, interaction states and print layouts |
| `data/` | Geographic reference assets and their provenance |
| `tests/` | Domain, interface-contract and simulation tests |

Records persist in `localStorage` in the current browser. Other devices have separate records, and clearing browser data removes them. The footer reset requires confirmation. No server or account system is required.

## Simulation methods

Both models use first-come, first-served queues and seeded random sampling. Matching seeds reuse demand and service samples across policies, making a policy comparison less sensitive to different random draws.

### 1. Queue scheduling

Let $N$ be household demand, $T$ the collection window, $c$ the number of taps and $m$ mean service time. For household $i$, independent uniform draws generate an early-peaking walk-in arrival and service duration:

$$a_i = T U_i^2, \qquad d_i = m(0.75 + 0.5V_i).$$

With appointment adherence probability $p$, an adhering household instead arrives near its assigned time:

$$a_i = \max\left(0,\frac{(i+0.5)T}{N}+J_i\right), \qquad J_i\sim\mathrm{Uniform}(-5,5).$$

Other households retain their walk-in arrival. Jobs are sorted by arrival; the next available tap determines the start:

$$s_i=\max(a_i,\min_k f_k),\qquad w_i=s_i-a_i,\qquad f_k=s_i+d_i.$$

Here $f_k$ is a tap's next free time. Service continues until every household finishes. Outputs include mean and empirical 95th-percentile wait, the proportion waiting at most 30 minutes, overtime beyond $T$, and queue length sampled every 10 minutes.

### 2. Supply, repairs and hard closing

The second model processes arrival, completion, refill, outage-boundary and closing events. Each collection consumes 20 litres. A job starts when a tap and sufficient stock are available and the whole service interval fits before closing and outside the outage. Water is reserved at service start.

A refill of $R$ litres into capacity $C$, with current stock $S$, accepts:

$$R_{\mathrm{accepted}}=\min(R,C-S).$$

The model tracks the balance:

$$S_{\mathrm{final}}=S_{\mathrm{initial}}+R_{\mathrm{accepted}}-20N_{\mathrm{completed}}.$$

The comparison includes:

- **Walk-ins:** early-peaking arrivals.
- **Appointments:** staggered arrivals for adhering households.
- **Appointments with supply support:** the same demand, taps and water quantity, with repair duration halved and replenishment arriving 25% earlier.

An adjustable access-barrier share assigns some households a 10-minute arrival delay and 25% longer service time. Group completion and waiting summaries allow these assumptions to be examined alongside overall performance.

At closing, the model counts every unserved household, including those still waiting and those not yet arrived. It reports completed-service waiting times alongside completion counts, remaining stock, overflow, stock-blocked time, peak queue and utilization. Time-weighted mean queue length is:

$$\bar Q=\frac{1}{T}\sum_j Q_j(t_{j+1}-t_j).$$

This distinction matters: an operating strategy can reduce the average wait among completed collections while serving fewer households overall.

### Repeated comparisons

The interface runs 30 seeded paired replications. In each replication, the completion difference is $\Delta_r=N_{\mathrm{supported},r}-N_{\mathrm{scheduled},r}$. It reports the mean paired difference and its standard error:

$$\bar\Delta=\frac{1}{n}\sum_r\Delta_r,\qquad SE(\bar\Delta)=\frac{s_\Delta}{\sqrt n}.$$

These models support sensitivity analysis: vary demand, capacity, adherence, supply and repair timing to see which constraints dominate. The implemented scope is a single collection system with one refill and one site-wide outage; routes, abandonment and multi-site transfers are possible extensions.

## Tests

Run `npm test` for the current suite and `npm run check` for syntax checks across all four JavaScript modules. Tests cover capacity enforcement, cancellation, assistance review, maintenance transitions and history, existing-record compatibility, public-print separation, deterministic replay, water balance, group totals, and service constraints around outages and closing time.

Browser interaction checks have also covered booking, cancellation, assistance review, contextual keyboard help and the analysis controls. Verification details are recorded with the design notes.

## Sources

- **Original project:** *Meeting water needs in the Rohingya Refugee Camp*, UCL, 2024. Team: Ayush Khatiwada, Trevor Wai, Stanley Hsu, Jack Lu, Yifan Luo, Khalid Elobaid, Xuan Cheng and Yuxuan Han. This repository develops its communal-app proposal.
- **Human factors:** Wickens, C. D., Hollands, J. G., Banbury, S., & Parasuraman, R. *Engineering Psychology and Human Performance*, fourth edition, Routledge 2016 reprint of the 2013 edition. Relevant sections are identified above.
- **Geographic context:** [HDX camp outlines](https://data.humdata.org/dataset/outline-of-camps-sites-of-rohingya-refugees-in-cox-s-bazar-bangladesh), April 12, 2023, 33 camp boundaries, CC0. Source organizations include RRRC, ISCG, the Site Management Sector, UNHCR and IOM. [Provenance metadata](data/map-provenance.json) preserves the resource URL and license details.
- **Water-system planning:** [WASH Sector Water Strategy, February 2025](https://rohingyaresponse.org/wp-content/uploads/2026/07/WASH-Sector-Water-Strategy-06.02.25.pdf).
- **Maintenance workflow:** [Guidance Note on Community-Led Repair and Maintenance of WASH Facilities, November 2025](https://rohingyaresponse.org/wp-content/uploads/2026/07/Guidance-Note-on-Community-Led-Repair-and-Maintenance-of-WASH-Facilities-NOV-2025.pdf).
- **Supply-system methods:** [Compendium of Water Supply Technologies in Emergencies](https://www.washnet.de/wp-content/uploads/2021/09/GWN_Emergency-Water-Compendium_2021_new.pdf), 2021.
- **Discrete-event modelling reference:** [SimPy resource, inventory and replenishment example](https://simpy.readthedocs.io/en/stable/examples/gas_station_refuel.html). This repository implements its own event logic in JavaScript.
- **Accessible controls and feedback:** W3C [disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) and [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
