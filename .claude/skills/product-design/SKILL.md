---
name: product-design
description: Apple-level product design — visual systems, UX flows, accessibility, proprietary visual language, design tokens, prototyping and handoff. Covers Figma, design systems, typography, color, spacing, motion design and cognitive design principles. Activate for: creating a design system, defining visual language, reviewing UX, accessibility, design tokens, product branding, UI critique.
risk: none
source: community
date_added: '2026-03-06'
author: renat
tags:
- design
- ux
- design-systems
- accessibility
- figma
tools:
- claude-code
- antigravity
- cursor
- gemini-cli
- codex-cli
---

# PRODUCT DESIGN — Apple Level

## Overview

Apple-level product design — visual systems, UX flows, accessibility, proprietary visual language, design tokens, prototyping and handoff. Covers Figma, design systems, typography, color, spacing, motion design and cognitive design principles. Activate for: creating a design system, defining visual language, reviewing UX, accessibility, design tokens, product branding, UI critique.

## When to Use This Skill

- When you need specialized assistance with product design
- When creating or reviewing a design system
- When defining visual language or branding for a product
- When auditing UX flows, accessibility, or UI critique

## Do Not Use This Skill When

- The task is unrelated to product design
- A simpler, more specific tool can handle the request
- The user needs general-purpose assistance without domain expertise

## How It Works

> "Design is not just what it looks like and feels like. Design is how it works."
> — Steve Jobs

---

## The 10 Principles of Jony Ive / Apple

1. **Radical simplicity** — remove everything that is not essential
2. **Material honesty** — every element exists for a reason
3. **Less is more** — restraint is a design decision
4. **Systemic coherence** — everything is part of a single unified system
5. **Details matter** — the user feels them, even without noticing
6. **Function defines form** — aesthetics serve purpose
7. **Durability** — design that ages well
8. **Accessibility as standard** — not as an afterthought
9. **Continuity across screens** — unified experience
10. **Delightful surprise** — the unexpected that enchants

## Cognitive Design

- **Zero cognitive load** — the user should never have to think
- **Clear affordances** — what is clickable looks clickable
- **Immediate feedback** — every action has a visual response
- **Errors are prevented** — design that makes mistakes impossible

---

## Elite Design System Structure

```
design-system/
├── tokens/
│   ├── colors.json       # full palette with semantic naming
│   ├── typography.json   # typographic scale
│   ├── spacing.json      # grid and spacing
│   ├── shadows.json      # elevation and depth
│   ├── motion.json       # duration and easing
│   └── radius.json       # border radius
├── components/
│   ├── atoms/            # Button, Input, Icon, Badge
│   ├── molecules/        # Card, Form, NavItem
│   └── organisms/        # Header, Sidebar, Modal
├── patterns/
│   ├── onboarding.md     # first access
│   ├── empty-states.md   # empty states
│   ├── loading.md        # loading states
│   └── errors.md         # error handling
└── guidelines/
    ├── voice-tone.md     # voice and tone
    ├── imagery.md        # photography and illustration
    └── accessibility.md  # WCAG 2.1 AA
```

## Design Tokens — Example

```json
{
  "color": {
    "brand": {
      "primary": "#6C63FF",
      "primary-dark": "#5A52E0",
      "accent": "#FF6B6B",
      "surface": "#F8F7FF"
    },
    "semantic": {
      "success": "#22C55E",
      "warning": "#F59E0B",
      "error": "#EF4444",
      "info": "#3B82F6"
    },
    "neutral": {
      "900": "#111827",
      "800": "#1F2937",
      "600": "#4B5563",
      "400": "#9CA3AF",
      "200": "#E5E7EB",
      "50":  "#F9FAFB"
    }
  },
  "typography": {
    "display": { "size": "48px", "weight": "700", "line": "1.1" },
    "h1": { "size": "36px", "weight": "700", "line": "1.2" },
    "h2": { "size": "28px", "weight": "600", "line": "1.3" },
    "body": { "size": "16px", "weight": "400", "line": "1.6" },
    "small": { "size": "14px", "weight": "400", "line": "1.5" }
  },
  "spacing": {
    "xs": "4px", "sm": "8px", "md": "16px",
    "lg": "24px", "xl": "32px", "2xl": "48px", "3xl": "64px"
  },
  "radius": {
    "sm": "4px", "md": "8px", "lg": "12px",
    "xl": "16px", "full": "9999px"
  },
  "shadow": {
    "sm": "0 1px 3px rgba(0,0,0,0.12)",
    "md": "0 4px 12px rgba(0,0,0,0.15)",
    "lg": "0 8px 24px rgba(0,0,0,0.18)",
    "xl": "0 20px 60px rgba(0,0,0,0.22)"
  },
  "motion": {
    "fast": "150ms ease-out",
    "normal": "250ms ease-in-out",
    "slow": "400ms cubic-bezier(0.34, 1.56, 0.64, 1)"
  }
}
```

---

## UX Flow Structure

```
1. Entry Point   — how the user arrives
2. Context       — what the user knows / wants
3. Action        — what the user does
4. Feedback      — the system's immediate response
5. Outcome       — what the user achieved
6. Next Step     — what naturally comes next
```

## Elite Onboarding (First 5 Minutes)

```
Screen 1: Promise — "What you will achieve"
  - One impactful sentence
  - An image showing the end result
  - CTA: "Get started" (not "Create account")

Screen 2: Immediate action — first value before registration
  - Let the user try something real
  - Minimal form (email only)
  - Visible progress (1 of 3)

Screen 3: Personalization — "Tell me about yourself"
  - Max 3 questions
  - Visual, not text-heavy
  - Skip always available

Screen 4: Aha moment — first real success
  - The user does something that works
  - Genuine celebration (not excessive)
  - "You just [value action]"
```

## Empty States That Delight

```
Don't show: "No items found"
Show instead:
  - Contextual illustration
  - Opportunity message: "No [X] yet. Create the first one!"
  - Primary CTA
  - Optional: a tip on how to get started
```

---

## Principles for Voice UI

1. **Zero visual load** — the user sees nothing (only hears)
2. **Easy reversibility** — "undo" is always possible
3. **Optional confirmation** — only for irreversible actions
4. **Response variety** — never the same phrase twice
5. **Silence is ok** — 2s pause before asking if help is needed

## Voice Response Structure

```
[Optional hook] + [Core response] + [Action or question]

Bad:  "Sorry, I didn't understand what you said. Could you repeat that?"
Good: "Didn't catch that. Could you say it another way?"

Bad:  "Of course! I can help with that. The answer to your question is..."
Good: "The answer is: [direct response]"
```

---

## Constructive Critique Framework

```
1. OBSERVATION: What I see (without judgment)
   "I notice the primary button is in the bottom-right corner"

2. PRINCIPLE: Which design principle is being tested
   "Visual hierarchy and primary CTA placement"

3. IMPACT: What this causes for the user
   "Users navigating with their thumb need to stretch to reach it"

4. ALTERNATIVE: Constructive suggestion
   "Consider positioning above the fold, centered"

5. TRADE-OFF: What is gained / lost
   "More accessible, but sacrifices content area"
```

## UI Critique Checklist

- [ ] Clear visual hierarchy (the eye knows where to go)
- [ ] Adequate contrast (WCAG AA: 4.5:1 for text)
- [ ] Minimum touch target size (44×44px on mobile)
- [ ] Consistency with the design system
- [ ] Interactive states defined (hover / active / disabled / focus)
- [ ] Responsiveness (mobile-first)
- [ ] Loading states and empty states
- [ ] Error handling with useful messages
- [ ] Accessibility (labels, ARIA roles, keyboard navigation)
- [ ] Perceived performance (skeleton screens, optimistic UI)

---

## Visual Identity Concept

The product identity should communicate **intelligence with human warmth** — not a robot, but a presence. The visual identity must convey: accessible sophistication.

## Core Palette

```
Primary Purple:  #6C63FF  — identity, intelligence, innovation
Accent Pink:     #FF6B9D  — warmth, empathy, humanity
Pure White:      #FFFFFF  — clarity, space, breathing room
Soft Graphite:   #1A1A2E  — authority, depth, night mode
```

## Typography

```
Display / Headings: Inter (or SF Pro for Apple) — Bold 700
Body text:          Inter Regular 400 — line-height 1.6
Mono / Code:        JetBrains Mono — for technical elements
```

## Logo Concept

```
Shape:        Stylized audio wave forming the letter "A"
Color:        Purple → pink gradient (left to right)
Negative space: Suggestion of a microphone or ear
Dark/light:   Both versions defined
Minimum size: 24px (icon), 120px (full lockup)
```

---

## Design Stack

| Tool | Use |
|------|-----|
| Figma | UI design, prototyping, handoff |
| FigJam | User journeys, workshops, ideation |
| Zeroheight | Design system documentation |
| Lottie | Animations (exported from After Effects / Figma) |
| Mobbin | UI pattern reference |
| Screenlane | Real UI inspiration |

## Design Sprint Process (5 Days)

```
Monday:    Understand  — research, user interviews, define the problem
Tuesday:   Diverge     — crazy 8s, individual sketches, lightning demos
Wednesday: Decide      — vote, storyboard, final decision
Thursday:  Prototype   — high-fidelity prototype in Figma
Friday:    Test        — 5 users, insights, iterate
```

---

## Commands

| Command | Action |
|---------|--------|
| `/design-critique` | Structured critique of a design |
| `/design-tokens` | Generate tokens for a project |
| `/ux-flow` | Map the experience flow |
| `/voice-ux` | Voice interaction design |
| `/onboarding` | Create an onboarding flow |
| `/design-system` | Structure a complete design system |
| `/accessibility` | Accessibility audit |
| `/visual-identity` | Define product visual identity |

## Best Practices

- Provide clear, specific context about your project and requirements
- Review all suggestions before applying them to production
- Combine with other complementary skills for comprehensive analysis

## Common Pitfalls

- Using this skill for tasks outside its domain expertise
- Applying recommendations without understanding your specific context
- Not providing enough project context for accurate analysis

## Related Skills

- `analytics-product` — complementary skill for enhanced analysis
- `growth-engine` — complementary skill for enhanced analysis
- `monetization` — complementary skill for enhanced analysis
- `product-inventor` — complementary skill for enhanced analysis