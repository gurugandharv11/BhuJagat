-- =============================================================================
-- BhuJagat (भूजगत) - Seed Geographic & Unit Conversion Data (Migration 002)
-- All unit conversions are ILLUSTRATIVE configurable presets.
-- Regional bigha/kattha values vary by tehsil/anchal; confirm with local Amin.
-- =============================================================================

INSERT INTO states (id, code, name_en, name_hi, aliases, admin_unit_label_en, admin_unit_label_hi, official_portal_url, map_portal_url, center)
VALUES
  ('up', 'UP', 'Uttar Pradesh', 'उत्तर प्रदेश', ARRAY['UP', 'Uttar Pradesh', 'यूपी', 'उत्तर प्रदेश'], 'Tehsil', 'तहसील', 'https://upbhulekh.gov.in/', 'https://upbhunaksha.gov.in/', ST_SetSRID(ST_MakePoint(80.9462, 26.8467), 4326)::geography),
  ('br', 'BR', 'Bihar', 'बिहार', ARRAY['BR', 'Bihar', 'बिहार'], 'Anchal', 'अंचल', 'https://biharbhumi.bihar.gov.in/', 'https://bhuabhilekh.bihar.gov.in/', ST_SetSRID(ST_MakePoint(85.1376, 25.5941), 4326)::geography)
ON CONFLICT (id) DO NOTHING;

INSERT INTO unit_conversions (id, state_id, district_id, region_label_en, region_label_hi, unit_code, sqft_per_unit, note_en, note_hi, is_illustrative_default)
VALUES
  ('up-bigha', 'up', NULL, 'UP Standard Pucca Bigha (Configurable)', 'यूपी मानक पक्का बीघा (बदलने योग्य)', 'bigha', 27225.00, 'Common reference for Pucca Bigha in parts of UP (20 biswa). Kachcha Bigha varies by district/tehsil.', 'यूपी के कई हिस्सों में पक्का बीघा का सामान्य संदर्भ (20 बिस्वा)। कच्चा बीघा तहसील के अनुसार बदलता है।', TRUE),
  ('up-biswa', 'up', NULL, 'UP Standard Biswa', 'यूपी मानक बिस्वा', 'biswa', 1361.25, '1/20 of Pucca Bigha (illustrative). Confirm with local Lekhpal.', 'पक्का बीघा का 1/20 भाग (सामान्य)। लेखपाल से पुष्टि करें।', TRUE),
  ('up-kattha', 'up', NULL, 'UP Eastern Kattha (Configurable)', 'पूर्वांचल कट्ठा (बदलने योग्य)', 'kattha', 1361.25, 'Eastern UP usage varies locally; verify before agreement.', 'पूर्वी यूपी में कट्ठा स्थानीय मानक से बदल सकता है।', TRUE),
  ('up-dhur', 'up', NULL, 'UP Dhur (Configurable)', 'यूपी धुर (बदलने योग्य)', 'dhur', 68.0625, '1/20 of illustrative Kattha.', 'कट्ठा का 1/20 भाग (सांकेतिक)।', TRUE),
  ('up-dismil', 'up', NULL, 'Dismil / Decimal', 'डिसमिल', 'dismil', 435.60, 'Standard 1/100 acre = 435.6 sq ft.', 'मानक 1/100 एकड़ = 435.6 वर्ग फुट।', FALSE),
  ('up-acre', 'up', NULL, 'Standard Acre', 'मानक एकड़', 'acre', 43560.00, 'Standard acre = 43,560 sq ft.', 'मानक एकड़ = 43,560 वर्ग फुट।', FALSE),
  ('up-hectare', 'up', NULL, 'Standard Hectare', 'मानक हेक्टेयर', 'hectare', 107639.10, 'Standard hectare = 10,000 sq m.', 'मानक हेक्टेयर = 10,000 वर्ग मीटर।', FALSE),
  ('up-sqft', 'up', NULL, 'Square Feet', 'वर्ग फुट', 'sqft', 1.00, 'Base unit.', 'मूल इकाई।', FALSE),
  ('br-kattha', 'br', NULL, 'Bihar Patna Reference Kattha (Configurable)', 'बिहार पटना संदर्भ कट्ठा (बदलने योग्य)', 'kattha', 1361.25, 'Illustrative for Patna belt (~3.125 dismil). North Bihar Kattha differs widely (often ~1,742 sq ft or more depending on laggi).', 'पटना क्षेत्र हेतु सांकेतिक। उत्तर बिहार में लग्गी के अनुसार कट्ठा का मानक अलग होता है।', TRUE),
  ('br-bigha', 'br', NULL, 'Bihar Bigha (20 Kattha)', 'बिहार बीघा (20 कट्ठा)', 'bigha', 27225.00, '20 local Kattha = 1 Bigha. Exact value depends on regional laggi (haath).', '20 स्थानीय कट्ठा = 1 बीघा। सटीक माप स्थानीय लग्गी पर निर्भर करता है।', TRUE),
  ('br-dhur', 'br', NULL, 'Bihar Dhur (1/20 Kattha)', 'बिहार धुर (1/20 कट्ठा)', 'dhur', 68.0625, '1/20 of local Kattha.', 'स्थानीय कट्ठा का 1/20 भाग।', TRUE),
  ('br-dismil', 'br', NULL, 'Dismil / Decimal', 'डिसमिल', 'dismil', 435.60, 'Standard 1/100 acre = 435.6 sq ft.', 'मानक 1/100 एकड़ = 435.6 वर्ग फुट।', FALSE),
  ('br-acre', 'br', NULL, 'Standard Acre', 'मानक एकड़', 'acre', 43560.00, 'Standard acre = 43,560 sq ft.', 'मानक एकड़ = 43,560 वर्ग फुट।', FALSE),
  ('br-hectare', 'br', NULL, 'Standard Hectare', 'मानक हेक्टेयर', 'hectare', 107639.10, 'Standard hectare = 10,000 sq m.', 'मानक हेक्टेयर = 10,000 वर्ग मीटर।', FALSE),
  ('br-sqft', 'br', NULL, 'Square Feet', 'वर्ग फुट', 'sqft', 1.00, 'Base unit.', 'मूल इकाई।', FALSE)
ON CONFLICT (id) DO NOTHING;

-- Note: Complete district, tehsil/anchal, block and village seed dataset is loaded programmatically
-- by backend/src/data/geoData.ts into the active database. Export script can dump all rows to SQL for Postgres.
