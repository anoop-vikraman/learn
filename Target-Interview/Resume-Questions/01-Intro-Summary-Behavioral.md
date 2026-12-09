# 01 · Intro, Summary & Behavioural Questions

> ✅ **Answers:** [06-Answers-Intro-Behavioral.md](06-Answers-Intro-Behavioral.md)

## 1. "Tell me about yourself" (60–90 seconds)

**Structure:** Present → Past highlights → Strengths → Why this role.

> "I'm a Senior Software Engineer at QBurst, focused on frontend. I've been there since August 2023, a little over 3 years, building enterprise web apps with React, TypeScript and Redux for global and internal clients.
>
> Recently I've been working on an enterprise procurement and financial platform. I restructured the codebase with TypeScript, MUI and Storybook, implemented Keycloak SSO with custom auth flows, and built a feature-flagging system to control module access across environments. Before that I built a multimodal LLM chat interface supporting text, image, voice and video input, and I integrated AWS QuickSight analytics into an RFP collaboration platform.
>
> Right now I'm also working on an AI-driven workbook app builder, where I wrote most of the Kiro sub-agents for a template that turns complex workbooks into role-based web apps and cut development effort by around 60%.
>
> I enjoy owning modules end to end, modernising legacy code, and building reusable, accessible components. I was promoted to Senior for that ownership. I'm looking for [a role where I can work on larger-scale frontend architecture / product impact / …], which is why this role interests me."

### Follow-ups to expect
- Which project are you most proud of? Why?
- What does a typical day look like for you?
- What's your role in the team? How big is the team? Who do you report to?
- What's the split between frontend work and other work?

---

## 2. Summary Section Questions

| Resume line | Likely question | What they want |
|---|---|---|
| "Frontend-focused" | Have you done any backend work? Comfortable with Node? | Honesty + willingness. Mention REST integration, S3 config loading, BFF understanding. |
| "3+ years" | Walk me through your growth over 3 years. | Clear progression: tasks → features → owning modules → leading/mentoring. |
| "scalable, enterprise-grade" | What makes an app scalable? What scale did you work at? | Modular architecture, TypeScript, reusable components, code splitting, state design. Users/modules count. |
| "global and internal clients" | How did you work with international clients? Time zones? | Communication, requirement clarification, demos, async updates. |
| "owning complex modules end-to-end" | Give an example of a module you owned end to end. | Requirement → design → implementation → testing → deployment → support. |
| "modernizing legacy codebases" | What legacy code did you modernise? How did you avoid breaking things? | jQuery → React, JS → TS, incremental migration, tests first, feature flags. |
| "high-performance, accessible UIs" | What performance improvements did you make? What accessibility standards do you follow? | Lazy loading, memoisation, virtualisation; WCAG 2.1 AA, keyboard nav, ARIA, focus management. |

---

## 3. Career & Promotion Questions

**Q: You were promoted to Senior. What did you do to earn it?**
Outline: consistent ownership of critical modules (name them) → reliability (delivered on time, low bug rate) → technical leadership (code reviews, set up Storybook/TS standards, helped juniors, made architecture decisions) → client trust.

**Q: What's the difference between a junior and a senior engineer, in your view?**
> "A junior completes well-defined tasks. A senior handles ambiguity: clarifies requirements, designs solutions with trade-offs in mind, thinks about maintainability, testing and edge cases, unblocks others, and owns outcomes rather than just tickets."

**Q: Do you mentor anyone? Do you do code reviews? What do you look for in a review?**
Correctness → readability/naming → reusability (does a shared component already exist?) → types → edge cases/error handling → performance (unnecessary re-renders) → accessibility → tests.

**Q: Why do you want to leave QBurst?**
Keep it positive: growth, product ownership, scale, new domain. **Never criticise your current employer.**

**Q: Where do you see yourself in 3–5 years?**
"Growing toward a lead/staff frontend role: owning architecture, mentoring, and getting deeper into performance and system design."

**Q: Services company vs product company: how will you adapt?**
"In services I've adapted quickly to different domains and codebases. In a product company I'm excited to go deeper on one product, its metrics, and long-term quality."

---

## 4. Behavioural (STAR) Questions: prepare a story for each

Use **STAR**: Situation → Task → Action (what *you* did) → Result (with a number if possible).

| Question | Suggested story from your resume |
|---|---|
| Tell me about a challenging technical problem. | Keycloak SSO with custom flows + multi-environment configs, or the chat auto-scroll/upload system |
| A time you improved a process or productivity. | Kiro template (60% effort reduction), Storybook adoption |
| A time you dealt with a legacy codebase. | Procurement restructuring into TS/MUI/Storybook; replacing Tether in the RFP project |
| A time you disagreed with a teammate or client. | [Your example: e.g. pushing for TypeScript/tests, or a UX decision] |
| A time you missed a deadline or made a mistake. | Be honest; focus on what you learned and changed |
| A time you had to learn something quickly. | Keycloak, QuickSight embedding, Kiro / AI agents |
| A time you took ownership beyond your role. | Owning the change management module; feature flag system |
| A time you handled a production bug. | [Your example: how you debugged, hotfix, root cause, prevention] |
| A time you received critical feedback. | [Your example] |
| A time you worked with designers (Figma). | Translating Figma into reusable MUI components and Storybook stories |
| How do you handle unclear requirements? | Ask questions, write assumptions, show a quick prototype, confirm before building |
| How do you prioritise multiple tasks? | Impact/urgency, communicate with the lead, break down tasks, flag risks early |
| How do you work in Agile? | Sprints, stand-ups, estimation (story points), JIRA, retros, demos |

### Example STAR: Keycloak SSO
- **S:** The procurement platform needed enterprise single sign-on across multiple environments (dev/staging/prod), each with different Keycloak realms/clients.
- **T:** I owned integrating SSO into the React app, including custom auth flows.
- **A:** Integrated `keycloak-js` [or the library you used], initialised it before rendering the app, stored tokens in memory, set up silent token refresh before expiry, attached tokens via an Axios request interceptor, handled 401s, did role-based route guarding, and used environment-specific build configs (`.env.staging`, `.env.production`) so one codebase built for every environment.
- **R:** Users log in once across apps; there are no hardcoded environment values; [any metric: fewer login issues, faster onboarding].

### Example STAR: Kiro template (process improvement)
- **S:** Converting complex workbooks (spreadsheets) into authenticated web apps was slow and repetitive.
- **T:** Build a reusable template to automate it.
- **A:** Wrote most of the Kiro sub-agents and config/steering files; defined conventions for auth, roles, and modules; owned the change management module.
- **R:** ~60% reduction in development time/effort, measured by [how: comparing estimates/hours for similar workbooks before vs after].

---

## 5. Working Style Questions
- How do you stay updated with frontend trends? → courses (React Complete Guide, Next.js), docs, AI Dev Day, side projects (Secret Santa).
- How do you use AI tools in your daily work? Any risks? → see [02-Skills](02-Skills-Questions.md#ai-assisted-development).
- How do you ensure quality before shipping? → TS, lint, tests, code review, Storybook visual check, staging QA.
- How do you estimate tasks?
- What do you do when you're stuck?
