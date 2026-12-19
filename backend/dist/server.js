import { env } from './config/env.js';
import { createApp } from './app.js';
const app = createApp();
app.listen(env.PORT, () => {
    console.log(`✅ BhuJagat API running at http://localhost:${env.PORT}`);
    console.log(`   SMS OTP provider: ${env.SMS_PROVIDER !== 'none' ? `LIVE (${env.SMS_PROVIDER.toUpperCase()})` : 'NOT CONFIGURED (Set SMS_PROVIDER in backend/.env for real phone SMS)'}`);
    console.log(`   Demo OTP fallback: ${env.OTP_DEMO_MODE ? 'ON' : 'OFF'}`);
    console.log(`   UP/Bihar Gov APIs live: ${env.UP_BHULEKH_API_ENABLED || env.BIHAR_BHUMI_API_ENABLED ? 'PARTIAL/ON' : 'OFF (Guided Official Redirect Mode)'}`);
});
//# sourceMappingURL=server.js.map