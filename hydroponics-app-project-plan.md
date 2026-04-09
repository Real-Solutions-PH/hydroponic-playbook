# Hydroponics Mobile App Software Project Plan

## Project Overview

### Working title
HydroManager (placeholder)

### Purpose
Build a mobile app for iOS and Android that helps hydroponics growers manage crop guides, inventory, planting cycles, setup-specific daily tasks, and farm sales operations, with a future path to IoT-based monitoring.

### Product vision
Create the operating system for small-to-medium hydroponics growers: one app that connects daily farm work, crop data, setup management, inventory, and business performance.

### Primary users
- Hobbyist hydroponics growers scaling toward small commercial production.
- Small commercial hydroponic operators using DFT, NFT, Dutch bucket, and similar setups.
- Farm owners or operators who need day-to-day operational tracking without enterprise ERP complexity.

## Product Goals

### Business goals
- Validate demand for a hydroponics-specific operations app.
- Launch an MVP that solves an immediate operational pain point.
- Build a wedge product that can later expand into IoT integration and B2B partnerships.
- Create a reusable agritech SaaS product for Real Solutions.

### User goals
- Know what to do today for each active setup.
- Track what is planted, what is ready for harvest, and what needs maintenance.
- Avoid stockouts of seeds, media, nutrients, and supplies.
- Record sales and understand profit, cost, and crop performance.
- Access crop-specific hydroponic reference data in one place.

### Success criteria
- Users can complete onboarding and add a setup in under 10 minutes.
- Users receive a relevant daily checklist after setup and planting data are entered.
- Users can track inventory and planting status without spreadsheets.
- At least 3 core workflows are retained weekly: setup tracking, checklist completion, and plant management.

## Scope

### MVP scope
1. User authentication and profile.
2. Setup management.
3. Plant management.
4. Crop guide library.
5. Daily checklist engine.
6. Inventory management.
7. Notifications and reminders.
8. Basic dashboard and reports.

### Post-MVP scope
1. Sales, storage, and COGS management.
2. Trend analytics and profitability views.
3. IoT sensor integrations for pH, EC/PPM, and temperature.
4. Multi-user/team support.
5. Data export and admin tools.
6. Marketplace or supplier integrations.

### Out of scope for MVP
- Full hardware integration.
- Advanced AI diagnosis.
- Full accounting system.
- Desktop web dashboard.
- Multi-tenant enterprise admin suite.

## Core Features

### 1. Crop guide library
Provide crop profiles for lettuce, pechay, kangkong, basil, and other target crops.

Each crop profile should include:
- Recommended pH range.
- Recommended EC or PPM range.
- Sunlight or lighting requirement.
- Germination time.
- Estimated harvest window.
- Common problems and basic remediation notes.
- Compatible setup types.

### 2. Setup management
Allow the user to create and manage farm setups.

Example setup fields:
- Setup name.
- Setup type: DFT, NFT, Dutch bucket, Kratky, etc.
- Capacity or slot count.
- Location.
- Start date.
- Water volume.
- Notes.
- Active or archived status.

### 3. Plant management
Track what is planted in each setup and where each crop is in its lifecycle.

Plant record fields:
- Crop type.
- Setup assignment.
- Quantity.
- Planting date.
- Expected harvest date.
- Growth stage.
- Status: active, harvested, failed, discarded.
- Maintenance notes.

### 4. Daily checklist engine
Generate daily tasks based on the user's setup type, planted crops, and maintenance schedule.

Sample tasks:
- Check water level.
- Inspect roots and leaves.
- Measure pH.
- Measure EC/PPM.
- Refill nutrient solution.
- Clean filters or lines.
- Prepare seedlings for transplant.
- Harvest ready crops.

### 5. Inventory management
Track farm consumables and critical materials.

Inventory items:
- Seeds.
- Rockwool.
- Nutrient solution A/B.
- Net cups.
- Pumps.
- Tubing.
- Packaging materials.

Capabilities:
- Current quantity.
- Unit of measure.
- Minimum stock threshold.
- Restock reminder.
- Usage logs.

### 6. Notifications and reminders
- Daily checklist reminder.
- Harvest reminder.
- Low-stock inventory alert.
- Manual measurement reminder.

### 7. Reporting dashboard
For MVP, include:
- Active setups.
- Active crops.
- Crops nearing harvest.
- Low-stock items.
- Task completion rate.

## Future Features

### Sales and storage management
- Sales entries by product and date.
- COGS estimation by crop batch.
- Gross sales and net sales views.
- Harvest-to-sale traceability.
- Waste or spoilage logging.

### IoT integration
- Sensor data ingestion from pH, EC/PPM, and temperature devices.
- Real-time alerting when values move outside target range.
- Historical charts by setup.
- Sensor-to-setup mapping.

### Smart recommendations
- Flag crops with overdue maintenance.
- Recommend nutrient checks based on crop stage and setup.
- Detect probable stockout dates from usage patterns.

## Suggested Product Strategy

### Positioning
A hydroponics operations app for growers who are too advanced for notes and spreadsheets, but too small for enterprise farm software.

### MVP wedge
Lead with the setup-aware daily checklist, because it is the most differentiated and habit-forming feature.

### Monetization direction
- Free tier: limited setups and crop records.
- Paid tier: unlimited setups, inventory, advanced reminders, reports.
- Future premium tier: sales analytics, IoT dashboard, team access.

## Functional Requirements

### User accounts
- Sign up with email, Google, or Apple.
- Sign in and reset password.
- Update profile and farm preferences.

### Setup module
- Create, edit, archive, and delete setups.
- Assign crops to setups.
- Store configuration metadata.

### Crop guide module
- Browse crop library.
- Search and filter by crop type or setup compatibility.
- View crop parameters and lifecycle info.

### Plant tracking module
- Add planting batches.
- Edit lifecycle status.
- Mark harvested or failed batches.
- View countdown to harvest.

### Checklist module
- Generate daily checklist per setup.
- Mark tasks as done, skipped, or delayed.
- Support recurring and conditional tasks.

### Inventory module
- Create inventory items.
- Update stock levels.
- Record usage and replenishment.
- Trigger low-stock alerts.

### Reports module
- Show operational summary cards.
- Show simple trend lines and counts.
- Surface at-risk items and upcoming actions.

## Non-Functional Requirements

- Mobile-first experience.
- Offline-friendly for core workflows.
- Fast sync when connectivity returns.
- Secure authentication and encrypted transport.
- Reliable push notifications.
- Scalable data model for future IoT events.
- Simple UI for non-technical growers.

## Recommended Tech Stack

### Mobile app
- Flutter or React Native.

Recommendation: **Flutter** if the goal is fast cross-platform delivery with strong UI consistency and one codebase.

### Backend
- FastAPI or NestJS.

Recommendation: **FastAPI** if Real Solutions wants fast iteration, typed APIs, and Python alignment for future analytics and IoT logic.

### Database
- PostgreSQL for primary relational data.
- Redis optional for queueing and caching.

### Auth
- Firebase Auth, Supabase Auth, or custom JWT auth.

Recommendation: **Supabase Auth** for speed of implementation, or a custom auth layer if tighter backend ownership is preferred.

### Storage
- Object storage for images, attachments, and future sensor logs.

### Notifications
- Firebase Cloud Messaging.

### Admin and analytics
- Metabase or custom internal admin panel later.

## Suggested Architecture

### Client
- Mobile app UI.
- Local cache for offline actions.
- Notification handling.

### API layer
- REST API first.
- Clear module boundaries by domain.

### Domain modules
- Auth.
- Users.
- Setups.
- Crops.
- Plant batches.
- Checklist tasks.
- Inventory.
- Reports.
- Sales.
- IoT devices and telemetry.

### Data model outline
Key entities:
- User
- Farm
- Setup
- Crop
- CropGuide
- PlantBatch
- TaskTemplate
- DailyTask
- InventoryItem
- InventoryTransaction
- Sale
- Expense
- SensorDevice
- SensorReading

## Delivery Phases

### Phase 0: Discovery and validation (1 to 2 weeks)
Deliverables:
- Product requirements document.
- Feature prioritization.
- User flow map.
- Data model draft.
- UI wireframes.
- Technical architecture decision.

### Phase 1: Foundation (2 weeks)
Deliverables:
- Repo setup.
- CI/CD basics.
- Authentication.
- Base navigation.
- Design system.
- Backend project skeleton.
- Database schema v1.

### Phase 2: MVP core operations (4 to 6 weeks)
Deliverables:
- Setup management.
- Crop guide library.
- Plant tracking.
- Daily checklist engine.
- Inventory management.
- Basic push notifications.

### Phase 3: Reporting and polish (2 to 3 weeks)
Deliverables:
- Summary dashboard.
- Low-stock and harvest alerts.
- UX refinements.
- Error handling.
- Offline improvements.
- Beta release build.

### Phase 4: Pilot and iteration (2 to 4 weeks)
Deliverables:
- Internal pilot on a real hydroponics setup.
- Bug fixes.
- Analytics instrumentation.
- Pricing and packaging test.
- App store preparation.

### Phase 5: Commercial expansion (post-MVP)
Deliverables:
- Sales and COGS module.
- Role-based access.
- Multi-farm support.
- IoT integration.
- Subscription billing.

## Indicative Timeline

| Phase | Duration | Cumulative Timeline |
|---|---:|---:|
| Discovery and validation | 1-2 weeks | Week 1-2 |
| Foundation | 2 weeks | Week 3-4 |
| MVP core operations | 4-6 weeks | Week 5-10 |
| Reporting and polish | 2-3 weeks | Week 11-13 |
| Pilot and iteration | 2-4 weeks | Week 14-17 |

Estimated MVP launch window: **12 to 17 weeks** for a focused first release.

## Team Plan

### Lean team option
- 1 Product-minded founder or product owner.
- 1 Mobile engineer.
- 1 Backend engineer.
- 1 UI/UX designer part-time.
- 1 QA tester part-time.

### Solo-founder option
A single technical founder can ship the MVP if scope is tightly controlled and design complexity stays moderate.

Recommended solo founder approach:
- Build mobile app and backend in parallel.
- Reuse a clean component library.
- Keep v1 reporting simple.
- Delay IoT, advanced analytics, and multi-user features.

## Backlog Prioritization

### Must-have
- Authentication.
- Setup CRUD.
- Plant batch tracking.
- Crop guide lookup.
- Daily task generation.
- Task completion tracking.
- Inventory CRUD.
- Alerts and reminders.

### Should-have
- Dashboard summary.
- Basic analytics.
- Export to CSV.
- Archived setup history.

### Could-have
- Photo logs.
- Notes with attachments.
- QR labels for setups.
- Voice input.
- AI recommendations.

### Won't-have for MVP
- Full IoT dashboard.
- Hardware store integration.
- Multi-tenant admin suite.
- Advanced demand forecasting.

## Milestones and Exit Criteria

### Milestone 1: Architecture approved
Exit criteria:
- Stack selected.
- Database schema drafted.
- Screens and flows reviewed.

### Milestone 2: Core setup workflow usable
Exit criteria:
- User can sign in, add setup, add crop batch, and see setup details.

### Milestone 3: Daily checklist working
Exit criteria:
- Tasks are generated correctly based on setup and plant data.
- Reminders trigger reliably.

### Milestone 4: Inventory tracking working
Exit criteria:
- User can add inventory items, adjust stock, and receive low-stock warnings.

### Milestone 5: MVP beta ready
Exit criteria:
- End-to-end flows are stable.
- Major bugs resolved.
- Test users complete onboarding successfully.

## Risks and Mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| Scope creep | Delays launch | Lock MVP around checklist, setups, crop guide, inventory |
| Weak retention | Poor traction | Make checklist and reminders the daily habit loop |
| Crop data inaccuracies | User distrust | Start with a curated crop set and expert-reviewed values |
| Complex UX | Low adoption | Keep v1 flows simple, opinionated, and fast |
| Offline issues | Poor field usability | Use local cache and deferred sync |
| IoT distraction | Slower MVP delivery | Treat IoT as Phase 5, not MVP |

## QA Plan

### Testing types
- Unit tests for checklist generation and inventory logic.
- API tests for CRUD and auth.
- Integration tests for setup-to-task workflows.
- Manual testing on Android and iPhone.
- Field testing on a real hydroponic setup.

### Beta test scenarios
- First-time onboarding.
- Adding a 106-slot DFT setup.
- Assigning multiple crops to different setups.
- Completing daily tasks for active plants.
- Depleting and restocking inventory.
- Marking harvest complete.

## Analytics Plan

Track:
- Setup creation rate.
- Number of active plant batches.
- Checklist completion rate.
- Daily active users.
- Weekly retained users.
- Low-stock alert interactions.
- Most viewed crop guides.

## Launch Plan

### Pre-launch
- Validate crop database for initial crops.
- Prepare screenshots and app descriptions.
- Invite 5 to 20 pilot users.
- Set up support workflow and feedback form.

### Launch
- Release beta to pilot users first.
- Fix critical issues quickly.
- Launch publicly after stable week-over-week usage.

### Distribution channels
- Hydroponics Facebook groups.
- TikTok and YouTube demo content.
- Partnerships with hydroponics suppliers.
- Local agriculture and urban farming communities.

## Suggested MVP Screens

1. Onboarding.
2. Home dashboard.
3. My setups.
4. Setup detail.
5. Add plant batch.
6. Crop guide library.
7. Daily checklist.
8. Inventory.
9. Notifications.
10. Profile and settings.

## Recommended First Sprint

### Sprint goal
Enable a user to sign in, create one setup, add one crop batch, and receive a generated checklist.

### Sprint scope
- Auth flow.
- Setup CRUD.
- Crop guide seed data.
- Plant batch CRUD.
- Checklist generation logic.
- Home dashboard shell.

### Sprint deliverables
- Clickable app flow.
- Working API endpoints.
- Database schema for core entities.
- Checklist rules engine v1.

## Final Recommendation for Real Solutions

This is a strong software product candidate if the first release stays tightly focused on operational workflows rather than trying to become an all-in-one agritech platform immediately.

The best execution strategy is:
1. Start with setup management, plant tracking, crop guides, inventory, and the checklist engine.
2. Dogfood the app on a real hydroponics setup.
3. Use real operational pain points to shape the next release.
4. Add sales analytics and IoT only after the daily workflow becomes sticky.

That sequence gives Real Solutions the best chance of reaching product-market fit with a manageable build scope.
