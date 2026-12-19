import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { getDb } from './db/database.js';
import authRoutes from './routes/auth.js';
import geoRoutes from './routes/geo.js';
import propertiesRoutes from './routes/properties.js';
import landRecordsRoutes from './routes/landRecords.js';
import interactionsRoutes from './routes/interactions.js';
import marketplaceRoutes from './routes/marketplace.js';
import adminRoutes from './routes/admin.js';
import reportsRoutes from './routes/reports.js';
export function createApp() {
    // Initialize DB & seed data on startup
    getDb();
    const app = express();
    app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
    app.use(cors({ origin: [env.FRONTEND_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'], credentials: true }));
    app.use(express.json({ limit: '2mb' }));
    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 400,
        standardHeaders: true,
        legacyHeaders: false,
    });
    app.use('/api', limiter);
    // Public uploaded site photos only (private ownership documents are stored outside public listing responses)
    app.use('/uploads', express.static(env.UPLOAD_DIR));
    app.get('/api/health', (_req, res) => {
        res.json({
            status: 'ok',
            service: 'BhuJagat REST API',
            region: 'Uttar Pradesh & Bihar',
            demoMode: env.OTP_DEMO_MODE,
            timestamp: new Date().toISOString(),
        });
    });
    app.post('/api/future-vision/concept', (req, res) => {
        const plotType = String(req.body?.plotType || 'RURAL_HOME');
        const areaSqft = Math.max(400, Math.min(200000, Number(req.body?.areaSqft || 1500)));
        const facing = String(req.body?.facing || 'East');
        const presets = {
            RURAL_HOME: {
                labelEn: 'Rural Family Home (Concept)',
                labelHi: 'ग्रामीण पारिवारिक घर (परिकल्पना)',
                coverageRatio: 0.55,
                floors: 'G+1 (illustrative)',
                checklistEn: ['Front verandah / open courtyard', 'Cross-ventilation for summer heat', 'Rainwater harvesting recharge pit', 'Check Gram Panchayat / authority setbacks'],
                checklistHi: ['आगे बरामदा और खुला आँगन', 'गर्मी से बचाव के लिए हवादार डिज़ाइन', 'वर्षा जल संचयन गड्ढा', 'ग्राम पंचायत/प्राधिकरण नियमों की जाँच करें'],
            },
            FARMHOUSE: {
                labelEn: 'Farmhouse & Green Retreat (Concept)',
                labelHi: 'फार्महाउस एवं हरित आवास (परिकल्पना)',
                coverageRatio: 0.2,
                floors: 'G (low-density illustrative)',
                checklistEn: ['Keep 75-80% open green/orchard zone', 'Tube-well & drip irrigation corner', 'Solar roof panel readiness', 'Verify agricultural land-use conversion rules (Sec 143 / CLU)'],
                checklistHi: ['75-80% भाग खुला हरा-भरा / बाग़ रखें', 'सिंचाई और बोरवेल हेतु अलग स्थान', 'सोलर पैनल की व्यवस्था', 'कृषि भूमि परिवर्तन नियम (धारा 143) जाँचें'],
            },
            HIGHWAY_SHOP: {
                labelEn: 'Roadside Shop / Commercial Unit (Concept)',
                labelHi: 'सड़क किनारे दुकान / व्यावसायिक भवन (परिकल्पना)',
                coverageRatio: 0.65,
                floors: 'G+1 (illustrative)',
                checklistEn: ['Dedicated customer parking apron', 'Shutter frontage facing road', 'Fire exit & ventilation clearance', 'Confirm commercial land-use approval from authority'],
                checklistHi: ['ग्राहक पार्किंग के लिए सामने खुली जगह', 'मुख्य सड़क की ओर शटर फ्रंट', 'अग्नि सुरक्षा एवं वेंटिलेशन व्यवस्था', 'प्राधिकरण से व्यावसायिक स्वीकृति सुनिश्चित करें'],
            },
            MIXED_BUILDING: {
                labelEn: 'Mixed-Use Residential + Shops (Concept)',
                labelHi: 'मिश्रित भवन (नीचे दुकान + ऊपर आवास)',
                coverageRatio: 0.65,
                floors: 'G+2 (illustrative)',
                checklistEn: ['Ground floor retail bays + separate residential staircase', 'Municipal map approval mandatory', 'Structural engineer soil check before foundation'],
                checklistHi: ['नीचे दुकान व ऊपर आवास हेतु अलग सीढ़ियाँ', 'नगर निकाय/प्राधिकरण से नक्शा पास कराना अनिवार्य', 'नींव से पहले इंजीनियर से मिट्टी परीक्षण कराएँ'],
            },
            ORCHARD: {
                labelEn: 'Fruit Orchard & Storage Shed (Concept)',
                labelHi: 'फलों का बाग़ एवं भंडारण कक्ष (परिकल्पना)',
                coverageRatio: 0.08,
                floors: 'Single shed',
                checklistEn: ['Recommended spacing for Mango/Litchi/Guava trees', 'Perimeter wire fencing', 'Small produce grading & tool room'],
                checklistHi: ['आम/लीची/अमरूद के पेड़ों हेतु उचित दूरी', 'चारों ओर सुरक्षित तारबाड़', 'छोटा भंडारण व औज़ार कक्ष'],
            },
        };
        const preset = presets[plotType] || presets.RURAL_HOME;
        const builtUpFootprint = Math.round(areaSqft * preset.coverageRatio);
        const openSpace = Math.round(areaSqft - builtUpFootprint);
        res.json({
            isAiConceptOnly: true,
            externalImageAiConnected: Boolean(env.AI_FUTURE_VISION_URL),
            plotType,
            facing,
            areaSqft,
            builtUpFootprintSqft: builtUpFootprint,
            openSpaceSqft: openSpace,
            coveragePercent: Math.round(preset.coverageRatio * 100),
            suggestedFloors: preset.floors,
            labelEn: preset.labelEn,
            labelHi: preset.labelHi,
            checklistEn: preset.checklistEn,
            checklistHi: preset.checklistHi,
            disclaimerEn: 'CONCEPTUAL VISUALIZATION ONLY: Not a government-approved building plan, structural drawing, Vastu certification, or construction permission.',
            disclaimerHi: 'केवल वैचारिक परिकल्पना: यह किसी सरकारी प्राधिकरण द्वारा स्वीकृत नक्शा, इंजीनियरिंग ड्राइंग या निर्माण गारंटी नहीं है।',
        });
    });
    app.use('/api/auth', authRoutes);
    app.use('/api/geo', geoRoutes);
    app.use('/api/properties', propertiesRoutes);
    app.use('/api/land-records', landRecordsRoutes);
    app.use('/api', interactionsRoutes);
    app.use('/api', marketplaceRoutes);
    app.use('/api/admin', adminRoutes);
    app.use('/api/reports', reportsRoutes);
    app.use((err, _req, res, _next) => {
        console.error('[BhuJagat API Error]', err.message);
        res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
    });
    return app;
}
//# sourceMappingURL=app.js.map