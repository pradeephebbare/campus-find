# Campus Find
## Setup
1. Create a Supabase project. Run `supabase/schema.sql` once in the SQL Editor.
2. Set your campus domain: `update settings set email_domain='yourcollege.edu';`
3. In Authentication, keep email confirmation on and set the Site URL to your app URL (`http://localhost:3000` locally).
4. Copy `.env.example` to `.env.local` and add the project URL and anon key. No service-role key is needed.

## First admin
Sign up in the app and confirm your email, then run in the SQL Editor:
`update profiles set role='admin' where id=(select id from auth.users where email='you@yourcollege.edu');`
Then open `/admin`.

## Run
    npm install
    npm run dev
    npm run typecheck && npm run build
    node --env-file=.env.local --test tests/access.test.mjs
