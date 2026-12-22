# 06 · ANSWERS: Intro, Summary & Behavioural

> Answers to [01-Intro-Summary-Behavioral](01-Intro-Summary-Behavioral.md). Written in first person. **Replace `[brackets]` with your real details** and rehearse out loud until it sounds like you, not a script.

---

## A. Tell Me About Yourself: Follow-ups

**Q: Which project are you most proud of? Why?**
> "The Enterprise Procurement & Financial Upgrade. I took a JavaScript codebase that was getting hard to maintain and restructured it with TypeScript, MUI and Storybook. I implemented Keycloak SSO with custom flows across multiple environments, and built the feature-flag system that controls which modules are live in staging vs production. I'm proud of it because it touched architecture, security and developer experience together, and it made the whole team faster. New modules now follow a clear pattern and reuse documented components."

**Q: What does a typical day look like?**
> "Stand-up in the morning, then focused development on my sprint tickets. Usually a mix of feature work, reviewing a couple of PRs, and syncing with the backend team on API contracts. I take part in requirement discussions and demos with the client or product owner. I also spend some time on tests and Storybook stories for anything I build. Toward the end of the day I update JIRA and flag any blockers."

**Q: What's your role? Team size? Who do you report to?**
> "I'm the senior frontend engineer on the project, in a team of about [X] people: [N] frontend, [N] backend, QA and a project manager/tech lead. I report to [tech lead / delivery manager]. I own the frontend architecture for my modules, review frontend PRs, and help junior developers when they're stuck."

**Q: What's the split between frontend and other work?**
> "About [80–90]% frontend: React, TypeScript, state, UI, testing. The rest is integration work: API contracts with the backend, Keycloak configuration, AWS (S3 configs, QuickSight embedding), CI build configs, and lately AI-agent tooling with Kiro."

---

## B. Summary Section

**Q: Have you done any backend work? Comfortable with Node?**
> "My main focus is frontend, but I'm comfortable reading and writing Node/Express code. I understand REST API design, auth middleware and JWT validation, and I've worked closely on API contracts. On the Kiro workbook builder, the generated apps include backend pieces I worked with. I'd be happy to contribute to a BFF layer or Next.js API routes."

**Q: Walk me through your growth over 3 years.**
> "I joined QBurst in August 2023 straight after my B.Tech. Year one was the RFP collaboration platform: I learned the enterprise codebase, wrote and rewrote unit tests, integrated QuickSight and replaced a legacy positioning library with a custom dropdown. Year two I was building larger features on my own: the internal social platform and then the multimodal LLM chat interface, where I owned the chat, upload and preview systems. In year three I moved into ownership and architecture: restructuring the procurement codebase, Keycloak SSO, the feature-flag system, and AI-agent tooling with Kiro. That's when I was promoted to Senior. So it went from tasks, to features, to modules and architecture decisions."

**Q: What makes an app scalable? What scale did you work at?**
> "For a frontend, scalability is mostly about the **codebase** and the **team**, not just traffic. That means a feature-based folder structure, TypeScript for safe refactoring, a shared component library documented in Storybook, a centralised API layer, clear state boundaries, and code splitting so the bundle doesn't grow linearly with features. Feature flags let us ship continuously. The procurement app has around [N] modules and is used by [N users / multiple departments] across [N] environments."

**Q: How did you work with international clients? Time zones?**
> "We had overlapping hours for calls, and I kept communication async the rest of the time: clear JIRA updates, short screen recordings for demos, and written summaries of decisions. When requirements were ambiguous I wrote down my assumptions and confirmed them before building, which avoided rework across time zones."

**Q: Example of a module you owned end to end?**
> "The feature-flag system. I gathered the requirement (control module access separately in staging and production), designed the config format and the `useFeatureFlag` hook plus the `<Feature>` component, integrated it into routes and navigation, wrote tests, documented the usage for the team, and supported it after release. Another is Keycloak SSO: from configuring the client settings with the backend team to token refresh, role guards and multi-environment builds."

**Q: What legacy code did you modernise? How did you avoid breaking things?**
> "Two examples. In the RFP project I replaced Tether, a jQuery-era positioning library, with a custom React dropdown for inline table editing. In the procurement project I migrated JavaScript to TypeScript and inconsistent UI to MUI + Storybook. To avoid breaking things I migrated **incrementally**, one feature at a time with `allowJs` on, wrote tests around the existing behaviour before refactoring, kept PRs small, and used feature flags so a new module could be switched off if needed."

**Q: What performance improvements did you make? Which accessibility standards?**
> "Performance: route-level lazy loading, debounced server-side search with pagination in the infinite-scroll dropdown instead of loading thousands of options, memoising heavy chat message components, revoking object URLs to avoid memory leaks in previews, and [your bundle/LCP improvement with numbers]. Accessibility: I follow WCAG 2.1 AA. That means semantic HTML, keyboard navigation, focus trapping and focus return in modals, ARIA roles for tabs, `aria-live` for chat messages, and colour contrast. I test with axe, Lighthouse and keyboard-only navigation."

---

## C. Career & Promotion

**Q: What did you do to get promoted to Senior?**
> "Mainly consistent ownership. I took on the critical modules (SSO, feature flags, the codebase restructure) and delivered them reliably. I also started doing things beyond my own tickets: reviewing PRs, setting up TypeScript and Storybook standards, helping juniors debug, and taking part in technical discussions with the client. My lead's feedback was that I could be trusted with ambiguous problems without close supervision."

**Q: Junior vs senior?** → (answer already in [01](01-Intro-Summary-Behavioral.md#3-career--promotion-questions))

**Q: Do you mentor? Do code reviews? What do you look for?**
> "Yes. I review most frontend PRs on my project. I check correctness first, then readability and naming, whether a shared component already exists, TypeScript types (no lazy `any`), edge cases like empty, error and loading states, unnecessary re-renders, accessibility, and whether there are tests. I try to explain *why* in comments rather than just saying 'change this', and for juniors I sometimes pair on the fix."

**Q: Why do you want to leave QBurst?**
> "I've learned a lot at QBurst and I'm grateful for the growth, including the promotion. In services, I move between client projects. Now I want to go deeper on one product, own it long-term, see the impact of my work on real users and metrics, and work at a larger scale. This role offers exactly that [mention something specific about the company]."

**Q: Where do you see yourself in 3–5 years?**
> "Growing into a lead or staff-level frontend role: owning architecture decisions, mentoring engineers, and getting deeper into performance, design systems and frontend system design."

**Q: Services vs product: how will you adapt?**
> "Services taught me to ramp up quickly on new domains and codebases and to communicate clearly with stakeholders. In a product company I'll bring the same ownership but think longer-term: maintainability, metrics, user feedback and iterating on the same product. I'm excited about that."

---

## D. STAR Stories: Ready Answers

**Challenging technical problem: Keycloak SSO**
> **S:** The procurement platform needed enterprise SSO across dev, staging and production, each with different Keycloak settings. **T:** I owned the frontend integration, including custom auth flows. **A:** I initialised `keycloak-js` with Authorization Code + PKCE before rendering the app, kept tokens in memory, refreshed tokens silently before expiry using `updateToken` inside an Axios request interceptor, built role-based route guards from the token's roles, handled logout properly, and set up environment-specific configuration so the same code builds for every environment. I also solved [a specific issue: redirect loop / double init in StrictMode / token expiring during long forms]. **R:** Users sign in once across the suite, there are no hardcoded environment values, and adding a new environment is just a new config file.

**Improved productivity: Kiro template**
> **S:** Turning complex business workbooks into web apps was repetitive: auth, roles, CRUD screens and approval flows rebuilt every time. **T:** Build a reusable template to automate it. **A:** I wrote most of the Kiro sub-agents, each with one job (analysing the workbook, generating the data model, APIs, UI and tests), and the steering/config files encoding our stack and conventions. I also owned the change management module. **R:** Development time and effort dropped by about 60% compared with building a similar workbook app manually [how measured].

**Legacy codebase: procurement restructure**
> **S:** The procurement app was plain JavaScript with duplicated, inconsistent components. **T:** Make it maintainable without pausing feature work. **A:** I introduced TypeScript incrementally, created an MUI theme and a shared component library, documented the components in Storybook, and moved to a feature-based folder structure, one module at a time. **R:** Fewer UI inconsistencies, faster development of new screens by reusing documented components, and safer refactoring thanks to types.

**Disagreement**
> "On [project], a teammate wanted to keep adding props to one big table component for every new screen. I felt it was becoming unmaintainable. Instead of arguing, I made a small proof of concept using composition (column definitions + render slots) and showed both versions side by side. We agreed on the composition approach, and the component stayed simple. I learned that showing code beats debating opinions." [Use your real example.]

**Mistake / missed deadline**
> "Early on I underestimated a task because I didn't check the API contract first, and the response shape was different from what I expected, so I missed the sprint commitment by two days. I told my lead as soon as I knew, not at the deadline. Since then I confirm API contracts and edge cases before estimating, and I break tasks into smaller pieces so risks show up early." [Use your real example.]

**Learned quickly**
> "QuickSight embedding: I had never used it, and the client needed embedded dashboards within the sprint. I read the AWS docs and the embedding SDK, understood that the embed URL must be generated server-side, built a small prototype in a day, then integrated it with our auth. Kiro and AI agents were similar: I took the course, attended AI Dev Day, and applied it directly to the workbook builder."

**Ownership beyond role**
> "Nobody had been assigned to manage module rollout across staging and production. Releases were blocked whenever one module wasn't ready. I proposed and built the feature-flag system so unfinished modules could be merged but hidden, which unblocked releases."

**Production bug**
> "[Real example.] Template: users reported [issue]. I reproduced it in staging, checked the console and network logs, found [root cause], shipped a hotfix (or turned the feature flag off to mitigate immediately), then added a test to cover the case and shared a short write-up with the team."

**Critical feedback**
> "My lead told me my PRs were too large to review properly. I started splitting work into smaller PRs (types/API layer first, then UI, then tests), which made reviews faster and caught issues earlier." [Use your real example.]

**Working with designers**
> "I take the Figma file, identify repeated patterns, and map colours, spacing and typography to MUI theme tokens rather than hardcoding them. I ask the designer about states that are often missing (loading, empty, error, disabled, long text, mobile). Then I build the component in Storybook so the designer can review it before it's integrated."

**Unclear requirements**
> "I ask clarifying questions early, write down my assumptions in the ticket, and if it's still fuzzy I build a quick prototype or Storybook mock to confirm the direction before investing in the full implementation."

**Prioritising**
> "I look at impact and urgency, check dependencies (is someone blocked by me?), and align with my lead on priorities. I break big tasks into smaller deliverables and communicate early if something is at risk."

**Agile**
> "Two-week sprints with stand-ups, sprint planning with story-point estimation, backlog grooming, sprint review/demo with the client, and retrospectives. Everything is tracked in JIRA. Our definition of done includes code review, tests, and QA sign-off on staging."

---

## E. Working Style

**Q: How do you stay updated?**
> "React and Next.js docs and release notes, courses (I completed React – The Complete Guide and the Next.js Complete Developer's Guide), conferences and events like AI Dev Day, and side projects like the Secret Santa platform, where I try new things such as Next.js App Router and Tailwind."

**Q: How do you ensure quality before shipping?**
> "TypeScript and ESLint catch a lot early. Then unit and integration tests with Jest and RTL, a Storybook visual check for UI, code review, and QA on staging. Risky features go behind a feature flag."

**Q: How do you estimate?**
> "Break the task into sub-tasks (API integration, UI, states, tests), estimate each, add buffer for unknowns, and compare with similar past tickets. If there's a big unknown I suggest a short spike first."

**Q: What do you do when stuck?**
> "Time-box it. First I reproduce and isolate the problem, read the docs and source, and use the debugger or AI tools to explore. If I'm still stuck after about [an hour or two], I ask a teammate with a clear summary of what I've tried. That respects their time and usually gets a fast answer."
