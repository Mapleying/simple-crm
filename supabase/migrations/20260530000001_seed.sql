-- Demo seed data
-- All records are owned by the first registered user in the system.

do $$
declare
  uid uuid := (select id from public.profiles limit 1);
  acme_id      uuid := gen_random_uuid();
  techvision_id uuid := gen_random_uuid();
  horizon_id   uuid := gen_random_uuid();
  stellar_id   uuid := gen_random_uuid();
  greenvalley_id uuid := gen_random_uuid();

  c_alice   uuid := gen_random_uuid();
  c_bob     uuid := gen_random_uuid();
  c_carol   uuid := gen_random_uuid();
  c_dan     uuid := gen_random_uuid();
  c_eve     uuid := gen_random_uuid();
  c_frank   uuid := gen_random_uuid();
  c_grace   uuid := gen_random_uuid();

  d1 uuid := gen_random_uuid();
  d2 uuid := gen_random_uuid();
  d3 uuid := gen_random_uuid();
  d4 uuid := gen_random_uuid();
  d5 uuid := gen_random_uuid();
  d6 uuid := gen_random_uuid();
  d7 uuid := gen_random_uuid();
  d8 uuid := gen_random_uuid();
begin

-- ── Companies ─────────────────────────────────────────────────────────────
insert into public.companies (id, name, website, industry, phone, address, owner_id) values
  (acme_id,        'Acme Corporation',     'https://acme.example.com',        'Manufacturing',    '+1 415 555 0101', '123 Market St, San Francisco, CA', uid),
  (techvision_id,  'TechVision Inc',       'https://techvision.example.com',  'Software',         '+1 212 555 0178', '456 Fifth Ave, New York, NY',      uid),
  (horizon_id,     'Horizon Medical',      'https://horizonmed.example.com',  'Healthcare',       '+1 312 555 0234', '789 Michigan Ave, Chicago, IL',    uid),
  (stellar_id,     'Stellar Consulting',   'https://stellar.example.com',     'Consulting',       '+1 512 555 0312', '321 Congress Ave, Austin, TX',     uid),
  (greenvalley_id, 'Green Valley Farms',   'https://greenvalley.example.com', 'Agriculture',      '+1 916 555 0456', '654 Valley Rd, Sacramento, CA',    uid);

-- ── Contacts ──────────────────────────────────────────────────────────────
insert into public.contacts (id, first_name, last_name, email, phone, title, company_id, owner_id) values
  (c_alice, 'Alice',  'Johnson',  'alice.johnson@acme.example.com',       '+1 415 555 1001', 'VP of Operations',     acme_id,        uid),
  (c_bob,   'Bob',    'Martinez', 'bob.martinez@techvision.example.com',  '+1 212 555 1002', 'CTO',                  techvision_id,  uid),
  (c_carol, 'Carol',  'Lee',      'carol.lee@techvision.example.com',     '+1 212 555 1003', 'Product Manager',      techvision_id,  uid),
  (c_dan,   'Dan',    'Kim',      'dan.kim@horizon.example.com',          '+1 312 555 1004', 'Procurement Director', horizon_id,     uid),
  (c_eve,   'Eve',    'Chen',     'eve.chen@stellar.example.com',         '+1 512 555 1005', 'Managing Partner',     stellar_id,     uid),
  (c_frank, 'Frank',  'Okafor',   'frank.okafor@acme.example.com',        '+1 415 555 1006', 'Head of IT',           acme_id,        uid),
  (c_grace, 'Grace',  'Patel',    'grace.patel@greenvalley.example.com',  '+1 916 555 1007', 'CEO',                  greenvalley_id, uid);

-- ── Deals ─────────────────────────────────────────────────────────────────
insert into public.deals (id, title, value, stage, expected_close_date, contact_id, company_id, owner_id) values
  (d1, 'Acme ERP Rollout',          125000, 'NEGOTIATION', '2026-07-15', c_alice, acme_id,        uid),
  (d2, 'TechVision Platform Licen', 84000,  'PROPOSAL',    '2026-08-01', c_bob,   techvision_id,  uid),
  (d3, 'Horizon Medical Devices',   210000, 'QUALIFIED',   '2026-09-30', c_dan,   horizon_id,     uid),
  (d4, 'Stellar Strategy Retainer', 36000,  'WON',         '2026-05-20', c_eve,   stellar_id,     uid),
  (d5, 'Green Valley IoT Sensors',  47500,  'LEAD',        '2026-10-01', c_grace, greenvalley_id, uid),
  (d6, 'Acme Security Audit',       18000,  'PROPOSAL',    '2026-07-30', c_frank, acme_id,        uid),
  (d7, 'TechVision Mobile App',     62000,  'LOST',        '2026-04-30', c_carol, techvision_id,  uid),
  (d8, 'Horizon Staff Training',    15000,  'QUALIFIED',   '2026-08-15', c_dan,   horizon_id,     uid);

-- ── Activities ────────────────────────────────────────────────────────────
insert into public.activities (type, subject, body, activity_date, contact_id, deal_id, user_id) values
  ('CALL',    'Discovery call with Alice',           'Discussed current ERP pain points. She''s interested in a Q3 rollout. Budget confirmed at $125k.',                                  now() - interval '14 days', c_alice, d1, uid),
  ('EMAIL',   'Proposal sent to Bob',                'Sent 3-year platform licensing proposal. Waiting for legal review.',                                                                  now() - interval '10 days', c_bob,   d2, uid),
  ('MEETING', 'On-site demo at Acme HQ',             'Full demo of ERP modules. IT team and CFO present. Very positive reaction. Moving to negotiation.',                                  now() - interval '7 days',  c_alice, d1, uid),
  ('NOTE',    'Horizon budget cycle ends Sep 30',    'Dan confirmed the procurement committee meets monthly. Need to submit final proposal by September 1 to make the Q3 budget cycle.',    now() - interval '5 days',  c_dan,   d3, uid),
  ('EMAIL',   'Follow-up: Green Valley pilot',       'Sent specs for the IoT sensor pilot program covering 3 greenhouse sites. Grace will review with her ops team.',                       now() - interval '4 days',  c_grace, d5, uid),
  ('CALL',    'Check-in with Carol re: mobile app',  'Carol confirmed the mobile app deal did not proceed — budget was reallocated to cloud infrastructure.',                               now() - interval '3 days',  c_carol, d7, uid),
  ('MEETING', 'Stellar contract signed',             'Eve signed the 12-month retainer. Kickoff scheduled for next Monday. Onboarding docs sent.',                                         now() - interval '2 days',  c_eve,   d4, uid),
  ('EMAIL',   'Security audit scope document',       'Sent the security audit scope and timeline to Frank. Covers network, application, and access control layers.',                        now() - interval '1 day',   c_frank, d6, uid),
  ('CALL',    'Horizon training needs assessment',   'Dan walked through staff skill gaps. Training to cover 3 product lines. We''ll deliver 4 workshops over 6 weeks.',                   now() - interval '12 hours',c_dan,   d8, uid),
  ('NOTE',    'TechVision legal review in progress', 'Bob''s legal team is reviewing the licensing agreement. Expected to take 2 weeks. Follow up on 2026-06-13.',                         now() - interval '6 hours', c_bob,   d2, uid);

end $$;
