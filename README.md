# Piyal portfolio

Next.js site with its own admin at `/admin`. Content lives in Supabase (free tier), the site runs on Vercel (free Hobby plan), and the domain can be a free `yourname.is-a.dev`.

```
app/(site)/            public site: home and /work/[slug] case studies
app/admin/             login, projects, site text, experience
app/admin/actions.ts   every write the admin makes (server actions)
components/MeteorSky   canvas night sky: parallax star layers and blooming meteors
lib/content.ts         public reads, cached and refreshed on each admin save
lib/demo.ts            sample content used only when Supabase isn't connected
supabase/schema.sql    tables plus row level security
supabase/seed.sql      starter content (your projects, ticket2pr, Bevy role)
proxy.ts               keeps the admin session fresh, guards /admin
```

## Run it locally

```bash
npm install
npm run dev
```

Without a `.env.local`, the site shows the demo content so you can see the design. The admin needs Supabase.

## 1. Supabase (database and login)

1. Create a free project at supabase.com.
2. SQL Editor: paste and run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Authentication > Users > Add user. Use your email, set a password and tick "Auto confirm".
4. Authentication > Sign In / Providers: turn off "Allow new users to sign up". Only accounts you create by hand can then exist.
5. SQL Editor again, with your email:
   ```sql
   insert into public.admins (email) values ('you@example.com');
   ```
6. Project Settings > API: copy the project URL and the anon (or publishable) key into `.env.local`, using `.env.example` as the template.

Row level security does the real protection. The anon key is public by design. Anyone can read published projects, but only an email in `admins` can write.

## 2. Vercel (hosting)

1. Push this folder to a GitHub repo.
2. On vercel.com, import the repo. The Next.js preset is detected automatically.
3. Add the three variables from `.env.example` under Environment Variables and deploy.
4. The site is live at `your-project.vercel.app`. Visit `/admin/login` to sign in.

`vercel.json` adds a daily cron that pings `/api/keepalive`. Supabase pauses free projects after a week without activity, and the ping prevents that. Vercel sends the `CRON_SECRET` value with the request, so nobody else can trigger the route.

## 3. Free domain (is-a.dev)

1. Read the current instructions at github.com/is-a-dev/register, since their file format changes now and then.
2. Fork that repo and add `domains/yourname.json` with a CNAME record pointing to `cname.vercel-dns.com`, plus your GitHub username and email as owner.
3. Open the pull request yourself, with a short honest description ("personal portfolio"). They reject spam and AI-generated PRs.
4. Once it's merged, add `yourname.is-a.dev` in Vercel under Project > Settings > Domains.

## Using the admin

- Projects: add, edit, publish/unpublish, feature one, reorder, delete (a second click confirms).
- Hide client name: the public site shows the "client description" (for example "Pet retail chain") in place of the name. Use it for any client Bevy hasn't cleared for public listing.
- Built / Advised on / Planned: keep these honest and separate. Advised and planned items get dashed outlines on the case study page.
- A project gets its own `/work/slug` page as soon as any case study field is filled. Otherwise it's a row in the list.
- Site text: hero, about, skills, stats, contact, socials, and the green "available" dot.
- Every save refreshes the public pages straight away.

## Drafts to finish

`seed.sql` loads four unpublished drafts: Uncle Bills Pet Centers, Seabags, Brown Butter Cookie Company and Cartel Roasting Co. Write your own role, team and delivery for each, then publish. Also fill in the about text, experience dates, email, socials and the ticket2pr approach section, which still contain placeholder text.
# piyal-portfolio
