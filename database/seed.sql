

INSERT INTO users (name, email, phone, password_hash, role) VALUES
  ('Salon Admin',   'admin@salon.lk',    '0771234567', '$2b$10$CidAFKb6Gx.7aBml6ls8k.vvq7LqFWJMGecsRsMQvop4ojLFWTOYi', 'ADMIN'),
  ('Nimali Perera', 'customer@salon.lk', '0719876543', '$2b$10$832dBn/LMP2H5Ts1xNiWNujnUGUhuyp.8bIslpiXtpunjbHYIuWQu', 'CUSTOMER');

INSERT INTO services (name, description, category, duration_min, price) VALUES
  ( 'Steps Cutting',       'A graduated haircut that adds bounce and movement to medium and long hair.', 'HAIR', 45, 2500),
  ('Layers Cutting',      'Soft layers that add volume and shape while keeping your length.',           'HAIR', 45, 2800),
  ('Kids Cutting',        'A gentle, quick haircut for children under 12.',                             'HAIR', 30, 1200),
  ('Korean Cutting',      'Trendy Korean-style cut with face-framing curtain layers.',                  'HAIR', 60, 3500),
  ('Hair Colouring',      'Full colour with premium ammonia-free dye and a gloss finish.',              'HAIR', 120, 8500),
  ('Keratin Treatment',   'Smoothing treatment that removes frizz for up to three months.',             'HAIR', 150, 15000),
  ( 'Bridal Makeup',       'Long-wear bridal look with lashes, trial consultation included.',            'MAKEUP', 120, 25000),
  ( 'Party Makeup',        'Glam evening makeup that lasts through the night.',                          'MAKEUP', 60, 6500),
  ( 'No-Makeup Look',      'Fresh, natural skin-first look for day events and photoshoots.',             'MAKEUP', 45, 4500),
  ( 'Classic Manicure',    'Nail shaping, cuticle care, hand massage and polish.',                       'NAILS', 45, 2500),
  ( 'Spa Pedicure',        'Foot soak, scrub, massage, nail care and polish.',                           'NAILS', 60, 3500),
  ( 'Gel Nail Art',        'Long-lasting gel polish with custom nail art.',                              'NAILS', 75, 4800),
  ( 'Deep Cleansing',      'Deep pore cleanse with steam and gentle extraction.',                        'SKINCARE', 60, 4000),
  ( 'Hydrating Treatment', 'Hyaluronic boost for dull, dehydrated skin.',                                 'SKINCARE', 60, 5500),
  ( 'Gold Facial',         'Brightening gold facial for an instant glow.',                               'FACIAL', 75, 6000),
  ('Fruit Facial',        'Refreshing facial with natural fruit enzymes, great for all skin types.',    'FACIAL', 60, 3800);

INSERT INTO stylists (name, title, bio, image_url) VALUES
  ( 'Maria Fernando',   'Senior Hair Stylist',  '10+ years in precision cuts and colour. Loves bold transformations.', NULL),
  (  'Dilini Jayasuriya','Makeup Artist',        'Bridal and editorial makeup specialist with a soft-glam signature.',  NULL),
  ( 'Kavya Silva',      'Nail Technician',      'Gel, acrylic and hand-painted nail art.',                             NULL),
  ( 'Sachini Rathnayake','Skin Therapist',      'Certified aesthetician focused on healthy, glowing skin.',             NULL);

-- A few sample bookings for the demo customer (times in Sri Lanka, +05:30)
INSERT INTO bookings (user_id, service_id, stylist_id, start_time, end_time, status, price, notes) VALUES
  (2, 1, 1, (date_trunc('day', now() AT TIME ZONE 'Asia/Colombo') + interval '2 day 10 hour') AT TIME ZONE 'Asia/Colombo',
            (date_trunc('day', now() AT TIME ZONE 'Asia/Colombo') + interval '2 day 10 hour 45 minute') AT TIME ZONE 'Asia/Colombo',
            'CONFIRMED', 2500, 'Please keep the length below shoulders.'),
  (2, 15, 4, (date_trunc('day', now() AT TIME ZONE 'Asia/Colombo') + interval '5 day 14 hour') AT TIME ZONE 'Asia/Colombo',
            (date_trunc('day', now() AT TIME ZONE 'Asia/Colombo') + interval '5 day 15 hour 15 minute') AT TIME ZONE 'Asia/Colombo',
            'PENDING', 6000, NULL),
  (2, 10, 3, (date_trunc('day', now() AT TIME ZONE 'Asia/Colombo') - interval '6 day' + interval '11 hour') AT TIME ZONE 'Asia/Colombo',
            (date_trunc('day', now() AT TIME ZONE 'Asia/Colombo') - interval '6 day' + interval '11 hour 45 minute') AT TIME ZONE 'Asia/Colombo',
            'COMPLETED', 2500, NULL);

INSERT INTO contact_messages (name, email, phone, subject, message) VALUES
  ('Tharushi', 'tharushi@example.com', '0751112233', 'Group booking', 'Can I book makeup for 4 bridesmaids on the same day?');
