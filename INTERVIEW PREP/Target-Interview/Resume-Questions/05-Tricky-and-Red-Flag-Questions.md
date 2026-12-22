# 05 · Tricky, Cross-Examination & Red-Flag Questions

Interviewers probe claims that look **strong, vague, or inconsistent**. Prepare calm, honest answers.

---

## 1. Claims They May Challenge

| Resume claim | Probing question | How to handle it |
|---|---|---|
| **"Senior" with ~3 years' experience, graduated 2023** | "You became senior quickly. What makes you senior?" | Concrete ownership examples: Keycloak SSO, feature flags, codebase restructure, mentoring/reviews. Titles vary by company; focus on responsibilities. |
| **"3+ years"** (Aug 2023 → now) | "Is that all professional experience?" | Yes: since Aug 2023 at QBurst. Be precise. |
| **"Reduced development time and effort by 60%"** | "How did you measure 60%? Baseline?" | Have the method: hours/days for a comparable workbook before vs after the template, or estimate vs actual. If approximate, say "roughly, based on…". |
| **"Over 80% coverage"** | "Line or branch? Was it meaningful coverage?" | Name the metric, how it's enforced (CI threshold), and say you prioritise behaviour tests over the percentage. |
| **"Wrote most of the Kiro sub-agents"** / **"Built most of the frontend"** | "What exactly did others do?" | Be specific about your part vs the team's. "Most" will be probed. |
| **"Scalable"** (used 4 times) | "Scalable how? How many users/modules?" | Have real numbers: users, modules, components, team size, or explain architectural scalability. |
| **"Technical leadership"** | "Who did you lead? What decisions did you make?" | Code reviews, setting standards (TS/Storybook), guiding juniors, owning module design. |
| **"Accessibility best practices"** | "Which WCAG level? How did you test it?" | WCAG 2.1 AA, keyboard testing, axe/Lighthouse, ARIA patterns for modal/tabs. |
| **"Performance Optimization"** | "Give me one example with a before/after number." | Prepare one real example (lazy loading, memoisation, bundle reduction). |
| **"Real-time analytics"** (QuickSight) | "Is QuickSight really real-time?" | Be precise: QuickSight SPICE refreshes on a schedule, while direct query is near-real-time. Say which one you had. |

---

## 2. Skills With No Visible Project Evidence

These are listed in Skills but don't appear in any project bullet. **Expect "Where did you use X?"**

| Skill | Prepare an answer |
|---|---|
| **React Native (CLI & Expo)** | Where? Side project / internal POC / course? What did you build? If it's light experience, say so honestly. |
| **Zustand** | Which project? Why over Redux? |
| **TanStack** (Query/Table/Virtual?) | Which library, which project? |
| **Tailwind CSS** | Secret Santa ✅ |
| **Next.js** | Secret Santa ✅ (be ready for SSR/RSC depth: [11](../11-SSR-Rendering-Strategies.md)) |
| **Bootstrap / React Bootstrap** | Which project? |
| **Webpack** | Did you configure it, or just use CRA? What config did you touch? |
| **CI/CD** | What did you configure yourself vs consume? |

> **Tip:** if you have only used something lightly, say "I've used it in [X] at a basic level; my deeper experience is with [Y]". Honesty builds trust. Getting caught bluffing ends interviews.

---

## 3. Consistency Checks

- The **Secret Santa** project is dated Nov–Dec 2026, so it's very recent. Expect: "Is it live? Can I see it? How much did AI write?"
- **Internal Team Social Platform** has **no tech stack listed**. Expect "What stack?" Have it ready.
- **Multimodal LLM** lists "ReactJS • CSS • HTML5 • Git • JSON", with no state library or TypeScript. Expect: "How did you manage state? Why no TypeScript?"
- **RFP project** uses jQuery in 2023–24. Expect: "Why jQuery? Did you migrate it?"
- Projects overlap with employment (all within QBurst except the personal one). Be clear which ones were **client projects** vs **internal**.
- Summary says "Redux and AWS" as core strengths: be ready to go deep on both.

---

## 4. Common Tricky / Pressure Questions

**"What's your biggest weakness?"**
Real but non-fatal + what you're doing about it. E.g. "I used to go deep into polishing components before validating requirements. Now I share early drafts/Storybook previews to get feedback sooner." Or "System design at large scale: I'm studying it actively and practising designs."

**"What's a technical decision you regret?"**
E.g. putting server data in Redux instead of a caching library → manual loading/caching logic → today you'd use RTK Query/TanStack Query.

**"Explain something complex you built to a non-technical person."**
Practise explaining SSO: "Like a hotel key card: you check in once at reception (Keycloak), and the card opens every door you're allowed into (all the apps), until it expires."

**"If you had to rebuild [project] today, what would you change?"**
TanStack Query for server state, TypeScript from day one, Storybook from day one, a stricter folder structure, E2E tests (Playwright), runtime config instead of build-time env.

**"Why should we hire you?"**
3 points: (1) end-to-end ownership of enterprise React/TS apps, (2) auth/SSO, architecture and reusable component experience, (3) fast learner who uses AI tools productively (Kiro, 60%). Tie them to the job description.

**"Have you worked directly with clients?"**
Requirements calls, demos, handling change requests, time zones.

**"How do you handle a production issue at 6pm before a release?"**
Assess impact → communicate early → reproduce → fix or roll back/feature-flag off (mention your flag system!) → root cause → add a test.

**"Do you rely too much on AI tools?"**
"I use them to speed up boilerplate, tests and exploration, but I review everything, and I understand every line I commit. I can still write and debug without them (happy to demonstrate)."

**"How much do you know about our product/company?"** → research before the interview.

---

## 5. HR / Logistics Questions (with answers)

**Current / expected CTC?**
> "My current CTC is [X]. Based on my experience, my senior role, and the market for this position, I'm looking for something in the range of [Y–Z]. I'm open to discussing the overall package, including growth opportunities."
(Research the market rate first. Give a range, with your target at the lower end of it.)

**Notice period?**
> "My notice period is [N] days. [If true:] It's negotiable, and I can try to shorten it or get it bought out if needed."

**Why are you looking for a change?** → see [06-Answers](06-Answers-Intro-Behavioral.md#c-career--promotion) (positive, growth-focused, no complaints).

**Open to relocation / hybrid / onsite?**
> "[Honest preference.] I'm open to [hybrid/onsite in X]. What does the team's current setup look like?"

**Other offers?**
> "I'm in conversations with a few companies [/ I have an offer at stage X], but this role is my priority because [specific reason]." (Don't bluff about offers you don't have.)

**When can you join?** → "After serving my notice period of [N] days, so around [date]."

## 5b. Answers: "Where did you use X?" (skills without project evidence)

| Skill | Answer template |
|---|---|
| **React Native** | "I've built [app] with Expo [personal/POC/course]: navigation, API integration, forms. My production depth is web React, but RN uses the same React model, and I can ramp up quickly." |
| **Zustand** | "In [Secret Santa / module X] for [UI/global state], because it needs no Provider and very little boilerplate compared with Redux." |
| **TanStack** | "TanStack [Query] in [project] for server state: caching, infinite queries, invalidation after mutations. [Table/Virtual if used.]" |
| **Bootstrap** | "In [RFP/older project] for layout and the grid, with React Bootstrap components." |
| **Webpack** | "[CRA/custom config in RFP project.] I've configured aliases, env variables via DefinePlugin, the dev-server proxy and loaders. Newer projects use Vite." |
| **CI/CD** | "I worked with [GitHub Actions/GitLab/Jenkins] pipelines: added lint, type-check and test-coverage steps and environment-specific builds. DevOps owned the infrastructure." |

---

## 6. Questions YOU Should Ask Them

1. What does the frontend architecture look like? (monorepo? micro-frontends? Next.js?)
2. How is state/server data managed in the codebase?
3. What does the testing and code review process look like?
4. How big is the frontend team, and how is work divided?
5. What would success look like in the first 90 days?
6. What are the biggest technical challenges the team faces right now?
7. How do you approach accessibility and performance?
8. What are the growth paths for frontend engineers?

---

## 7. Final Self-Check: Can You Answer These Without Hesitation?

- [ ] Tell me about yourself (≤ 90 sec)
- [ ] Draw the Keycloak SSO flow and explain token refresh + logout
- [ ] Code the Axios interceptor with 401 refresh
- [ ] Code the feature flag hook + component
- [ ] Code the infinite-scroll searchable dropdown
- [ ] Code chat auto-scroll (smart version)
- [ ] Explain the QuickSight embed security model
- [ ] Explain the 60% and 80% numbers
- [ ] Explain Kiro, sub-agents and the change management module
- [ ] Secret Santa: draw algorithm + role-based consoles + Next.js rendering choices
- [ ] Where you used React Native, Zustand, TanStack
- [ ] One performance story with numbers
- [ ] One conflict story, one failure story, one leadership story (STAR)
- [ ] Why leaving, why this company, expected CTC
