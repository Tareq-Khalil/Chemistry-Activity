# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Existing project: static HTML/CSS/JavaScript. Requested target: React, TypeScript, Vite, Tailwind CSS v4, React Router, MediaPipe Tasks Vision, Three.js, and React Three Fiber.

## Users

- Primary: high-school and university science students exploring chemistry interactively.
- Secondary: exhibition visitors and educators demonstrating molecular science.

## Product Purpose

Atoms in Your Hand makes molecular science tangible through hand-tracking, mouse, and touch interaction. It preserves four practical chemistry experiments: water, carbon dioxide, methane, and a simplified 101 binary-encoding activity.

## Positioning

The product combines a local, camera-based hand interaction engine with an accessible molecular laboratory. It is not a generic chemistry quiz or passive 3D showcase.

## Operating Context

The experience is used on desktops, laptops, tablets, and phones, with camera interaction preferred but never required. It may be opened directly or served over HTTPS, presented in Arabic, English, or Japanese, and used at a science exhibition.

## Capabilities and Constraints

- Preserve the existing H₂O, CO₂, CH₄, and binary encoding mechanics.
- Keep camera frames and hand landmarks local to the browser.
- Support camera, mouse, and touch fallbacks.
- Guest use must remain possible without Supabase authentication.
- Supabase credentials are optional external configuration.
- Scientific values must be accurate and qualitative explanations must distinguish models from physical demonstrations.

## Brand Commitments

- Name: Atoms in Your Hand / امسك الذرة بإيدك.
- Identity: modern scientific laboratory, premium educational technology, and subtle futuristic Japanese design.
- Avoid generic anime styling, excessive glow, purple-pink palettes, and invented institutional endorsements.

## Evidence on Hand

- Existing [index.html](/e:/Chemistry%20Activity/index.html) implementation.
- Existing [README.md](/e:/Chemistry%20Activity/README.md).
- Verified mechanisms: MediaPipe Hand Landmarker, IndexedDB model cache, Web Worker detection, Canvas rendering, four-level progression, binary 101 rings.

## Product Principles

- Preserve proven interaction before expanding.
- Make science understandable without overstating the simulation.
- Keep core experiments available to guests.
- Treat camera privacy as a browser-local responsibility.
- Prefer reusable, testable modules over large render components.

## Accessibility & Inclusion

- Arabic RTL and Japanese typography are required.
- Keyboard-operable controls and visible focus states are required.
- Reduced-motion preferences must be respected.
