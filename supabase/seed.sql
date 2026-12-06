-- Starter content. Run after schema.sql. Everything here can be edited in /admin.
-- Entries marked published = false are drafts: write your own role, team and
-- delivery for them in the admin, then switch them on.

insert into public.settings (id, name, role, status_line, available, headline, intro, about, email, location, skills, stats, socials, availability)
values (
  1,
  'Piyal',
  'Software Engineer, Shopify themes',
  'Available for new work',
  true,
  'Shopify themes built from scratch, and the tooling that ships them.',
  'I build custom Shopify storefront themes for retail brands at Bevy Commerce. On the side I''m building ticket2pr, an agent that turns a ClickUp ticket and a Figma frame into a pull request.',
  'Write a short paragraph about how you work: how you take a Figma file to a theme, how you handle QA, what you care about after launch.',
  'you@example.com',
  'Bangladesh',
  array['Liquid', 'Online Store 2.0', 'JavaScript', 'CSS', 'Shopify CLI', 'Figma to code', 'Accessibility', 'Storefront performance'],
  '[]'::jsonb,
  '[{"label":"GitHub","url":"https://github.com/your-handle"},{"label":"LinkedIn","url":"https://www.linkedin.com/in/your-handle"}]'::jsonb,
  'Open to Shopify theme and storefront engineering roles, remote.'
)
on conflict (id) do nothing;

insert into public.experience (company, role, period, location, bullets, sort_order) values
  ('Bevy Commerce', 'Software Engineer (L4), Shopify themes', 'Edit dates', 'Remote',
   array['Build and customize Shopify storefront themes across client projects.'], 1);

insert into public.projects
  (slug, title, kind, client, client_label, status, role, team, stack, summary, problem, approach, built, planned, outcome, featured, published, sort_order)
values
  ('ticket2pr', 'ticket2pr', 'personal', '', '', 'In development', 'Sole developer', 'Solo',
   array['Claude', 'Figma API', 'ClickUp API', 'GitHub', 'Liquid'],
   'An agent that reads a ClickUp ticket and its Figma frames, writes the Shopify theme change and opens a pull request that follows Shopify theme best practices.',
   'Most theme tickets follow the same loop: read the ticket, open the Figma frame, write a section or snippet, check it against the design, open a PR. Much of that loop is mechanical.',
   'Describe the pipeline here: how the ticket is parsed, how Figma context is pulled, how the theme code is generated, which checks run before the PR opens, and what you still review by hand.',
   array['Ticket intake from ClickUp', 'Figma design context', 'Theme code generation', 'Pull request creation'],
   array['QA agent that compares the build against Figma'],
   '', true, true, 1),

  ('ghostdrops', 'GhostDrops', 'client', 'GhostDrops', 'Retail brand', '', '', '', array['Shopify', 'Liquid'],
   'Rebuilt a retail storefront theme.', '', '', '{}', '{}', '', false, true, 10),
  ('ecopest', 'EcoPest', 'client', 'EcoPest', 'Specialist retailer', '', '', '', array['Shopify', 'Liquid'],
   'Built a specialist retail storefront theme.', '', '', '{}', '{}', '', false, true, 11),
  ('danielle-frankel', 'Danielle Frankel', 'client', 'Danielle Frankel', 'Fashion brand', '', '', '', array['Shopify', 'Liquid'],
   'Built theme features and supported storefront optimization.', '', '', '{}', '{}', '', false, true, 12),
  ('twinkle', 'Twinkle', 'client', 'Twinkle', 'Retail brand', '', '', '', array['Shopify', 'Liquid', 'JavaScript'],
   'Built storefront product-listing and filtering features.', '', '', '{}', '{}', '', false, true, 13),
  ('samara', 'SAMARA', 'client', 'SAMARA', 'Retail brand', '', '', '', array['Shopify', 'Liquid'],
   'Built a Shopify storefront theme.', '', '', '{}', '{}', '', false, true, 14),
  ('bird-and-bee', 'Bird & Bee', 'client', 'Bird & Bee', 'Retail brand', '', '', '', array['Shopify', 'Liquid', 'Recharge'],
   'Supported theme and application work, storefront optimization, and Recharge.', '', '', '{}', '{}', '', false, true, 15),
  ('jazzercise', 'Jazzercise', 'client', 'Jazzercise', 'Fitness brand', '', '', '', array['Shopify'],
   'Advised on storefront theme services and features.', '', '', '{}', '{}', '', false, true, 16),
  ('li-lac-chocolates', 'Li-Lac Chocolates', 'client', 'Li-Lac Chocolates', 'Chocolate maker', '', '', '', array['Shopify', 'Liquid'],
   'Supported accessibility and consent-related storefront changes.', '', '', '{}', '{}', '', false, true, 17),

  -- Drafts: rewrite these with your own role, team and what you shipped
  ('uncle-bills-pet-centers', 'Uncle Bills Pet Centers', 'client', 'Uncle Bills Pet Centers', 'Pet retail chain', '', '[Your role]', '[Team you worked in]', array['Shopify', 'Liquid'],
   '[What you built on this custom theme]', '', '', '{}', '{}', '', false, false, 20),
  ('seabags', 'Seabags', 'client', 'Seabags', 'Bag maker', '', '[Your role]', '[Team you worked in]', array['Shopify', 'Liquid'],
   '[What you built on this custom theme]', '', '', '{}', '{}', '', false, false, 21),
  ('brown-butter-cookie-company', 'Brown Butter Cookie Company', 'client', 'Brown Butter Cookie Company', 'Bakery brand', '', '[Your role]', '[Team you worked in]', array['Shopify'],
   '[What you did on this project]', '', '', '{}', '{}', '', false, false, 22),
  ('cartel-roasting-co', 'Cartel Roasting Co.', 'client', 'Cartel Roasting Co.', 'Coffee roaster', '', '[Your role]', '[Team you worked in]', array['Shopify'],
   '[What you did on this project]', '', '', '{}', '{}', '', false, false, 23)
on conflict (slug) do nothing;
