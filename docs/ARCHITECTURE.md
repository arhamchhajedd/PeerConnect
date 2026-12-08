# System Architecture — PeerConnect

This document describes the end-to-end technical architecture of **PeerConnect**, including request routing, authentication boundaries, database schema design, realtime messaging, storage isolation, and UI layering.

---

## 1. High-Level System Overview

PeerConnect is a full-stack **Next.js 16 (App Router)** web application backed by **Supabase** (Auth, PostgreSQL with Row Level Security + RPCs, Realtime, and Storage).

```mermaid
flowchart TB
  subgraph Client["Browser (React 19 + Tailwind CSS 4)"]
    UI["Pages & Interactive Client Islands\n(Discovery, Swaps, Messages, Profile, Onboarding)"]
    RTClient["Supabase Realtime Client\n(Postgres Changes Subscription)"]
  end

  subgraph NextServer["Next.js 16 Server (App Router + Turbopack)"]
    Proxy["proxy.ts\n(JWT Claims Refresh & Route Guards)"]
    RSC["Server Components\n(Initial Auth + Data Fetch)"]
    SA["Server Actions\n(Validated Mutations)"]
    API["API Route Handlers\n(/api/health/supabase, /api/peers,\n/api/swaps/[id]/messages)"]
  end

  subgraph Supabase["Supabase Platform"]
    Auth["Supabase Auth (PKCE + Cookies)"]
    DB["PostgreSQL\n(RLS Policies + SECURITY DEFINER RPCs)"]
    RT["Supabase Realtime Server"]
    Storage["Supabase Storage\n(public: avatars | private: student-id-cards)"]
  end

  UI --> Proxy
  Proxy --> RSC
  Proxy --> SA
  Proxy --> API
  RSC --> Auth
  RSC --> DB
  SA --> Auth
  SA --> DB
  SA --> Storage
  API --> Auth
  API --> DB
  RTClient <--> RT
  RT --> DB
```

---

## 2. Layered Codebase Structure

| Layer                   | Directory / Files                                                     | Responsibility                                                                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Request Proxy**       | `proxy.ts`, `lib/supabase/proxy.ts`                                   | Refreshes Supabase SSR session cookies, verifies JWT claims via `getClaims()`, protects authenticated routes, redirects signed-in users away from `/login` and `/signup`.         |
| **App Router Pages**    | `app/**/page.tsx`                                                     | Server Components by default; load authenticated user profile, skills, swaps, messages, and reviews server-side before hydrating interactive client islands.                      |
| **Server Actions**      | `app/{auth,onboarding,dashboard,profile,swaps}/actions.ts`            | Server-validated mutations (auth, 3-step onboarding, ID card & avatar uploads, safety preference updates, swap requests/responses/completion, messaging) + `revalidatePath`.      |
| **API Route Handlers**  | `app/api/**/route.ts`, `app/auth/callback/route.ts`                   | JSON endpoints for paginated peer discovery (`/api/peers`), swap message history (`/api/swaps/[id]/messages`), Supabase health check (`/api/health/supabase`), and PKCE callback. |
| **UI Components**       | `components/{dashboard,layout,messages,onboarding,profile,swaps,ui}/` | Reusable sticker UI primitives (`Button`, `StickerSelect`, `MultiSelect`, `Navbar`, `DashboardHeader`) and feature workspaces.                                                    |
| **Domain & Validation** | `lib/{env.ts,format/,profile/,skills/,supabase/,validation/}`         | Strictly typed env config, SSR/browser Supabase clients, input validators, skill category inference, peer deduplication, hydration-safe date formatting.                          |
| **Database & Types**    | `supabase/migrations/0001..0014`, `types/database.ts`                 | Authoritative PostgreSQL schema, indexes, RLS policies, triggers, RPC functions, and synchronized TypeScript definitions.                                                         |

---

## 3. Application Route Map

| Route                                | Rendering          | Auth Required               | Purpose                                                                           |
| ------------------------------------ | ------------------ | --------------------------- | --------------------------------------------------------------------------------- |
| `/`                                  | Dynamic Server     | No                          | Public landing page, value proposition, FAQ, Schema.org JSON-LD                   |
| `/login`                             | Dynamic Server     | No (redirects if signed in) | Email + password sign-in                                                          |
| `/signup`                            | Dynamic Server     | No (redirects if signed in) | Email + password registration (+ optional campus domain check)                    |
| `/auth/callback`                     | Route Handler      | No                          | PKCE `exchangeCodeForSession` + safe redirect                                     |
| `/onboarding`                        | Dynamic Server     | Yes                         | 3-step profile setup (Personal → College + ID Card → Skills Studio)               |
| `/dashboard`                         | Dynamic Server     | Yes                         | Dual-mode Learning ⇄ Teaching peer discovery with infinite scroll                 |
| `/swaps`                             | Dynamic Server     | Yes                         | Incoming & outgoing swap requests, accept/decline/cancel/complete + 5-star review |
| `/swaps/[id]`                        | Dynamic Server     | Yes                         | Redirects cleanly into `/messages?swap=<id>`                                      |
| `/messages`                          | Dynamic Server     | Yes                         | Split-pane realtime chat workspace for accepted/completed swaps                   |
| `/profile`                           | Dynamic Server     | Yes                         | Personal profile editor, avatar cropper, banner shuffle, received reviews         |
| `/students/[id]`                     | Dynamic Server     | Yes                         | Public campus profile for any peer (zero PII, ratings, reviews, request swap)     |
| `/opengraph-image`, `/twitter-image` | Static (`next/og`) | No                          | Dynamic `1200x630` PNG social preview card                                        |
| `/robots.txt`, `/sitemap.xml`        | Static             | No                          | Search engine crawl rules and XML sitemap                                         |
| `/api/health/supabase`               | Route Handler      | No                          | Live Supabase Auth health probe                                                   |
| `/api/peers`                         | Route Handler      | Yes (`401`)                 | Paginated peer discovery JSON API                                                 |
| `/api/swaps/[id]/messages`           | Route Handler      | Yes (`401`)                 | Message history for an accepted/completed swap (`GET` only; `POST` returns `405`) |

---

## 4. Database Entity-Relationship Diagram

```mermaid
erDiagram
  profiles ||--o{ user_skills : "teaches / learns"
  profiles ||--o{ swap_requests : "requester_id"
  profiles ||--o{ swap_requests : "recipient_id"
  swap_requests ||--o{ swap_messages : "contains (accepted/completed only)"
  swap_requests ||--o{ swap_reviews : "reviewed by participants"

  profiles {
    uuid id PK
    text display_name
    text first_name
    text last_name
    text gender
    text preferred_peer_gender
    date date_of_birth
    text phone
    text street_address
    text city
    text state
    text pincode
    text campus_name
    text department
    int academic_year
    text bio
    text avatar_url
    text banner_theme
    text student_id_card_path
    boolean onboarding_completed
  }

  user_skills {
    uuid id PK
    uuid user_id FK
    text skill_name
    text skill_type
    text category
    text proficiency_level
  }

  swap_requests {
    uuid id PK
    uuid requester_id FK
    uuid recipient_id FK
    text offered_skill
    text requested_skill
    text cover_letter
    text status
    timestamptz created_at
    timestamptz responded_at
    timestamptz completed_at
  }

  swap_messages {
    uuid id PK
    uuid swap_id FK
    uuid sender_id FK
    text content
    timestamptz created_at
  }

  swap_reviews {
    uuid id PK
    uuid swap_id FK
    uuid reviewer_id FK
    uuid reviewee_id FK
    smallint rating
    text comment
    timestamptz created_at
  }
```

---

## 5. Real-Time Messaging Flow

```mermaid
sequenceDiagram
  actor A as Student A (Browser)
  participant SA as sendSwapMessageAction (Next.js Server)
  participant DB as Supabase Postgres (swap_messages + RLS)
  participant RT as Supabase Realtime
  actor B as Student B (Browser)

  A->>SA: Submit message (swapId, content)
  SA->>DB: Verify auth.getUser() + INSERT into swap_messages
  Note over DB: RLS verifies caller is participant AND<br/>swap_requests.status IN ('accepted', 'completed')
  DB-->>SA: Inserted message row
  SA-->>A: Return sanitized message
  DB->>RT: Postgres WAL event (INSERT on swap_messages)
  RT-->>B: Push realtime payload (filtered by swap_id)
  B->>B: Deduplicate by message id & append to conversation
```

---

## 6. Key Architectural Decisions

1. **RPC-Only Writes for Swap Lifecycle (`0014`):** Revoking direct `INSERT`/`UPDATE`/`DELETE` on `swap_requests` and `swap_reviews` guarantees business invariants (5/day cap, no self-swaps, valid state transitions, 1 review per participant per completed swap) cannot be bypassed via direct PostgREST calls.
2. **Next.js 16 `proxy.ts` over `middleware.ts`:** Aligns with Next.js 16's request proxy convention while keeping JWT verification cryptographic (`getClaims()`).
3. **Zero External Test Framework Bloat:** Using Node's native `node --test` runner with TypeScript execution keeps `node_modules` lean and CI fast (~30s total).
4. **Defense-in-Depth Peer Deduplication:** Deduplication and self-exclusion are enforced both in Postgres (`list_campus_peers` RPC) and defensively in `lib/skills/normalize-peers.ts`.
