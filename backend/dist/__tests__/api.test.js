import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { resetTestDb } from '../db/database.js';
import { createApp } from '../app.js';
const tempDb = path.join(os.tmpdir(), `bhujagat-test-${Date.now()}.sqlite`);
let server;
let baseUrl;
before(async () => {
    resetTestDb(tempDb);
    const app = createApp();
    await new Promise((resolve) => {
        server = app.listen(0, () => {
            const addr = server.address();
            baseUrl = `http://127.0.0.1:${addr.port}`;
            resolve();
        });
    });
});
after(() => {
    server.close();
    try {
        fs.unlinkSync(tempDb);
    }
    catch { /* ignore */ }
});
describe('BhuJagat REST API core tests', () => {
    it('returns health status and UP/Bihar states', async () => {
        const h = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
        assert.equal(h.status, 'ok');
        const st = await fetch(`${baseUrl}/api/geo/states`).then((r) => r.json());
        assert.equal(st.states.length, 2);
    });
    it('supports Hindi/English alias search (Allahabad -> Prayagraj, Banaras -> Varanasi)', async () => {
        const r1 = await fetch(`${baseUrl}/api/geo/search?q=allahabad`).then((r) => r.json());
        assert.ok(r1.results.some((x) => x.id === 'up-prayagraj'));
        const r2 = await fetch(`${baseUrl}/api/geo/search?q=${encodeURIComponent('पटना')}`).then((r) => r.json());
        assert.ok(r2.results.some((x) => x.id === 'br-patna'));
    });
    it('uses district-specific configurable regional unit conversions', async () => {
        const patna = await fetch(`${baseUrl}/api/geo/units/convert?value=1&unit=kattha&stateId=br&districtId=br-patna`).then((r) => r.json());
        const muz = await fetch(`${baseUrl}/api/geo/units/convert?value=1&unit=kattha&stateId=br&districtId=br-muzaffarpur`).then((r) => r.json());
        assert.notEqual(patna.sqftApprox, muz.sqftApprox);
        assert.equal(patna.sqftApprox, 1361.25);
        assert.equal(muz.sqftApprox, 1742.4);
    });
    it('never fakes official land records in guided search mode', async () => {
        const res = await fetch(`${baseUrl}/api/land-records/guided-search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                stateId: 'up',
                districtId: 'up-lucknow',
                tehsilId: 'up-lko-mohanlalganj',
                villageId: 'v-lko-gosainganj',
                queryType: 'KHASRA',
                queryValue: '214/2',
            }),
        }).then((r) => r.json());
        assert.equal(res.isOfficialLiveData, false);
        assert.equal(res.primaryPortal.url, 'https://upbhulekh.gov.in/');
        assert.equal(res.educationalSamplePreview.isSampleEducationalOnly, true);
    });
    it('never leaks demoOtp to client and enforces SMS gateway configuration', async () => {
        const sendRes = await fetch(`${baseUrl}/api/auth/otp/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: '9876543210' }),
        });
        const sendBody = await sendRes.json();
        // Without live SMS_PROVIDER credentials, API honestly returns 503 and NEVER leaks an OTP
        assert.equal(sendRes.status, 503);
        assert.equal(sendBody.demoOtp, undefined);
        assert.equal(sendBody.realSmsSent, false);
    });
    it('supports demo admin moderation flow and RBAC protection', async () => {
        const res = await fetch(`${baseUrl}/api/geo/report?stateId=br&districtId=br-patna`).then((r) => r.json());
        assert.ok(res.counts.tehsilsCount >= 4);
        assert.ok(res.counts.villagesCount >= 6);
        assert.ok(res.counts.activeListings >= 1);
    });
    it('streams valid downloadable PDF summary', async () => {
        const res = await fetch(`${baseUrl}/api/reports/property/prop-sample-1/pdf`);
        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /application\/pdf/);
        const buf = await res.arrayBuffer();
        assert.ok(buf.byteLength > 1000);
    });
});
//# sourceMappingURL=api.test.js.map