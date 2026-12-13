/**
 * Safe, idempotent content update for the live portfolio database.
 *
 *   npm run content:update            → preview only (no writes)
 *   npm run content:update -- --apply → apply the changes
 *
 * What it does (append-only — nothing is deleted or overwritten except the two titles):
 *  1. Adds missing skills (React, C#, .NET Core Web API, ADO.NET, SQL, React Native)
 *     and a "Cloud & AI" category (Firebase, AWS, Azure, Claude AI API, OpenAI API).
 *  2. Adds Education & Achievements entries taken from the existing About text
 *     (MCA from CDAC Noida, GeeksForGeeks certification, Employee of the Month, NIMCET rank)
 *     — only if an entry with the same title doesn't exist yet.
 *  3. Sets the profile title and hero subheading to "Full Stack Engineer & Team Lead".
 *  4. Adds React and .NET Core to the hero tech highlights if missing.
 *
 * Running it twice changes nothing the second time.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const SkillCategory = require('../models/SkillCategory');
const Credential = require('../models/Credential');
const Profile = require('../models/Profile');
const Hero = require('../models/Hero');

const APPLY = process.argv.includes('--apply');
const NEW_TITLE = 'Full Stack Engineer & Team Lead';

// skills to add per existing category name (matched case-insensitively)
const SKILL_ADDITIONS = {
  Frontend: ['React'],
  Backend: ['C#', '.NET Core Web API', 'ADO.NET'],
  Database: ['SQL'],
  'Mobile & Cross-Platform': ['React Native'],
};

const NEW_CATEGORIES = [
  { name: 'Cloud & AI', icon: 'bi-cloud-check', skills: ['Firebase', 'AWS', 'Azure', 'Claude AI API', 'OpenAI API'] },
];

// Facts already stated in the portfolio's About section
const CREDENTIALS = [
  { type: 'education', title: 'Master of Computer Applications (MCA)', institution: 'CDAC, Noida', location: 'Noida, India', score: '9.0 CGPA', icon: 'bi-mortarboard' },
  { type: 'certification', title: 'Front-end Development', institution: 'GeeksForGeeks', icon: 'bi-patch-check' },
  { type: 'achievement', title: 'Employee of the Month', icon: 'bi-trophy' },
  { type: 'achievement', title: 'NIMCET Rank 1,778', institution: 'NIMCET', score: 'Rank 1,778 / 45,000', icon: 'bi-trophy' },
];

const HERO_HIGHLIGHTS = ['React', '.NET Core'];

const lc = (s) => (s || '').trim().toLowerCase();
const log = (...a) => console.log(...a);

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set (check backend/.env)');
  await mongoose.connect(process.env.MONGODB_URI);
  log(`\nConnected to ${mongoose.connection.host} — ${APPLY ? 'APPLYING changes' : 'PREVIEW only (add --apply to write)'}\n`);
  let changes = 0;

  // 1. Skills
  const categories = await SkillCategory.find();
  for (const [catName, names] of Object.entries(SKILL_ADDITIONS)) {
    const cat = categories.find((c) => lc(c.name) === lc(catName));
    if (!cat) { log(`  ! Skill category "${catName}" not found — skipped`); continue; }
    const missing = names.filter((n) => !cat.skills.some((s) => lc(s.name) === lc(n)));
    if (!missing.length) continue;
    log(`  + Skills → ${cat.name}: ${missing.join(', ')}`);
    changes += missing.length;
    if (APPLY) {
      missing.forEach((name) => cat.skills.push({ name }));
      await cat.save();
    }
  }
  for (const nc of NEW_CATEGORIES) {
    const existing = categories.find((c) => lc(c.name) === lc(nc.name));
    if (existing) {
      const missing = nc.skills.filter((n) => !existing.skills.some((s) => lc(s.name) === lc(n)));
      if (!missing.length) continue;
      log(`  + Skills → ${existing.name}: ${missing.join(', ')}`);
      changes += missing.length;
      if (APPLY) { missing.forEach((name) => existing.skills.push({ name })); await existing.save(); }
    } else {
      log(`  + New skill category "${nc.name}": ${nc.skills.join(', ')}`);
      changes += 1;
      if (APPLY) {
        await SkillCategory.create({
          name: nc.name, icon: nc.icon, displayOrder: categories.length,
          skills: nc.skills.map((name) => ({ name })),
        });
      }
    }
  }

  // 2. Education & achievements
  const creds = await Credential.find();
  let order = creds.length;
  for (const c of CREDENTIALS) {
    if (creds.some((x) => lc(x.title) === lc(c.title))) continue;
    log(`  + ${c.type}: ${c.title}${c.institution ? ` — ${c.institution}` : ''}${c.score ? ` (${c.score})` : ''}`);
    changes += 1;
    if (APPLY) await Credential.create({ ...c, displayOrder: order++ });
  }

  // 3. Titles
  const profile = await Profile.findOne();
  if (profile && profile.title !== NEW_TITLE) {
    log(`  ~ Profile title: "${profile.title}" → "${NEW_TITLE}"`);
    changes += 1;
    if (APPLY) { profile.title = NEW_TITLE; await profile.save(); }
  }
  const hero = await Hero.findOne();
  if (hero && hero.subheading !== NEW_TITLE) {
    log(`  ~ Hero subheading: "${hero.subheading}" → "${NEW_TITLE}"`);
    changes += 1;
    if (APPLY) hero.subheading = NEW_TITLE;
  }
  // 4. Hero tech highlights
  if (hero) {
    const missing = HERO_HIGHLIGHTS.filter((t) => !(hero.techHighlights || []).some((h) => lc(h) === lc(t)));
    if (missing.length) {
      log(`  + Hero tech highlights: ${missing.join(', ')}`);
      changes += missing.length;
      if (APPLY) hero.techHighlights = [...(hero.techHighlights || []), ...missing];
    }
    if (APPLY && hero.isModified()) await hero.save();
  }

  log(`\n${changes ? `${changes} change(s) ${APPLY ? 'applied' : 'pending'}.` : 'Everything is already up to date.'}\n`);
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error('Content update failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
