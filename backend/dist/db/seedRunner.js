import { getDb } from './database.js';
const db = getDb();
const states = db.prepare('SELECT COUNT(*) as c FROM states').get().c;
const districts = db.prepare('SELECT COUNT(*) as c FROM districts').get().c;
const villages = db.prepare('SELECT COUNT(*) as c FROM villages').get().c;
const properties = db.prepare('SELECT COUNT(*) as c FROM properties').get().c;
console.log(`Seed verified: ${states} states, ${districts} districts, ${villages} villages/mauzas, ${properties} sample listings.`);
//# sourceMappingURL=seedRunner.js.map