import { env } from '../config/env.js';
export function getOfficialPortals() {
    return [
        {
            id: 'up-bhulekh',
            stateId: 'up',
            nameEn: 'UP Bhulekh (Khatauni / RoR)',
            nameHi: 'यूपी भूलेख (खतौनी / अधिकार अभिलेख)',
            purposeEn: 'View Khasra, Gata, Khatauni and tenure-holder details directly from Uttar Pradesh Revenue Department.',
            purposeHi: 'उत्तर प्रदेश राजस्व परिषद के आधिकारिक पोर्टल पर खसरा, गाटा और खतौनी की जाँच करें।',
            url: 'https://upbhulekh.gov.in/',
            apiConnected: env.UP_BHULEKH_API_ENABLED,
            integrationMode: env.UP_BHULEKH_API_ENABLED ? 'OFFICIAL_API' : 'GUIDED_REDIRECT',
            statusNoteEn: env.UP_BHULEKH_API_ENABLED
                ? 'Authorized API enabled.'
                : 'Guided Search & Official Portal Redirect — direct API unavailable; no scraping performed.',
            statusNoteHi: env.UP_BHULEKH_API_ENABLED
                ? 'अधिकृत एपीआई सक्रिय है।'
                : 'गाइडेड सर्च और आधिकारिक पोर्टल लिंक — सीधा एपीआई उपलब्ध नहीं; अनधिकृत डेटा संग्रह नहीं किया जाता।',
            stepsEn: [
                'Click "Open Official Portal" to visit upbhulekh.gov.in.',
                'Select "Real Time Khatauni" or "Khatauni (Adhikar Abhilekh)".',
                'Choose your District, Tehsil and Village from the prepared summary.',
                'Enter Khasra/Gata or Khata number and complete portal CAPTCHA manually.',
            ],
            stepsHi: [
                '"आधिकारिक पोर्टल खोलें" पर क्लिक करके upbhulekh.gov.in पर जाएँ।',
                '"रियल टाइम खतौनी" या "खतौनी (अधिकार अभिलेख)" चुनें।',
                'नीचे तैयार विवरण से जिला, तहसील और ग्राम चुनें।',
                'खसरा/गाटा या खाता संख्या भरें और पोर्टल पर दिया गया कोड (CAPTCHA) स्वयं भरें।',
            ],
        },
        {
            id: 'up-bhunaksha',
            stateId: 'up',
            nameEn: 'UP Bhu-Naksha (Cadastral Map)',
            nameHi: 'यूपी भू-नक्शा (गाटा मानचित्र)',
            purposeEn: 'Inspect official village cadastral parcel maps (Shajra) and plot boundaries for Uttar Pradesh.',
            purposeHi: 'उत्तर प्रदेश के गाँव का आधिकारिक शजरा / भू-नक्शा और गाटा सीमाएँ देखें।',
            url: 'https://upbhunaksha.gov.in/',
            apiConnected: env.UP_BHUNAKSHA_API_ENABLED,
            integrationMode: env.UP_BHUNAKSHA_API_ENABLED ? 'OFFICIAL_API' : 'GUIDED_REDIRECT',
            statusNoteEn: env.UP_BHUNAKSHA_API_ENABLED
                ? 'Authorized GIS layer enabled.'
                : 'Official Portal Redirect — parcel boundaries shown only when authorized map data is connected.',
            statusNoteHi: env.UP_BHUNAKSHA_API_ENABLED
                ? 'अधिकृत मानचित्र परत सक्रिय है।'
                : 'आधिकारिक पोर्टल लिंक — अधिकृत मानचित्र डेटा जुड़े बिना सीमा रेखा का अनुमान नहीं दिखाया जाता।',
            stepsEn: [
                'Open upbhunaksha.gov.in directly.',
                'Select District, Tehsil and Village.',
                'Click the Gata/Plot number on the map to inspect official area details.',
            ],
            stepsHi: [
                'upbhunaksha.gov.in सीधे खोलें।',
                'जिला, तहसील और ग्राम का चयन करें।',
                'मानचित्र पर अपना गाटा/प्लॉट नंबर चुनकर आधिकारिक क्षेत्रफल देखें।',
            ],
        },
        {
            id: 'br-bhumi',
            stateId: 'br',
            nameEn: 'Bihar Bhumi (Jamabandi & Mutation)',
            nameHi: 'बिहार भूमि (जमाबंदी, दाखिल-खारिज एवं परिमार्जन)',
            purposeEn: 'Check Jamabandi Register-II, mutation status (Dakhil-Kharij), Bhulagan and LPC on Bihar official portal.',
            purposeHi: 'बिहार भूमि पोर्टल पर जमाबंदी पंजी-II, दाखिल-खारिज, भू-लगान और एलपीसी की स्थिति देखें।',
            url: 'https://biharbhumi.bihar.gov.in/',
            apiConnected: env.BIHAR_BHUMI_API_ENABLED,
            integrationMode: env.BIHAR_BHUMI_API_ENABLED ? 'OFFICIAL_API' : 'GUIDED_REDIRECT',
            statusNoteEn: env.BIHAR_BHUMI_API_ENABLED
                ? 'Authorized API enabled.'
                : 'Guided Search & Official Portal Redirect — direct API unavailable; no scraping performed.',
            statusNoteHi: env.BIHAR_BHUMI_API_ENABLED
                ? 'अधिकृत एपीआई सक्रिय है।'
                : 'गाइडेड सर्च और आधिकारिक पोर्टल लिंक — सीधा एपीआई उपलब्ध नहीं; अनधिकृत स्क्रैपिंग नहीं की जाती।',
            stepsEn: [
                'Open biharbhumi.bihar.gov.in.',
                'Click "जमाबंदी पंजी देखें" (View Jamabandi Register).',
                'Select District, Anchal, Halka and Mauza.',
                'Search using Khata number, Plot/Khesra number, or Jamabandi number.',
            ],
            stepsHi: [
                'biharbhumi.bihar.gov.in खोलें।',
                '"जमाबंदी पंजी देखें" विकल्प चुनें।',
                'जिला, अंचल, हल्का और मौज़ा का चयन करें।',
                'खाता संख्या, खेसरा/प्लॉट संख्या या जमाबंदी संख्या से खोजें।',
            ],
        },
        {
            id: 'br-bhuabhilekh',
            stateId: 'br',
            nameEn: 'Bihar Bhu-Abhilekh (Archive & RoR)',
            nameHi: 'बिहार भू-अभिलेख (खतियान एवं अभिलेखागार)',
            purposeEn: 'Access archival land records, Khatian copies, and cadastral map services offered by Bihar Revenue Department.',
            purposeHi: 'बिहार राजस्व विभाग के अभिलेखागार से खतियान और भू-अभिलेख सेवाएँ प्राप्त करें।',
            url: 'https://bhuabhilekh.bihar.gov.in/',
            apiConnected: env.BIHAR_BHUABHILEKH_API_ENABLED,
            integrationMode: env.BIHAR_BHUABHILEKH_API_ENABLED ? 'OFFICIAL_API' : 'GUIDED_REDIRECT',
            statusNoteEn: env.BIHAR_BHUABHILEKH_API_ENABLED
                ? 'Authorized API enabled.'
                : 'Official Portal Redirect — digital copies must be requested directly on Bhu-Abhilekh.',
            statusNoteHi: env.BIHAR_BHUABHILEKH_API_ENABLED
                ? 'अधिकृत एपीआई सक्रिय है।'
                : 'आधिकारिक पोर्टल लिंक — डिजिटल प्रमाणित प्रति सीधे भू-अभिलेख पोर्टल से प्राप्त करें।',
            stepsEn: [
                'Open bhuabhilekh.bihar.gov.in.',
                'Register/login on the official Bihar portal if requesting certified copies.',
                'Search by District, Anchal and Mauza details.',
            ],
            stepsHi: [
                'bhuabhilekh.bihar.gov.in खोलें।',
                'प्रमाणित प्रति हेतु आधिकारिक पोर्टल पर लॉग-इन करें।',
                'जिला, अंचल और मौज़ा के अनुसार अभिलेख खोजें।',
            ],
        },
    ];
}
export function buildLandDnaReport(property) {
    const gisEnabled = env.GIS_LAND_DNA_API_ENABLED;
    const roadWidth = property.road_width_ft ? Number(property.road_width_ft) : null;
    const facilities = (() => {
        try {
            return JSON.parse(String(property.nearby_facilities_json || '[]'));
        }
        catch {
            return [];
        }
    })();
    return {
        propertyId: String(property.id),
        propertyCode: String(property.code),
        generatedAt: new Date().toISOString(),
        gisApiConnected: gisEnabled,
        disclaimerEn: 'Land DNA displays only source-backed or seller-declared facts. Fields requiring external satellite/GIS/government feeds are honestly marked "Unavailable" — no scores or risks are guessed.',
        disclaimerHi: 'लैंड डीएनए रिपोर्ट केवल उपलब्ध/घोषित जानकारी दिखाती है। जिन विवरणों के लिए बाहरी सैटेलाइट/सरकारी डेटा चाहिए, उन्हें अनुमान लगाने के बजाय स्पष्ट रूप से "उपलब्ध नहीं" लिखा गया है।',
        sections: [
            {
                key: 'land_use',
                labelEn: 'Declared Land Use',
                labelHi: 'घोषित भूमि उपयोग',
                status: 'AVAILABLE',
                valueEn: String(property.land_type),
                valueHi: String(property.land_type),
                source: property.is_sample_data ? 'Sample Seed Data' : 'Seller-Declared',
                noteEn: 'Verify official land-use / conversion (143 / Nazul / Master Plan) at local authority.',
                noteHi: 'स्थानीय प्राधिकरण/राजस्व अभिलेख से धारा 143 या मास्टर प्लान की पुष्टि करें।',
            },
            {
                key: 'road_connectivity',
                labelEn: 'Road Connectivity',
                labelHi: 'सड़क संपर्क',
                status: roadWidth ? 'AVAILABLE' : 'UNAVAILABLE',
                valueEn: roadWidth ? `${roadWidth} ft declared frontage road` : 'Unavailable (not declared)',
                valueHi: roadWidth ? `${roadWidth} फुट घोषित सड़क` : 'उपलब्ध नहीं (घोषित नहीं किया गया)',
                source: roadWidth ? (property.is_sample_data ? 'Sample Seed Data' : 'User-Provided') : 'Not Provided',
                noteEn: 'Physical inspection recommended before purchase.',
                noteHi: 'खरीद से पहले मौके पर जाकर सड़क की चौड़ाई नापें।',
            },
            {
                key: 'nearby_infrastructure',
                labelEn: 'Nearby Infrastructure',
                labelHi: 'आस-पास की सुविधाएँ',
                status: facilities.length > 0 ? 'AVAILABLE' : 'UNAVAILABLE',
                valueEn: facilities.length > 0 ? `${facilities.length} nearby points listed` : 'Unavailable',
                valueHi: facilities.length > 0 ? `${facilities.length} निकटवर्ती स्थान दर्ज` : 'उपलब्ध नहीं',
                source: facilities.length > 0 ? (property.is_sample_data ? 'Sample Estimates' : 'Seller-Provided') : 'GIS Feed Required',
                noteEn: facilities.map((f) => `${f.labelEn}: ${f.distance}`).join(' | ') || 'Connect Maps/Places API for verified distances.',
                noteHi: facilities.map((f) => `${f.labelHi}: ${f.distance}`).join(' | ') || 'सटीक दूरी हेतु मैप्स एपीआई आवश्यक।',
            },
            {
                key: 'terrain_elevation',
                labelEn: 'Terrain & Elevation (DEM)',
                labelHi: 'भूमि की बनावट एवं ऊँचाई',
                status: 'UNAVAILABLE',
                valueEn: 'Unavailable — External DEM/Satellite GIS API not connected',
                valueHi: 'उपलब्ध नहीं — बाहरी सैटेलाइट/GIS एपीआई अभी जुड़ा नहीं है',
                source: 'Unavailable',
                noteEn: 'No guessed elevation data displayed.',
                noteHi: 'बिना डेटा के कोई अनुमान नहीं दिखाया गया है।',
            },
            {
                key: 'flood_risk',
                labelEn: 'Flood & Waterlogging Risk',
                labelHi: 'बाढ़ एवं जलभराव जोखिम',
                status: 'UNAVAILABLE',
                valueEn: 'Unavailable — Authorized CWC/NDMA/GIS hazard layer required',
                valueHi: 'उपलब्ध नहीं — अधिकृत बाढ़/आपदा मानचित्र डेटा आवश्यक है',
                source: 'Unavailable',
                noteEn: 'Ask local residents and check district disaster records during monsoon.',
                noteHi: 'स्थानीय लोगों व जिला आपदा अभिलेख से बरसात की स्थिति जाँचें।',
            },
            {
                key: 'cadastral_boundary',
                labelEn: 'Official Cadastral Parcel Boundary',
                labelHi: 'आधिकारिक गाटा/खेसरा सीमा नक्शा',
                status: 'UNAVAILABLE',
                valueEn: 'Unavailable — Use UP Bhu-Naksha / Bihar Bhu-Abhilekh portal',
                valueHi: 'उपलब्ध नहीं — यूपी भू-नक्शा / बिहार भू-अभिलेख पर देखें',
                source: 'Official Portal Only',
                noteEn: 'Map marker shows approximate village/locality pin only.',
                noteHi: 'मानचित्र पर केवल अनुमानित स्थान पिन दिखाया गया है।',
            },
            {
                key: 'soil_water_utilities',
                labelEn: 'Utilities (Declared)',
                labelHi: 'बिजली/पानी/बाउंड्री (घोषित)',
                status: 'AVAILABLE',
                valueEn: `Water: ${property.has_water ? 'Yes' : 'No'} | Electricity: ${property.has_electricity ? 'Yes' : 'No'} | Boundary Wall: ${property.has_boundary_wall ? 'Yes' : 'No'}`,
                valueHi: `पानी: ${property.has_water ? 'हाँ' : 'नहीं'} | बिजली: ${property.has_electricity ? 'हाँ' : 'नहीं'} | चारदीवारी: ${property.has_boundary_wall ? 'हाँ' : 'नहीं'}`,
                source: property.is_sample_data ? 'Sample Seed Data' : 'Seller-Declared',
                noteEn: 'Verify active meter/connection physically.',
                noteHi: 'मौके पर कनेक्शन की वास्तविक स्थिति जाँचें।',
            },
        ],
    };
}
//# sourceMappingURL=landServices.js.map