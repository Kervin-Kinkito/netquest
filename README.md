# Netquest

A dark, mobile-first CCNA learning prototype built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

## Run locally

Install Node.js, then run `npm install` and `npm run dev`. Run `npm run build` and `npm run lint` to check the project.

Progress is stored in this browser by default. To enable account synchronization:

1. Create a Supabase project with the Data API enabled and run `supabase/schema.sql` in its SQL editor. The schema grants API access explicitly, so automatic access for new tables is not required.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project's URL and public anon key. Never put a service-role key in the frontend.
3. Configure email authentication in Supabase. Add `http://localhost:5173/account` and your deployed `/account` URL to the authentication redirect allowlist.
4. Restart the Vite server. A new account starts with the browser's current progress; an existing account loads its saved progress. Updates are last-write-wins, so simultaneous devices can overwrite each other.

## Cloudflare Pages

Connect the repository to Cloudflare Pages. Use `npm run build` as the build command and `dist` as the output directory. Set the same two public Vite environment variables in Pages, then redeploy. `public/_redirects` supplies the SPA route fallback.

## Current scope

This is an initial prototype, not a complete CCNA curriculum or an exam-readiness assessment. It includes 22 original introductory lessons and short quizzes, sequential unlocking, local XP/level/streak tracking, a randomized IPv4 subnetting drill, four flashcards with favorite/difficult flags, basic progress analytics, and optional Supabase authentication and sync. Completing a lesson unlocks the next, even if some answers are incorrect. New lessons are appended so existing completion records remain valid.

The lessons are independently written introductions, not transcripts or a reproduction of Jeremy's IT Lab. The newer lessons link to relevant public RFCs, and all lessons link to further study resources including Cisco's CCNA guidance. These introductions are not a complete mapping to an exam blueprint; check Cisco's current exam topics for your exam date.

Timed 60-question exams, the other question formats, achievement awards, streak rewards, spaced repetition scheduling, weekly analytics, and validated mastery/readiness scores are not implemented. The Supabase schema provides structures for future content and progress; lessons and flashcards are bundled locally and progress is synced as a single document. Client-side progress and awards are not tamper-proof and must not be used as authoritative certification results.
