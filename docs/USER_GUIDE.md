# Student User Guide — PeerConnect

Welcome to **PeerConnect**! This step-by-step guide walks you through signing up, setting up your campus profile, discovering complementary peers, sending skill swap requests, chatting in real time, and building your campus reputation with 5-star reviews.

---

## 1. Creating Your Account

1. Visit the **PeerConnect** landing page (`/`) and click **Start swapping free** (or go directly to `/signup`).
2. Enter your **email address** and choose a **strong password** (minimum 8 characters), then confirm your password.
   - _Note:_ If your university has enabled `ALLOWED_CAMPUS_DOMAINS`, you must register with your official college email address.
3. Click **Create account**. If email confirmation is enabled on your campus deployment, open the verification link sent to your inbox—it redirects automatically via `/auth/callback`.

---

## 2. Completing the 3-Step Onboarding (`/onboarding`)

Before accessing the peer discovery dashboard, new students complete a quick 3-step onboarding flow:

### Step 1 — Personal Details

- Enter your **First Name**, **Last Name**, **Display Name**, **Gender**, **Date of Birth** (must be 13+ years old), and **Phone Number**.
- Fill in your **Structured Address** (Street Address, City, State via the dropdown menu, and Pincode).
- _Privacy guarantee:_ Your phone number, DOB, email, and address are strictly private and are **never shown** to other students.

### Step 2 — College & Campus Verification

- Enter your **College / Campus Name**, **Department**, **Academic Year** (`1`–`8`), and a short **Bio** describing your learning goals.
- Upload a **College ID Card photo** (JPG, PNG, or WebP, up to `5 MB`).
  - Your ID card is stored in a **private** bucket (`student-id-cards`) accessible only to you.

### Step 3 — Skills Studio

- Add at least **one skill you can teach** (e.g., `Python`, `Public Speaking`, `UI Design`) and at least **one skill you want to learn** (e.g., `English Speaking`, `Calculus`, `SQL`).
- PeerConnect automatically classifies each skill into one of 8 campus categories (`Coding & Tech`, `Languages`, `Math & Science`, `Design & Creative`, `Business & Finance`, `Music & Arts`, `Communication & Career`, `Other`).
- Click **Finish setup** to enter your dashboard!

---

## 3. Discovering Peers on the Dashboard (`/dashboard`)

Your dashboard is built around a **Dual-Mode Switcher**:

- **Learning Mode (default):** Shows campus peers who **teach** skills you want to learn—sorted with your strongest skill matches first.
- **Teaching Mode:** Shows campus peers who **want to learn** skills you can teach.

### Filters & Controls

| Control               | What It Does                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| **Search bar**        | Filters peers by name, department, campus, or skill name                                                |
| **Category pills**    | Narrows discovery to a specific skill category (`All`, `Coding & Tech`, `Languages`, etc.)              |
| **Scope toggle**      | Switch between **My campus** (strictly your college) and **All campuses**                               |
| **Safety Preference** | Filter who appears in your feed: **Everyone**, **Female only**, or **Male only** (enforced server-side) |
| **Infinite scroll**   | Automatically loads more students as you scroll down                                                    |

---

## 4. Viewing Public Campus Profiles (`/students/[id]`)

Click any student's name or avatar on the dashboard, swaps page, or messages header to open their public campus profile:

- See their **campus, department, academic year, bio, skills they teach, and skills they want to learn**.
- Check their **average star rating**, **total completed reviews**, and read written reviews from past swap partners.
- Click **Request Swap** directly from their profile card.

---

## 5. Sending & Managing Swap Requests (`/swaps`)

### Sending a Request

1. Click **Request Swap** on any peer card or public profile.
2. Pick the **skill(s) you will teach** and **skill(s) you want to learn** using the strict multi-select dropdowns (populated directly from your and the peer's verified skills).
3. _(Optional)_ Add a **Cover Letter** (up to 600 characters) explaining your goals, schedule, or study preference.
4. Submit your request.
   - **Daily Cap:** To keep requests thoughtful and spam-free, every student can send up to **5 swap requests per rolling 24 hours**.

### Managing Incoming & Outgoing Requests

Open **Swaps** from the top navigation bar (a badge displays pending incoming requests):

- **Incoming requests:** Read the peer's cover letter and click **Accept** or **Decline**.
- **Outgoing requests:** Track status (`Pending`, `Accepted`, `Declined`, `Completed`) or **Cancel** a pending request.
- Once **Accepted**, two new actions unlock: **Message** and **Mark Complete**.

---

## 6. Real-Time Messaging (`/messages`)

- Messaging is **strictly locked to accepted (or completed) swaps**—no stranger can DM you without your consent.
- Open **Messages** from the top header to view your split-pane conversation workspace:
  - **Left pane:** Searchable list of all accepted/completed swap conversations.
  - **Right pane:** Live real-time chat powered by Supabase Realtime—messages appear instantly without refreshing.
- On mobile devices, tap a conversation to open the thread and use the back arrow to return to the list.

---

## 7. Completing a Swap & Leaving a 5-Star Review

1. When your skill exchange is finished, click **Mark Complete** from either `/swaps` or `/messages`.
2. In the completion modal, select a **1 to 5 star rating** and optionally write a short review (up to 500 characters) about your learning experience.
3. Submit! The swap transitions to `Completed`, and your rating immediately updates the peer's average score and review list on `/students/[id]` and `/profile`.

---

## 8. Customizing Your Profile (`/profile`)

Open the **Profile** menu from your avatar in the top-right header:

- **Avatar Cropper:** Click your profile picture to upload, drag, zoom, and save a crisp `512×512` avatar (or remove it to return to initials).
- **Banner Theme:** Click **Shuffle** or choose from the curated light pastel gradient banner themes.
- **Edit Details & Skills:** Update your bio, college details, or add/remove skills at any time.
- **Reviews Tab:** View all 5-star reviews you've received from campus peers.
