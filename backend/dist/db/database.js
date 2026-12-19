import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { BLOCKS, DISTRICTS, STATES, TEHSILS_ANCHALS, UNIT_CONVERSIONS, VILLAGES } from '../data/geoData.js';
let dbInstance = null;
export function getDb() {
    if (dbInstance)
        return dbInstance;
    const dir = path.dirname(env.DB_PATH);
    fs.mkdirSync(dir, { recursive: true });
    fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
    const db = new DatabaseSync(env.DB_PATH);
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
    initSchema(db);
    seedDatabase(db);
    dbInstance = db;
    return db;
}
export function resetTestDb(tempPath) {
    if (dbInstance) {
        try {
            dbInstance.close();
        }
        catch { /* ignore */ }
        dbInstance = null;
    }
    const db = new DatabaseSync(tempPath);
    db.exec('PRAGMA foreign_keys = ON;');
    initSchema(db);
    seedDatabase(db);
    dbInstance = db;
    return db;
}
function initSchema(db) {
    db.exec(`
    CREATE TABLE IF NOT EXISTS states (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name_en TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      aliases_json TEXT NOT NULL,
      admin_unit_label_en TEXT NOT NULL,
      admin_unit_label_hi TEXT NOT NULL,
      official_portal_url TEXT NOT NULL,
      map_portal_url TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS districts (
      id TEXT PRIMARY KEY,
      state_id TEXT NOT NULL REFERENCES states(id),
      name_en TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      aliases_json TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      is_featured INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tehsils_anchals (
      id TEXT PRIMARY KEY,
      district_id TEXT NOT NULL REFERENCES districts(id),
      name_en TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      aliases_json TEXT NOT NULL,
      kind TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blocks (
      id TEXT PRIMARY KEY,
      tehsil_id TEXT NOT NULL REFERENCES tehsils_anchals(id),
      name_en TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      aliases_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS villages (
      id TEXT PRIMARY KEY,
      district_id TEXT NOT NULL REFERENCES districts(id),
      tehsil_id TEXT NOT NULL REFERENCES tehsils_anchals(id),
      block_id TEXT REFERENCES blocks(id),
      name_en TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      aliases_json TEXT NOT NULL,
      slug TEXT NOT NULL,
      thana_no TEXT,
      mauza_code TEXT,
      pincode TEXT,
      lat REAL NOT NULL,
      lng REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS unit_conversions (
      id TEXT PRIMARY KEY,
      state_id TEXT NOT NULL REFERENCES states(id),
      district_id TEXT,
      region_label_en TEXT NOT NULL,
      region_label_hi TEXT NOT NULL,
      unit_code TEXT NOT NULL,
      sqft_per_unit REAL NOT NULL,
      note_en TEXT NOT NULL,
      note_hi TEXT NOT NULL,
      is_illustrative_default INTEGER DEFAULT 1,
      updated_by TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      phone TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT,
      role TEXT NOT NULL DEFAULT 'USER',
      preferred_lang TEXT NOT NULL DEFAULT 'hi',
      is_phone_verified INTEGER DEFAULT 0,
      kyc_status TEXT NOT NULL DEFAULT 'NOT_STARTED',
      consent_data_sharing INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS otp_challenges (
      id TEXT PRIMARY KEY,
      phone TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      consumed_at INTEGER,
      attempts INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      seller_id TEXT NOT NULL REFERENCES users(id),
      seller_type TEXT NOT NULL DEFAULT 'OWNER',
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      description_en TEXT DEFAULT '',
      description_hi TEXT DEFAULT '',
      land_type TEXT NOT NULL,
      state_id TEXT NOT NULL REFERENCES states(id),
      district_id TEXT NOT NULL REFERENCES districts(id),
      tehsil_id TEXT NOT NULL REFERENCES tehsils_anchals(id),
      block_id TEXT,
      village_id TEXT NOT NULL REFERENCES villages(id),
      landmark TEXT,
      lat REAL,
      lng REAL,
      boundary_source TEXT DEFAULT 'NONE',
      area_value REAL NOT NULL,
      area_unit TEXT NOT NULL,
      area_sqft_approx REAL NOT NULL,
      conversion_preset_id TEXT,
      price_inr REAL NOT NULL,
      is_negotiable INTEGER DEFAULT 1,
      road_width_ft REAL,
      facing TEXT,
      has_boundary_wall INTEGER DEFAULT 0,
      has_water INTEGER DEFAULT 0,
      has_electricity INTEGER DEFAULT 0,
      khasra_number_private TEXT,
      khata_number_private TEXT,
      ownership_declared INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
      verification_level TEXT NOT NULL DEFAULT 'SELF_DECLARED',
      moderation_note TEXT,
      is_sample_data INTEGER DEFAULT 0,
      is_featured INTEGER DEFAULT 0,
      photos_json TEXT DEFAULT '[]',
      video_url TEXT,
      nearby_facilities_json TEXT DEFAULT '[]',
      views_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS property_documents (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      uploaded_by TEXT NOT NULL REFERENCES users(id),
      doc_type TEXT NOT NULL,
      storage_key TEXT NOT NULL,
      original_filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      review_status TEXT DEFAULT 'PENDING_ADMIN_REVIEW',
      reviewer_id TEXT,
      review_note TEXT,
      consent_share_with_buyers INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      buyer_id TEXT NOT NULL REFERENCES users(id),
      seller_id TEXT NOT NULL REFERENCES users(id),
      message TEXT NOT NULL,
      buyer_phone TEXT,
      status TEXT DEFAULT 'OPEN',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_visits (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      buyer_id TEXT NOT NULL REFERENCES users(id),
      seller_id TEXT NOT NULL REFERENCES users(id),
      preferred_date TEXT NOT NULL,
      preferred_slot TEXT NOT NULL,
      note TEXT,
      status TEXT DEFAULT 'REQUESTED',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS favourites (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      created_at TEXT DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, property_id)
    );

    CREATE TABLE IF NOT EXISTS saved_searches (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      filters_json TEXT NOT NULL,
      alert_enabled INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      thread_key TEXT NOT NULL,
      property_id TEXT,
      sender_id TEXT NOT NULL REFERENCES users(id),
      recipient_id TEXT NOT NULL REFERENCES users(id),
      body TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      body_en TEXT NOT NULL,
      body_hi TEXT NOT NULL,
      kind TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      link TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS land_record_searches (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      state_id TEXT NOT NULL,
      district_id TEXT NOT NULL,
      tehsil_id TEXT NOT NULL,
      village_id TEXT NOT NULL,
      query_type TEXT NOT NULL,
      query_value TEXT NOT NULL,
      portal_used TEXT NOT NULL,
      integration_mode TEXT NOT NULL DEFAULT 'GUIDED_REDIRECT',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS buyer_requirements (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      state_id TEXT NOT NULL,
      district_id TEXT NOT NULL,
      preferred_area_note TEXT,
      land_type TEXT NOT NULL,
      budget_min_inr REAL DEFAULT 0,
      budget_max_inr REAL NOT NULL,
      min_area_value REAL NOT NULL,
      area_unit TEXT NOT NULL,
      purpose TEXT,
      status TEXT DEFAULT 'OPEN',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS requirement_responses (
      id TEXT PRIMARY KEY,
      requirement_id TEXT NOT NULL REFERENCES buyer_requirements(id) ON DELETE CASCADE,
      seller_id TEXT NOT NULL REFERENCES users(id),
      property_id TEXT,
      message TEXT NOT NULL,
      offered_price_inr REAL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS auctions (
      id TEXT PRIMARY KEY,
      property_id TEXT,
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      state_id TEXT NOT NULL,
      district_id TEXT NOT NULL,
      base_price_inr REAL NOT NULL,
      current_bid_inr REAL NOT NULL,
      min_increment_inr REAL NOT NULL,
      emd_amount_inr REAL NOT NULL,
      starts_at TEXT NOT NULL,
      ends_at TEXT NOT NULL,
      legal_workflow_note TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'UPCOMING',
      is_sample_demo INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS auction_bids (
      id TEXT PRIMARY KEY,
      auction_id TEXT NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
      bidder_id TEXT NOT NULL REFERENCES users(id),
      amount_inr REAL NOT NULL,
      is_verified_bidder INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fraud_reports (
      id TEXT PRIMARY KEY,
      property_id TEXT,
      reporter_id TEXT,
      reporter_phone TEXT,
      reason TEXT NOT NULL,
      details TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN',
      resolution_note TEXT,
      handled_by TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT,
      actor_role TEXT,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      metadata_json TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_properties_filter ON properties(status, state_id, district_id, land_type);
    CREATE INDEX IF NOT EXISTS idx_villages_tehsil ON villages(tehsil_id);
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
  `);
}
function seedDatabase(db) {
    const insState = db.prepare(`
    INSERT OR IGNORE INTO states (id, code, name_en, name_hi, aliases_json, admin_unit_label_en, admin_unit_label_hi, official_portal_url, map_portal_url, lat, lng)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    for (const s of STATES) {
        insState.run(s.id, s.code, s.nameEn, s.nameHi, JSON.stringify(s.aliases), s.adminUnitLabelEn, s.adminUnitLabelHi, s.officialPortalUrl, s.mapPortalUrl, s.lat, s.lng);
    }
    const insDist = db.prepare(`
    INSERT OR IGNORE INTO districts (id, state_id, name_en, name_hi, aliases_json, slug, lat, lng, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    for (const d of DISTRICTS) {
        insDist.run(d.id, d.stateId, d.nameEn, d.nameHi, JSON.stringify(d.aliases), d.slug, d.lat, d.lng, d.isFeatured ? 1 : 0);
    }
    const insTeh = db.prepare(`
    INSERT OR IGNORE INTO tehsils_anchals (id, district_id, name_en, name_hi, aliases_json, kind)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
    for (const t of TEHSILS_ANCHALS) {
        insTeh.run(t.id, t.districtId, t.nameEn, t.nameHi, JSON.stringify(t.aliases), t.kind);
    }
    const insBlk = db.prepare(`
    INSERT OR IGNORE INTO blocks (id, tehsil_id, name_en, name_hi, aliases_json)
    VALUES (?, ?, ?, ?, ?)
  `);
    for (const b of BLOCKS) {
        insBlk.run(b.id, b.tehsilId, b.nameEn, b.nameHi, JSON.stringify(b.aliases));
    }
    const insVil = db.prepare(`
    INSERT OR IGNORE INTO villages (id, district_id, tehsil_id, block_id, name_en, name_hi, aliases_json, slug, thana_no, mauza_code, pincode, lat, lng)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    for (const v of VILLAGES) {
        insVil.run(v.id, v.districtId, v.tehsilId, v.blockId, v.nameEn, v.nameHi, JSON.stringify(v.aliases), v.slug, v.thanaNo, v.mauzaCode, v.pincode, v.lat, v.lng);
    }
    const insConv = db.prepare(`
    INSERT OR IGNORE INTO unit_conversions (id, state_id, district_id, region_label_en, region_label_hi, unit_code, sqft_per_unit, note_en, note_hi, is_illustrative_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    for (const c of UNIT_CONVERSIONS) {
        insConv.run(c.id, c.stateId, c.districtId, c.regionLabelEn, c.regionLabelHi, c.unitCode, c.sqftPerUnit, c.noteEn, c.noteHi, c.isIllustrativeDefault ? 1 : 0);
    }
    // Seed demo accounts (clearly marked as demo seed accounts in documentation)
    const existingUsers = db.prepare('SELECT COUNT(*) as cnt FROM users').get();
    if (existingUsers.cnt === 0) {
        const insUser = db.prepare(`
      INSERT INTO users (id, phone, name, email, role, preferred_lang, is_phone_verified, kyc_status, consent_data_sharing)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?, 1)
    `);
        insUser.run('usr-admin-1', '9000000001', 'BhuJagat Admin (Demo)', 'admin@bhujagat.local', 'ADMIN', 'hi', 'VERIFIED_BY_PROVIDER');
        insUser.run('usr-verifier-1', '9000000002', 'Rajesh Tiwari (Verifier Demo)', 'verifier@bhujagat.local', 'VERIFIER', 'hi', 'VERIFIED_BY_PROVIDER');
        insUser.run('usr-seller-1', '9000000003', 'Ramesh Kumar Yadav (Sample Owner)', 'ramesh@example.local', 'SELLER', 'hi', 'NOT_STARTED');
        insUser.run('usr-agent-1', '9000000004', 'Kisan Bhoomi Associates (Sample Agent)', 'agent@example.local', 'AGENT', 'hi', 'SUBMITTED');
        insUser.run('usr-buyer-1', '9000000005', 'Anjali Verma (Sample Buyer)', 'anjali@example.local', 'USER', 'hi', 'NOT_STARTED');
        // Seed sample properties (explicitly flagged is_sample_data = 1!)
        const insProp = db.prepare(`
      INSERT INTO properties (
        id, code, seller_id, seller_type, title_en, title_hi, description_en, description_hi,
        land_type, state_id, district_id, tehsil_id, block_id, village_id, landmark,
        lat, lng, boundary_source, area_value, area_unit, area_sqft_approx, conversion_preset_id,
        price_inr, is_negotiable, road_width_ft, facing, has_boundary_wall, has_water, has_electricity,
        khasra_number_private, khata_number_private, ownership_declared, status, verification_level,
        moderation_note, is_sample_data, is_featured, photos_json, nearby_facilities_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, 1, ?, ?, ?)
    `);
        const samples = [
            {
                id: 'prop-sample-1',
                code: 'BHJ-UP-1001',
                sellerId: 'usr-seller-1',
                sellerType: 'OWNER',
                titleEn: 'Fertile Agricultural Land near Gosainganj Link Road',
                titleHi: 'गोसाईंगंज लिंक रोड के पास उपजाऊ कृषि भूमि',
                descEn: 'SAMPLE LISTING: Flat farmland suitable for paddy, wheat or farmhouse use. Near Sultanpur Highway belt. Verify Khasra/Khatauni on UP Bhulekh before any payment.',
                descHi: 'नमूना विज्ञापन: धान, गेहूँ या फार्महाउस के लिए उपयुक्त समतल खेत। सुल्तानपुर रोड के पास। किसी भी भुगतान से पहले यूपी भूलेख पर खसरा/खतौनी की जाँच अवश्य करें।',
                landType: 'AGRICULTURAL',
                stateId: 'up',
                districtId: 'up-lucknow',
                tehsilId: 'up-lko-mohanlalganj',
                blockId: 'blk-up-lko-mohanlalganj',
                villageId: 'v-lko-gosainganj',
                landmark: 'Near Gosainganj Mandi (Sample)',
                lat: 26.7685,
                lng: 81.1168,
                areaValue: 1.5,
                areaUnit: 'bigha',
                areaSqft: 40837.5,
                presetId: 'up-bigha',
                price: 4200000,
                roadWidth: 20,
                facing: 'East',
                wall: 0, water: 1, elec: 1,
                khasra: 'SAMPLE-214/2', khata: 'SAMPLE-00412',
                status: 'ACTIVE', verif: 'DOCUMENTS_UPLOADED', featured: 1,
                facilities: [
                    { type: 'road', labelEn: 'Main Link Road', labelHi: 'मुख्य लिंक रोड', distance: '120 m (User-Provided)' },
                    { type: 'market', labelEn: 'Gosainganj Bazaar', labelHi: 'गोसाईंगंज बाज़ार', distance: '2.5 km (Sample Estimate)' },
                    { type: 'school', labelEn: 'Primary School', labelHi: 'प्राथमिक विद्यालय', distance: '800 m (Sample Estimate)' },
                    { type: 'hospital', labelEn: 'CHC Health Centre', labelHi: 'सामुदायिक स्वास्थ्य केंद्र', distance: '3.2 km (Sample Estimate)' },
                ],
                photos: ['theme:farmland-green', 'theme:road-access'],
            },
            {
                id: 'prop-sample-2',
                code: 'BHJ-UP-1002',
                sellerId: 'usr-agent-1',
                sellerType: 'AGENT',
                titleEn: 'Residential Corner Plot near Babatpur Airport Belt',
                titleHi: 'बाबतपुर एयरपोर्ट क्षेत्र के पास आवासीय कॉर्नर प्लॉट',
                descEn: 'SAMPLE LISTING: Corner residential plot suitable for home construction. Check UP Bhulekh & Bhu-Naksha independently.',
                descHi: 'नमूना विज्ञापन: घर बनाने के लिए उपयुक्त कॉर्नर आवासीय प्लॉट। कृपया यूपी भूलेख और भू-नक्शा पर स्वतंत्र रूप से जाँच करें।',
                landType: 'RESIDENTIAL',
                stateId: 'up',
                districtId: 'up-varanasi',
                tehsilId: 'up-vns-pindra',
                blockId: 'blk-up-vns-pindra',
                villageId: 'v-vns-babatpur',
                landmark: 'Babatpur - Varanasi Highway side (Sample)',
                lat: 25.4494,
                lng: 82.8615,
                areaValue: 2,
                areaUnit: 'biswa',
                areaSqft: 2722.5,
                presetId: 'up-biswa',
                price: 2850000,
                roadWidth: 25,
                facing: 'North-East',
                wall: 1, water: 1, elec: 1,
                khasra: 'SAMPLE-518', khata: 'SAMPLE-00189',
                status: 'ACTIVE', verif: 'SELF_DECLARED', featured: 1,
                facilities: [
                    { type: 'road', labelEn: 'NH-31 Highway', labelHi: 'राष्ट्रीय राजमार्ग-31', distance: '450 m (Sample)' },
                    { type: 'airport', labelEn: 'LBS Airport Babatpur', labelHi: 'बाबतपुर एयरपोर्ट', distance: '2.8 km (Sample)' },
                    { type: 'school', labelEn: 'Inter College', labelHi: 'इंटर कॉलेज', distance: '1.1 km (Sample)' },
                ],
                photos: ['theme:residential-plot', 'theme:boundary-wall'],
            },
            {
                id: 'prop-sample-3',
                code: 'BHJ-BR-2001',
                sellerId: 'usr-seller-1',
                sellerType: 'OWNER',
                titleEn: 'Prime Plot near Amhara Bihta Growth Corridor',
                titleHi: 'अम्हारा बिहटा मुख्य मार्ग के पास आवासीय/व्यावसायिक प्लॉट',
                descEn: 'SAMPLE LISTING: Well-connected plot near Bihta Amhara belt, Patna district. Always verify Jamabandi & LPC on Bihar Bhumi portal.',
                descHi: 'नमूना विज्ञापन: पटना जिले के बिहटा-अम्हारा क्षेत्र में अच्छी कनेक्टिविटी वाला प्लॉट। सौदे से पहले बिहार भूमि पोर्टल पर जमाबंदी अवश्य देखें।',
                landType: 'PLOT',
                stateId: 'br',
                districtId: 'br-patna',
                tehsilId: 'br-pat-bihta',
                blockId: 'blk-br-pat-bihta',
                villageId: 'v-pat-bihta-khas',
                landmark: 'Near Amhara Campus Road (Sample)',
                lat: 25.5628,
                lng: 84.8904,
                areaValue: 3.5,
                areaUnit: 'kattha',
                areaSqft: 4764.38,
                presetId: 'br-kattha',
                price: 5600000,
                roadWidth: 22,
                facing: 'East',
                wall: 1, water: 1, elec: 1,
                khasra: 'SAMPLE-882', khata: 'SAMPLE-00291',
                status: 'ACTIVE', verif: 'REVIEW_IN_PROGRESS', featured: 1,
                facilities: [
                    { type: 'road', labelEn: 'Bihta-Danapur Road', labelHi: 'बिहटा-दानापुर रोड', distance: '300 m (Sample)' },
                    { type: 'rail', labelEn: 'Bihta Station', labelHi: 'बिहटा रेलवे स्टेशन', distance: '4.5 km (Sample)' },
                    { type: 'hospital', labelEn: 'Sub-Divisional Hospital', labelHi: 'अस्पताल', distance: '3.0 km (Sample)' },
                ],
                photos: ['theme:highway-plot', 'theme:residential-plot'],
            },
            {
                id: 'prop-sample-4',
                code: 'BHJ-BR-2002',
                sellerId: 'usr-agent-1',
                sellerType: 'AGENT',
                titleEn: 'Mango Orchard & Farm Land in Kanti Khas',
                titleHi: 'कांटी खास में आम का बाग़ एवं उपजाऊ कृषि भूमि',
                descEn: 'SAMPLE LISTING: Agricultural land with sample mango trees. Illustrative North Bihar kattha preset shown — confirm exact dismil on Jamabandi.',
                descHi: 'नमूना विज्ञापन: आम के पेड़ों सहित उपजाऊ कृषि भूमि। यहाँ उत्तर बिहार का सांकेतिक कट्ठा मानक दिखाया गया है — जमाबंदी में डिसमिल से मिलान करें।',
                landType: 'ORCHARD',
                stateId: 'br',
                districtId: 'br-muzaffarpur',
                tehsilId: 'br-muz-kanti',
                blockId: 'blk-br-muz-kanti',
                villageId: 'v-muz-kanti-khas',
                landmark: 'Off Kanti Thermal Road (Sample)',
                lat: 26.2098,
                lng: 85.3035,
                areaValue: 6,
                areaUnit: 'kattha',
                areaSqft: 10454.4,
                presetId: 'br-muz-kattha',
                price: 2100000,
                roadWidth: 16,
                facing: 'South',
                wall: 0, water: 1, elec: 0,
                khasra: 'SAMPLE-143', khata: 'SAMPLE-00077',
                status: 'ACTIVE', verif: 'SELF_DECLARED', featured: 1,
                facilities: [
                    { type: 'road', labelEn: 'Paved Village Road', labelHi: 'पक्की ग्रामीण सड़क', distance: '50 m (Sample)' },
                    { type: 'market', labelEn: 'Kanti Bazaar', labelHi: 'कांटी बाज़ार', distance: '2.2 km (Sample)' },
                ],
                photos: ['theme:orchard', 'theme:farmland-green'],
            },
            {
                id: 'prop-sample-5',
                code: 'BHJ-UP-1003',
                sellerId: 'usr-seller-1',
                sellerType: 'OWNER',
                titleEn: 'Commercial Frontage Land near Jhusi Sangam Approach',
                titleHi: 'झूसी क्षेत्र में मुख्य मार्ग पर व्यावसायिक भूमि',
                descEn: 'SAMPLE LISTING: Suitable for shop, warehouse or guest house subject to municipal/development authority approvals.',
                descHi: 'नमूना विज्ञापन: दुकान, गोदाम या गेस्ट हाउस के लिए उपयुक्त (सरकारी/प्राधिकरण स्वीकृति के अधीन)।',
                landType: 'COMMERCIAL',
                stateId: 'up',
                districtId: 'up-prayagraj',
                tehsilId: 'up-pry-phulpur',
                blockId: 'blk-up-pry-phulpur',
                villageId: 'v-pry-jhusi',
                landmark: 'GT Road Belt, Jhusi (Sample)',
                lat: 25.4362,
                lng: 81.9098,
                areaValue: 18,
                areaUnit: 'dismil',
                areaSqft: 7840.8,
                presetId: 'up-dismil',
                price: 9500000,
                roadWidth: 40,
                facing: 'North',
                wall: 1, water: 1, elec: 1,
                khasra: 'SAMPLE-904', khata: 'SAMPLE-00611',
                status: 'ACTIVE', verif: 'DOCUMENTS_UPLOADED', featured: 1,
                facilities: [
                    { type: 'road', labelEn: 'GT Road Corridor', labelHi: 'जीटी रोड मार्ग', distance: '100 m (Sample)' },
                    { type: 'rail', labelEn: 'Jhusi Railway Station', labelHi: 'झूसी स्टेशन', distance: '1.8 km (Sample)' },
                ],
                photos: ['theme:commercial-land', 'theme:road-access'],
            },
            {
                id: 'prop-sample-6',
                code: 'BHJ-BR-2003',
                sellerId: 'usr-seller-1',
                sellerType: 'OWNER',
                titleEn: 'Peaceful Residential Land near Rajgir Pilkhi Belt',
                titleHi: 'राजगीर पिलखी क्षेत्र में शांत आवासीय भूमि',
                descEn: 'SAMPLE LISTING: Scenic plot near Nalanda-Rajgir road belt, suitable for residence or homestay concept.',
                descHi: 'नमूना विज्ञापन: नालंदा-राजगीर मार्ग के पास आवासीय या होमस्टे के लिए उपयुक्त भूमि।',
                landType: 'RESIDENTIAL',
                stateId: 'br',
                districtId: 'br-nalanda',
                tehsilId: 'br-nal-rajgir',
                blockId: 'blk-br-nal-rajgir',
                villageId: 'v-nal-rajgir-pilkhi',
                landmark: 'Rajgir - Biharsharif Road (Sample)',
                lat: 25.0504,
                lng: 85.4191,
                areaValue: 10,
                areaUnit: 'dismil',
                areaSqft: 4356,
                presetId: 'br-dismil',
                price: 1850000,
                roadWidth: 18,
                facing: 'East',
                wall: 0, water: 1, elec: 1,
                khasra: 'SAMPLE-311', khata: 'SAMPLE-00105',
                status: 'ACTIVE', verif: 'SELF_DECLARED', featured: 1,
                facilities: [
                    { type: 'road', labelEn: 'State Highway', labelHi: 'राज्य राजमार्ग', distance: '600 m (Sample)' },
                    { type: 'market', labelEn: 'Rajgir Market', labelHi: 'राजगीर बाज़ार', distance: '4.0 km (Sample)' },
                ],
                photos: ['theme:farmland-green', 'theme:residential-plot'],
            },
            {
                id: 'prop-sample-7',
                code: 'BHJ-UP-1004',
                sellerId: 'usr-agent-1',
                sellerType: 'AGENT',
                titleEn: 'Farm Plot in Sohawal Khas, Ayodhya District',
                titleHi: 'अयोध्या के सोहावल खास में फार्म प्लॉट',
                descEn: 'SAMPLE LISTING: Quiet rural belt west of Ayodhya Sadar. Verify records on UP Bhulekh.',
                descHi: 'नमूना विज्ञापन: अयोध्या सदर से पश्चिम शांत ग्रामीण क्षेत्र। यूपी भूलेख पर अभिलेख जाँचें।',
                landType: 'PLOT',
                stateId: 'up',
                districtId: 'up-ayodhya',
                tehsilId: 'up-ayo-sohawal',
                blockId: 'blk-up-ayo-sohawal',
                villageId: 'v-ayo-sohawal-khas',
                landmark: 'Near Sohawal Block Road (Sample)',
                lat: 26.7691,
                lng: 82.0122,
                areaValue: 4,
                areaUnit: 'biswa',
                areaSqft: 5445,
                presetId: 'up-biswa',
                price: 3400000,
                roadWidth: 20,
                facing: 'West',
                wall: 1, water: 1, elec: 1,
                khasra: 'SAMPLE-612', khata: 'SAMPLE-00320',
                status: 'ACTIVE', verif: 'SELF_DECLARED', featured: 0,
                facilities: [
                    { type: 'road', labelEn: 'Ayodhya Highway Belt', labelHi: 'अयोध्या हाईवे मार्ग', distance: '1.2 km (Sample)' },
                ],
                photos: ['theme:residential-plot', 'theme:boundary-wall'],
            },
            {
                id: 'prop-sample-8',
                code: 'BHJ-UP-1005',
                sellerId: 'usr-seller-1',
                sellerType: 'OWNER',
                titleEn: 'Agricultural Holding near Jewar Bangar (Pending Review)',
                titleHi: 'जेवर बांगर के पास कृषि भूमि (समीक्षाधीन नमूना)',
                descEn: 'SAMPLE PENDING LISTING: Demonstrates admin moderation queue. Western UP Kachcha Bigha preset applied.',
                descHi: 'नमूना समीक्षाधीन विज्ञापन: एडमिन मॉडरेशन प्रक्रिया के लिए। इसमें पश्चिमी यूपी का कच्चा बीघा मानक लगा है।',
                landType: 'AGRICULTURAL',
                stateId: 'up',
                districtId: 'up-gbn',
                tehsilId: 'up-gbn-jewar',
                blockId: 'blk-up-gbn-jewar',
                villageId: 'v-gbn-tappal',
                landmark: 'Jewar Rural Belt (Sample)',
                lat: 28.1298,
                lng: 77.5594,
                areaValue: 2,
                areaUnit: 'bigha',
                areaSqft: 18150,
                presetId: 'up-gbn-bigha',
                price: 6800000,
                roadWidth: 18,
                facing: 'North',
                wall: 0, water: 1, elec: 1,
                khasra: 'SAMPLE-77', khata: 'SAMPLE-00019',
                status: 'PENDING_REVIEW', verif: 'DOCUMENTS_UPLOADED', featured: 0,
                facilities: [{ type: 'road', labelEn: 'Rural Link Road', labelHi: 'ग्रामीण संपर्क मार्ग', distance: '250 m (Sample)' }],
                photos: ['theme:farmland-green'],
            },
            {
                id: 'prop-sample-9',
                code: 'BHJ-BR-2004',
                sellerId: 'usr-agent-1',
                sellerType: 'AGENT',
                titleEn: 'Investment Plot in Bakrour, Bodh Gaya Anchal',
                titleHi: 'बोधगया अंचल के बकरौर में आवासीय प्लॉट',
                descEn: 'SAMPLE LISTING: Well-positioned sample plot near heritage belt in Gaya district.',
                descHi: 'नमूना विज्ञापन: गया जिले के बोधगया बकरौर क्षेत्र में आवासीय प्लॉट।',
                landType: 'RESIDENTIAL',
                stateId: 'br',
                districtId: 'br-gaya',
                tehsilId: 'br-gay-bodhgaya',
                blockId: 'blk-br-gay-bodhgaya',
                villageId: 'v-gay-bodhgaya-bakrour',
                landmark: 'Near Bakrour Road (Sample)',
                lat: 24.7012,
                lng: 85.0056,
                areaValue: 2.5,
                areaUnit: 'kattha',
                areaSqft: 3403.13,
                presetId: 'br-kattha',
                price: 2650000,
                roadWidth: 20,
                facing: 'East',
                wall: 0, water: 1, elec: 1,
                khasra: 'SAMPLE-409', khata: 'SAMPLE-00222',
                status: 'ACTIVE', verif: 'SELF_DECLARED', featured: 0,
                facilities: [
                    { type: 'road', labelEn: 'Bodh Gaya Main Road', labelHi: 'बोधगया मुख्य सड़क', distance: '700 m (Sample)' },
                    { type: 'school', labelEn: 'University Area', labelHi: 'विश्वविद्यालय क्षेत्र', distance: '3.5 km (Sample)' },
                ],
                photos: ['theme:highway-plot'],
            },
        ];
        for (const p of samples) {
            insProp.run(p.id, p.code, p.sellerId, p.sellerType, p.titleEn, p.titleHi, p.descEn, p.descHi, p.landType, p.stateId, p.districtId, p.tehsilId, p.blockId, p.villageId, p.landmark, p.lat, p.lng, 'NONE', p.areaValue, p.areaUnit, p.areaSqft, p.presetId, p.price, 1, p.roadWidth, p.facing, p.wall, p.water, p.elec, p.khasra, p.khata, p.status, p.verif, p.status === 'ACTIVE' ? 'Sample listing approved for MVP demo display.' : null, p.featured, JSON.stringify(p.photos), JSON.stringify(p.facilities));
        }
        // Seed sample reverse buyer requirements
        const insReq = db.prepare(`
      INSERT INTO buyer_requirements (id, buyer_id, title, state_id, district_id, preferred_area_note, land_type, budget_min_inr, budget_max_inr, min_area_value, area_unit, purpose, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'OPEN')
    `);
        insReq.run('req-sample-1', 'usr-buyer-1', 'लखनऊ गोसाईंगंज/मोहनलालगंज में घर के लिए 2 बिस्वा प्लॉट चाहिए', 'up', 'up-lucknow', 'Sultanpur Road belt', 'RESIDENTIAL', 1200000, 2500000, 2, 'biswa', 'Family house construction');
        insReq.run('req-sample-2', 'usr-buyer-1', 'पटना दानापुर या बिहटा क्षेत्र में 3 कट्ठा प्लॉट की आवश्यकता', 'br', 'br-patna', 'Near main link road', 'PLOT', 2500000, 5000000, 3, 'kattha', 'Long-term residence & small shop');
        // Seed sample auctions (clearly labeled Demo!)
        const insAuc = db.prepare(`
      INSERT INTO auctions (id, property_id, title_en, title_hi, state_id, district_id, base_price_inr, current_bid_inr, min_increment_inr, emd_amount_inr, starts_at, ends_at, legal_workflow_note, status, is_sample_demo)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
        const now = Date.now();
        insAuc.run('auc-sample-1', 'prop-sample-5', 'DEMO AUCTION: Commercial Corner Plot, Jhusi (Sample)', 'डेमो नीलामी: व्यावसायिक कॉर्नर प्लॉट, झूसी (नमूना)', 'up', 'up-prayagraj', 8500000, 8750000, 250000, 500000, new Date(now - 3600 * 1000 * 12).toISOString(), new Date(now + 3600 * 1000 * 72).toISOString(), 'DEMO WORKFLOW ONLY: Live real-estate auctions in India require prior title diligence, statutory public notice, KYC/EMD escrow, and legal review. No real funds are charged here.', 'LIVE');
        insAuc.run('auc-sample-2', 'prop-sample-3', 'DEMO AUCTION: Mixed-Use Plot, Bihta Amhara Belt (Sample)', 'डेमो नीलामी: बिहटा अम्हारा क्षेत्र प्लॉट (नमूना)', 'br', 'br-patna', 4800000, 4800000, 100000, 250000, new Date(now + 3600 * 1000 * 24).toISOString(), new Date(now + 3600 * 1000 * 120).toISOString(), 'DEMO WORKFLOW ONLY: Independent advocate review and registered sale deed rules apply before any final transfer.', 'UPCOMING');
        // Seed sample notification & audit log
        db.prepare(`
      INSERT INTO notifications (id, user_id, title_en, title_hi, body_en, body_hi, kind, link)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run('notif-1', 'usr-seller-1', 'Welcome to BhuJagat (Demo Account)', 'भूजगत में आपका स्वागत है (डेमो खाता)', 'Your sample listings are visible with clear Sample Data labels. Remember to verify Khasra/Khatauni on official portals.', 'आपके नमूना विज्ञापन स्पष्ट लेबल के साथ दिख रहे हैं। खसरा/खतौनी की पुष्टि आधिकारिक पोर्टल पर अवश्य करें।', 'SYSTEM', '/dashboard');
        db.prepare(`
      INSERT INTO audit_logs (id, actor_id, actor_role, action, target_type, target_id, metadata_json)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), 'usr-admin-1', 'ADMIN', 'SYSTEM_SEED', 'DATABASE', 'initial', JSON.stringify({ note: 'Seeded clearly-labeled UP & Bihar sample data' }));
    }
    // Ensure every district in UP & Bihar has at least 1 sample land listing so no district feels empty
    const insAutoProp = db.prepare(`
    INSERT OR IGNORE INTO properties (
      id, code, seller_id, seller_type, title_en, title_hi, description_en, description_hi,
      land_type, state_id, district_id, tehsil_id, block_id, village_id, landmark,
      lat, lng, boundary_source, area_value, area_unit, area_sqft_approx, conversion_preset_id,
      price_inr, is_negotiable, road_width_ft, facing, has_boundary_wall, has_water, has_electricity,
      ownership_declared, status, verification_level, moderation_note, is_sample_data, is_featured,
      photos_json, nearby_facilities_json
    ) VALUES (?, ?, 'usr-seller-1', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NONE', ?, ?, ?, ?, ?, 1, ?, ?, ?, 1, 1, 1, 'ACTIVE', 'SELF_DECLARED', 'Sample demo listing', 1, 0, ?, ?)
  `);
    const allDistricts = db.prepare('SELECT id, state_id, name_en, name_hi FROM districts').all();
    const landCycle = [
        { type: 'AGRICULTURAL', photo: 'theme:farmland-green', hiLabel: 'समतल उपजाऊ कृषि भूमि', enLabel: 'Fertile Agricultural Land', unitUp: 'bigha', unitBr: 'kattha', area: 2, price: 2400000, road: 16, wall: 0 },
        { type: 'RESIDENTIAL', photo: 'theme:residential-plot', hiLabel: 'घर के लिए आवासीय प्लॉट', enLabel: 'Residential Home Plot', unitUp: 'biswa', unitBr: 'kattha', area: 2.5, price: 1950000, road: 20, wall: 1 },
        { type: 'PLOT', photo: 'theme:highway-plot', hiLabel: 'मुख्य संपर्क मार्ग पर प्लॉट', enLabel: 'Main Link Road Plot', unitUp: 'dismil', unitBr: 'dismil', area: 12, price: 3200000, road: 24, wall: 1 },
        { type: 'COMMERCIAL', photo: 'theme:commercial-land', hiLabel: 'बाज़ार रोड पर व्यावसायिक भूमि', enLabel: 'Commercial Frontage Land', unitUp: 'dismil', unitBr: 'kattha', area: 4, price: 4800000, road: 30, wall: 1 },
    ];
    allDistricts.forEach((dist, idx) => {
        const existing = db.prepare("SELECT COUNT(*) as c FROM properties WHERE district_id = ? AND status = 'ACTIVE'").get(dist.id);
        if (existing.c > 0)
            return;
        const vil = db.prepare('SELECT id, tehsil_id, block_id, name_en, name_hi, lat, lng FROM villages WHERE district_id = ? LIMIT 1').get(dist.id);
        if (!vil)
            return;
        const c = landCycle[idx % landCycle.length];
        const unit = dist.state_id === 'up' ? c.unitUp : c.unitBr;
        const factor = unit === 'bigha' ? 27225 : unit === 'dismil' ? 435.6 : 1361.25;
        const sqft = Number((c.area * factor).toFixed(2));
        const code = `BHJ-${dist.state_id.toUpperCase()}-${3100 + idx}`;
        const presetId = `${dist.state_id}-${unit}`;
        insAutoProp.run(`prop-auto-${dist.id}`, code, idx % 2 === 0 ? 'OWNER' : 'AGENT', `${c.enLabel} in ${vil.name_en}, ${dist.name_en}`, `${dist.name_hi} (${vil.name_hi}) में ${c.hiLabel}`, `Sample listing in ${vil.name_en}, ${dist.name_en}. Verify official Khasra/Khatauni/Jamabandi before any payment.`, `नमूना विज्ञापन: ${vil.name_hi}, ${dist.name_hi}। किसी भी सौदे से पहले आधिकारिक खतौनी/जमाबंदी अवश्य जाँचें।`, c.type, dist.state_id, dist.id, vil.tehsil_id, vil.block_id, vil.id, `Near ${vil.name_en} Main Road (Sample)`, vil.lat, vil.lng, c.area, unit, sqft, presetId, c.price + (idx % 5) * 350000, c.road, idx % 2 === 0 ? 'East' : 'North', c.wall, JSON.stringify([c.photo, 'theme:road-access']), JSON.stringify([
            { type: 'road', labelEn: 'Village Link Road', labelHi: 'संपर्क सड़क', distance: '180 m (Sample)' },
            { type: 'market', labelEn: 'Local Bazaar', labelHi: 'स्थानीय बाज़ार', distance: '2.4 km (Sample)' },
        ]));
    });
}
//# sourceMappingURL=database.js.map