# 📄 Resume-Based Interview Questions

Every line on the resume is fair game. The interviewer will pick lines and ask **"What did you do? How? Why? What was hard? What would you change?"**

## Files

| # | File | Covers |
|---|------|--------|
| 01 | [Intro, Summary & Behavioural](01-Intro-Summary-Behavioral.md) | Tell me about yourself, career story, promotion, leadership, STAR stories |
| 02 | [Skills Section](02-Skills-Questions.md) | Every skill listed: JS/TS, React, RN, Redux, Zustand, TanStack, Next.js, MUI, Tailwind, Storybook, Jest/RTL, Axios, Keycloak, AWS, Vite/Webpack, CI/CD, a11y, perf, AI tools |
| 03 | [Work Experience Bullets](03-Work-Experience-Questions.md) | Each QBurst bullet: Redux + REST, chat UI, reusable components, Axios interceptors, QuickSight, 80% coverage |
| 04 | [Project Deep Dives](04-Project-Deep-Dives.md) | All 6 projects: Kiro Workbook Builder, Secret Santa, Procurement (Keycloak, feature flags, PDF, infinite dropdown), Multimodal LLM chat, Social Platform, RFP/QuickSight |
| 05 | [Tricky, Cross-Examination & Red-Flag Questions](05-Tricky-and-Red-Flag-Questions.md) | Claims they may challenge ("Senior" at 3 years, 60%, 80%), gaps, "why leave", salary, questions to ask them (**answers included**) |
| 10 | [Project Bullet Q&A](10-Project-Bullet-QA.md) | **Single doc:** every question for every project bullet, with collapsible answers (self-test, then reveal) |

### ✅ Answers

| # | File | Answers for |
|---|------|-------------|
| 06 | [Answers: Intro & Behavioural](06-Answers-Intro-Behavioral.md) | File 01: follow-ups, summary lines, promotion, ready STAR stories |
| 07 | [Answers: Skills](07-Answers-Skills.md) | File 02: every skill question not already answered inline |
| 08 | [Answers: Work Experience](08-Answers-Work-Experience.md) | File 03: every numbered question under each bullet |
| 09 | [Answers: Projects](09-Answers-Projects.md) | File 04: all 6 projects, Keycloak, feature flags, dropdown, PDF, chat, certs |

## How to Prepare

1. **For every bullet, prepare a 60-second story:** Context → What *I* did → How (tech) → Result (number) → Learning.
2. **Know the "why" behind every tech choice** (why Redux and not Context, why Keycloak, why MUI).
3. **Be ready to whiteboard/code** anything you claim: an Axios interceptor, infinite-scroll dropdown, feature flag hook, protected route, chat auto-scroll.
4. **Say "I", not "we"**, when describing your contribution. Be honest about what the team did.
5. **Numbers you must be able to defend:** 3+ years, 80% coverage, 60% time reduction.

> ✍️ The answer outlines here are **templates**. Replace the `[brackets]` with your real details. Never invent facts in the interview, because follow-up questions will expose them.

## Highest-Probability Questions (prepare these first)

1. Tell me about yourself.
2. Walk me through your most challenging project. → (Procurement / Keycloak SSO is the strongest pick)
3. How did you implement Keycloak SSO? How do token refresh and logout work?
4. How did you build the feature-flagging system?
5. How did you build the infinite-scroll searchable dropdown?
6. Explain your Axios interceptor / API service layer.
7. How did you build the chat UI with auto-scroll and multimodal uploads?
8. How did you embed AWS QuickSight dashboards securely?
9. Why Redux? Have you used Zustand/TanStack Query, and how do they compare?
10. How do you maintain 80% test coverage? What do you test?
11. What is Kiro? How did you reduce effort by 60%? How did you measure that?
12. What did you do to get promoted to Senior?
