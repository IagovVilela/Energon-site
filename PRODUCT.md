# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: business owners and managers in Brazil (and English-speaking visitors via the language switch) evaluating custom software and websites. They arrive to understand whether Energon can organize sales, operations, and digital presence, and to request a quote.

Secondary: the site owner, who manages projects, services, and site settings in `/admin`.

## Product Purpose

Energon Tecnologia presents custom web systems and sites and converts interest into a quote request. Success on the public site is a visitor who understands the offer, sees real delivered work, and starts contact.

## Positioning

Custom systems and sites built around a specific business problem — sales, stock, service, and professional image — rather than a generic template. The public copy frames the work as a direct partnership with the builder.

## Operating Context

Visitors browse a single public homepage with anchored sections (about, services, portfolio, process, contact), switch Portuguese and English, and submit a contact form. Projects shown on the homepage come from the database. The owner edits that content in the admin area.

## Capabilities and Constraints

- Public homepage with Portuguese and English copy in `app/contexts/LanguageContext.tsx`.
- Contact form sends through the existing contact action.
- Portfolio projects, images, and site config are loaded from Prisma.
- Admin login and dashboard manage projects, services, and settings. This redesign does not change admin behavior.
- Do not invent clients, metrics, specialties, case studies, or prices.
- Published figures already on the site (100% satisfaction, +50 projects, 24h response) stay as published copy; they are not independently verified here.
- Placeholder social URLs in `app/config/site.ts` (`seuusuario`) must not be treated as real profiles.

## Brand Commitments

- Name: Energon / Energon Tecnologia.
- Offer language already on the site: custom systems and sites for sales, visibility, and credibility.
- Binding references volunteered by the user: replace the current Apple-like public look. After rejecting the dealt visual directions, the user asked to follow the Healthus.ai pattern. Healthus sets the public craft, pacing, and agency pattern. Energon keeps its own name, copy, projects, and published figures. Do not copy Healthus claims, client logos, healthcare language, or invented statistics.
- Voice on the public site mixes first person (“trabalhar comigo”) and the Energon name.

## Evidence on Hand

- Homepage copy: `app/contexts/LanguageContext.tsx`
- Site contact defaults: `app/config/site.ts`
- Portfolio records and images from the database
- Testimonials published in the language file
- No press, audited metrics, or licensed client logo set on hand

## Product Principles

- Keep the quote request as the primary public action.
- Show real delivered work instead of invented proof.
- Preserve bilingual public copy and working contact, navigation, and portfolio behavior.
- Leave admin, auth, and CMS facts untouched.

## Accessibility & Inclusion

No formal standard was established. Public pages should remain keyboard-usable, readable in Portuguese and English, and usable on a phone.
