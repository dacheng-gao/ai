#!/usr/bin/env node

import {
  existsSync,
  lstatSync,
  readdirSync,
  readlinkSync,
  symlinkSync,
  unlinkSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const HOME = homedir();
const AGENTS_DIR = join(HOME, '.agents');
const AGENTS_SKILLS_DIR = join(AGENTS_DIR, 'skills');
const AGY_CONFIG_DIR = join(HOME, '.gemini', 'config');
const AGY_SKILLS_DIR = join(AGY_CONFIG_DIR, 'skills');

const sync = process.argv.includes('--sync');

function checkOrSyncLink(linkPath, expectedTarget) {
  let current = null;
  let exists = false;
  let isSymlink = false;
  try {
    const st = lstatSync(linkPath);
    exists = true;
    isSymlink = st.isSymbolicLink();
    if (isSymlink) current = readlinkSync(linkPath);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }

  if (isSymlink && current === expectedTarget) {
    return { status: 'ok', linkPath, expectedTarget };
  }

  if (!sync) {
    return {
      status: 'drift',
      linkPath,
      expectedTarget,
      actual: exists ? (isSymlink ? current : '<non-symlink>') : '<missing>',
    };
  }

  if (exists && !isSymlink) {
    throw new Error(`Refusing to overwrite non-symlink: ${linkPath}`);
  }
  if (isSymlink) unlinkSync(linkPath);
  symlinkSync(expectedTarget, linkPath);
  return { status: 'fixed', linkPath, expectedTarget };
}

function main() {
  const issues = [];
  const fixed = [];

  const links = [
    [join(AGENTS_DIR, 'AGENTS.md'), join(REPO_ROOT, 'rules', 'AGENTS.md')],
    [join(AGY_CONFIG_DIR, 'AGENTS.md'), join(AGENTS_DIR, 'AGENTS.md')],
  ];

  const repoSkillsDir = join(REPO_ROOT, '.agents', 'skills');
  for (const name of readdirSync(repoSkillsDir).sort()) {
    const skillDir = join(repoSkillsDir, name);
    if (!existsSync(join(skillDir, 'SKILL.md'))) continue;
    links.push([join(AGENTS_SKILLS_DIR, name), skillDir]);
  }

  for (const [linkPath, target] of links) {
    const res = checkOrSyncLink(linkPath, target);
    if (res.status === 'drift') issues.push(`DRIFT ${res.linkPath} (actual: ${res.actual}, expected: ${res.expectedTarget})`);
    if (res.status === 'fixed') fixed.push(`FIXED ${res.linkPath} -> ${res.expectedTarget}`);
  }

  // Flag broken symlinks in ~/.agents/skills and duplicate symlinks in ~/.gemini/config/skills
  for (const dir of [AGENTS_SKILLS_DIR, AGY_SKILLS_DIR]) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).sort()) {
      const p = join(dir, name);
      const st = lstatSync(p);
      if (st.isSymbolicLink() && !existsSync(p)) {
        issues.push(`BROKEN ${p} -> ${readlinkSync(p)}`);
      }
      if (dir === AGY_SKILLS_DIR && existsSync(join(AGENTS_SKILLS_DIR, name))) {
        issues.push(`DUPLICATE ${p} (already exists in ${AGENTS_SKILLS_DIR})`);
      }
    }
  }

  console.log(`Checked ${links.length} SSOT symlinks (mode=${sync ? 'sync' : 'check'}).`);
  for (const line of fixed) console.log(line);
  if (issues.length > 0) {
    for (const line of issues) console.log(line);
    process.exitCode = 1;
  } else {
    console.log('All SSOT symlinks clean (0 drift, 0 broken, 0 duplicates).');
  }
}

main();
