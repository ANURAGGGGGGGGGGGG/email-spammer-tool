import fs from "node:fs";
import path from "node:path";
import { promises as fsp } from "node:fs";

const DATA_DIR = path.join(process.cwd(), "data");
const TESTS_FILE = path.join(DATA_DIR, "tests.json");

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(TESTS_FILE)) {
    fs.writeFileSync(TESTS_FILE, JSON.stringify({ tests: [] }, null, 2));
  }
}

export async function readTests() {
  ensureDataFile();
  const buf = await fsp.readFile(TESTS_FILE);
  return JSON.parse(buf.toString());
}

export async function writeTests(data) {
  ensureDataFile();
  await fsp.writeFile(TESTS_FILE, JSON.stringify(data, null, 2));
}

export async function addTest(test) {
  const db = await readTests();
  db.tests.push(test);
  await writeTests(db);
  return test;
}

export async function updateTest(id, update) {
  const db = await readTests();
  const idx = db.tests.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  db.tests[idx] = { ...db.tests[idx], ...update };
  await writeTests(db);
  return db.tests[idx];
}

export async function getTest(id) {
  const db = await readTests();
  return db.tests.find((t) => t.id === id) || null;
}