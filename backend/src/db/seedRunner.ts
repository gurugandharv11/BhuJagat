import { getDb } from './database.js';

const db = getDb();
const states = (db.prepare('SELECT COUNT(*) as c FROM states').get() as { c: number }).c;
const districts = (db.prepare('SELECT COUNT(*) as c FROM districts').get() as { c: number }).c;
const villages = (db.prepare('SELECT COUNT(*) as c FROM villages').get() as { c: number }).c;
const properties = (db.prepare('SELECT COUNT(*) as c FROM properties').get() as { c: number }).c;

console.log(`Seed verified: ${states} states, ${districts} districts, ${villages} villages/mauzas, ${properties} sample listings.`);
