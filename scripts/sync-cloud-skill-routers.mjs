#!/usr/bin/env node

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const REPO_SKILLS_DIR = join(REPO_ROOT, '.agents', 'skills');

const AWS_EXACT = new Set(['amazon-bedrock', 'launch-with-aws', 'signing-in-to-aws']);
const AZURE_EXACT = new Set([
  'airunway-aks-setup',
  'appinsights-instrumentation',
  'foundry-iq',
  'microsoft-foundry',
  'python-appservice-deploy',
]);

const ROUTER_CONFIGS = {
  aws: {
    skillName: 'aws-cloud',
    title: 'AWS Cloud Skill Router',
    displayName: 'AWS Cloud Router',
    shortDescription: 'Route AWS tasks to the right installed AWS skill on demand',
    defaultPrompt:
      'Use $aws-cloud to pick the matching AWS child skill and follow its instructions.',
    buildDescription(count) {
      return (
        `On-demand router for ${count} installed AWS skills: IAM, CDK, CloudFormation, EC2, ` +
        'EKS/ECS/Fargate, Lambda/Serverless, RDS/Aurora/DynamoDB, S3/EFS/EBS, VPC/CloudFront/Route 53, ' +
        'Bedrock, SageMaker, SQS/SNS/EventBridge, Security/Observability, Billing/Cost, AWS SDKs ' +
        '(JS/Python/Swift), and `aws login`. Load this skill first for any AWS task, then read the ' +
        'matching child skill.'
      );
    },
  },
  azure: {
    skillName: 'azure-cloud',
    title: 'Azure Cloud Skill Router',
    displayName: 'Azure Cloud Router',
    shortDescription: 'Route Azure tasks to the right installed Azure skill on demand',
    defaultPrompt:
      'Use $azure-cloud to pick the matching Azure child skill and follow its instructions.',
    buildDescription(count) {
      return (
        `On-demand router for ${count} installed Azure skills: AKS, App Service, Container Apps, ` +
        'Functions, VMs/VMSS, Storage, Kusto/KQL/IRQL, Azure AI/Foundry/AI Gateway, Entra ID/Agent ID, ' +
        'Event Hubs/Service Bus, Diagnostics/Compliance/Reliability, Cost/Quotas, azd/Bicep/Terraform, ' +
        'and cloud migration. Load this skill first for any Azure task, then read the matching child skill.'
      );
    },
  },
};

function parseArgs(argv) {
  const opts = {
    skillsDir: join(homedir(), '.agents', 'skills'),
    libraryDir: join(homedir(), '.agents', 'skills-library'),
    skillsJsonPath: join(homedir(), '.gemini', 'config', 'skills.json'),
    syncGlobal: false,
    checkOnly: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--sync-global') {
      opts.syncGlobal = true;
    } else if (arg === '--check') {
      opts.checkOnly = true;
    } else if (arg === '--skills-dir' && argv[i + 1]) {
      opts.skillsDir = resolve(argv[++i]);
    } else if (arg === '--library-dir' && argv[i + 1]) {
      opts.libraryDir = resolve(argv[++i]);
    } else if (arg === '--skills-json' && argv[i + 1]) {
      opts.skillsJsonPath = resolve(argv[++i]);
    } else if (arg === '-h' || arg === '--help') {
      console.log(
        [
          'Usage: node scripts/sync-cloud-skill-routers.mjs [options]',
          '',
          'Options:',
          '  --sync-global          Move cloud skills from ~/.agents/skills into ~/.agents/skills-library,',
          '                         ensure ~/.agents/skills/{aws-cloud,azure-cloud} symlinks, and clean',
          '                         legacy ~/.gemini/config/skills.json exclude entries',
          '  --check                Report discovered cloud skills without writing files',
          '  --skills-dir <path>    Override active skills directory (default: ~/.agents/skills)',
          '  --library-dir <path>   Override archived cloud skills dir (default: ~/.agents/skills-library)',
          '  --skills-json <path>   Override AGY skills.json path (default: ~/.gemini/config/skills.json)',
        ].join('\n'),
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function loadSkillLock(skillsDir) {
  const lockPath = join(dirname(skillsDir), '.skill-lock.json');
  if (!existsSync(lockPath)) return {};
  try {
    const parsed = JSON.parse(readFileSync(lockPath, 'utf8'));
    return parsed && typeof parsed.skills === 'object' ? parsed.skills : {};
  } catch {
    return {};
  }
}

function parseFrontmatter(content) {
  if (!content.startsWith('---')) return { name: '', description: '' };
  const parts = content.split('---');
  if (parts.length < 3) return { name: '', description: '' };

  const lines = parts[1].split(/\r?\n/);
  let name = '';
  let description = '';

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith('name:')) {
      name = line.slice('name:'.length).trim().replace(/^['"]|['"]$/g, '');
    } else if (line.startsWith('description:')) {
      const raw = line.slice('description:'.length).trim();
      if (raw === '' || raw === '>' || raw === '>-' || raw === '|' || raw === '|-') {
        const buf = [];
        i += 1;
        while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
          const trimmed = lines[i].trim();
          if (trimmed) buf.push(trimmed);
          i += 1;
        }
        i -= 1;
        description = buf.join(' ');
      } else {
        description = raw.replace(/^['"]|['"]$/g, '');
      }
    }
  }

  return { name, description };
}

function summarizeDescription(desc, maxLen = 170) {
  const clean = desc
    .replace(/\s+/g, ' ')
    .replace(/\|/g, '/')
    .replace(/\\"/g, '"')
    .trim();
  if (clean.length <= maxLen) return clean;

  const slice = clean.slice(0, maxLen);
  const lastPeriod = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('; '));
  if (lastPeriod >= Math.floor(maxLen * 0.55)) {
    return slice.slice(0, lastPeriod + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > 40 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,;:\-—]+$/, '').trim()}…`;
}

function classifySkill(entry, realSkillPath, lockMeta) {
  if (entry === 'aws-cloud' || entry === 'azure-cloud') return null;
  if (realSkillPath.startsWith(REPO_ROOT + '/')) return null;

  const source = String(lockMeta?.source || '');
  if (
    source === 'microsoft/azure-skills' ||
    entry.startsWith('azure-') ||
    entry.startsWith('cost-') ||
    entry.startsWith('entra-') ||
    AZURE_EXACT.has(entry)
  ) {
    return 'azure';
  }
  if (
    entry.startsWith('aws-') ||
    AWS_EXACT.has(entry) ||
    /\baws\b|awslabs/i.test(source)
  ) {
    return 'aws';
  }
  return null;
}

function scanDirectory(dirPath, lock, sourceTag, byName, kept) {
  if (!existsSync(dirPath)) return;
  for (const entry of readdirSync(dirPath).sort()) {
    const skillDir = join(dirPath, entry);
    const skillMd = join(skillDir, 'SKILL.md');
    if (!existsSync(skillMd)) continue;

    let realSkillPath;
    try {
      realSkillPath = realpathSync(skillMd);
    } catch {
      continue;
    }

    const bucket = classifySkill(entry, realSkillPath, lock[entry]);
    if (!bucket) {
      if (sourceTag === 'active') kept.push(entry);
      continue;
    }

    const content = readFileSync(skillMd, 'utf8');
    const { name, description } = parseFrontmatter(content);
    const stat = lstatSync(skillDir);
    byName.set(entry, {
      bucket,
      dirName: entry,
      name: name || entry,
      summary: summarizeDescription(description),
      inActive: sourceTag === 'active' || Boolean(byName.get(entry)?.inActive),
      inLibrary: sourceTag === 'library' || Boolean(byName.get(entry)?.inLibrary),
      activeIsSymlink: sourceTag === 'active' ? stat.isSymbolicLink() : Boolean(byName.get(entry)?.activeIsSymlink),
    });
  }
}

function discoverCloudSkills(skillsDir, libraryDir) {
  const lock = loadSkillLock(skillsDir);
  const byName = new Map();
  const kept = [];

  // Scan library first, then active skillsDir so newly updated active copies win on metadata
  scanDirectory(libraryDir, lock, 'library', byName, kept);
  scanDirectory(skillsDir, lock, 'active', byName, kept);

  const buckets = { aws: [], azure: [] };
  for (const item of [...byName.values()].sort((a, b) => a.dirName.localeCompare(b.dirName))) {
    buckets[item.bucket].push(item);
  }

  return { buckets, kept };
}

function toDisplayLibraryPath(libraryDir, dirName) {
  const home = homedir();
  const rel = libraryDir.startsWith(`${home}/`)
    ? `~/${libraryDir.slice(home.length + 1)}`
    : libraryDir;
  return `${rel}/${dirName}/SKILL.md`;
}

function renderRouterSkill(provider, skills, libraryDir) {
  const cfg = ROUTER_CONFIGS[provider];
  const rows = skills.map(
    (s) => `| \`${s.dirName}\` | ${s.summary} | \`${toDisplayLibraryPath(libraryDir, s.dirName)}\` |`,
  );

  return [
    '---',
    `name: ${cfg.skillName}`,
    'description: >-',
    `  ${cfg.buildDescription(skills.length)}`,
    '---',
    '',
    `# ${cfg.title}`,
    '',
    `Routes ${provider.toUpperCase()} requests to the installed child skills without keeping all ${skills.length} skill descriptions in every session's prompt.`,
    '',
    '## Protocol',
    '',
    '1. Match the user request to the **1–2** most relevant child skills in the index below.',
    '2. Immediately load each matched child skill using `read_file` (expand `~` to the user home directory so the path is absolute).',
    '3. Follow the child skill instructions faithfully, including any `references/` or scripts inside that child skill directory. If a child skill delegates to another specialized skill in this table, read that target skill as well.',
    '4. Do not answer from memory when a matching child skill exists in the table.',
    '',
    `## Installed ${provider.toUpperCase()} Skills (${skills.length})`,
    '',
    '| Skill | When to use | Path |',
    '| :--- | :--- | :--- |',
    ...rows,
    '',
    '> Maintained by `node scripts/sync-cloud-skill-routers.mjs --sync-global`. Re-run after adding or updating upstream cloud skills.',
    '',
  ].join('\n');
}

function renderOpenAiYaml(provider) {
  const cfg = ROUTER_CONFIGS[provider];
  return [
    'interface:',
    `  display_name: "${cfg.displayName}"`,
    `  short_description: "${cfg.shortDescription}"`,
    `  default_prompt: "${cfg.defaultPrompt}"`,
    '',
  ].join('\n');
}

function writeRouterFiles(provider, skills, libraryDir) {
  const cfg = ROUTER_CONFIGS[provider];
  const dir = join(REPO_SKILLS_DIR, cfg.skillName);
  const agentsDir = join(dir, 'agents');
  mkdirSync(agentsDir, { recursive: true });
  writeFileSync(join(dir, 'SKILL.md'), renderRouterSkill(provider, skills, libraryDir), 'utf8');
  writeFileSync(join(agentsDir, 'openai.yaml'), renderOpenAiYaml(provider), 'utf8');
}

function ensureSymlink(linkPath, targetPath) {
  try {
    const stat = lstatSync(linkPath);
    if (stat.isSymbolicLink()) {
      if (readlinkSync(linkPath) === targetPath) return 'unchanged';
      unlinkSync(linkPath);
    } else {
      throw new Error(`Refusing to overwrite non-symlink at ${linkPath}`);
    }
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  symlinkSync(targetPath, linkPath);
  return 'linked';
}

function migrateCloudSkillsToLibrary(skillsDir, libraryDir, allCloudSkills) {
  mkdirSync(libraryDir, { recursive: true });
  let moved = 0;
  let unlinked = 0;

  for (const skill of allCloudSkills) {
    if (!skill.inActive) continue;
    const src = join(skillsDir, skill.dirName);
    const dst = join(libraryDir, skill.dirName);
    if (!existsSync(src)) continue;

    if (skill.activeIsSymlink) {
      unlinkSync(src);
      unlinked += 1;
      continue;
    }

    if (existsSync(dst)) {
      rmSync(dst, { recursive: true, force: true });
    }
    renameSync(src, dst);
    moved += 1;
  }

  return { moved, unlinked };
}

function cleanLegacySkillsJson(skillsJsonPath, skillsDir) {
  if (!existsSync(skillsJsonPath)) return 'missing';
  const data = JSON.parse(readFileSync(skillsJsonPath, 'utf8'));
  if (!Array.isArray(data.entries)) return 'unchanged';

  const normalizedTarget = resolve(skillsDir);
  const before = data.entries.length;
  data.entries = data.entries.filter((e) => {
    if (!e || typeof e.path !== 'string') return true;
    const expanded = e.path.startsWith('~/') ? join(homedir(), e.path.slice(2)) : e.path;
    return resolve(expanded) !== normalizedTarget;
  });

  if (data.entries.length === before) return 'unchanged';
  writeFileSync(skillsJsonPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  return 'cleaned';
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!existsSync(opts.skillsDir)) {
    throw new Error(`Skills directory not found: ${opts.skillsDir}`);
  }

  const { buckets, kept } = discoverCloudSkills(opts.skillsDir, opts.libraryDir);
  const allCloudSkills = [...buckets.aws, ...buckets.azure];
  const pendingMove = allCloudSkills.filter((s) => s.inActive).length;

  console.log(
    `Discovered: AWS=${buckets.aws.length}, Azure=${buckets.azure.length}, Total=${allCloudSkills.length}, PendingMove=${pendingMove}, ActiveKept=${kept.length}`,
  );

  if (opts.checkOnly) return;

  if (opts.syncGlobal) {
    const { moved, unlinked } = migrateCloudSkillsToLibrary(
      opts.skillsDir,
      opts.libraryDir,
      allCloudSkills,
    );
    console.log(
      `Library sync (${opts.libraryDir}): moved=${moved}, unlinked=${unlinked}`,
    );
  }

  for (const provider of ['aws', 'azure']) {
    if (buckets[provider].length === 0) {
      console.log(`Skipping ${provider}-cloud (0 skills discovered).`);
      continue;
    }
    writeRouterFiles(provider, buckets[provider], opts.libraryDir);
    console.log(
      `Generated .agents/skills/${ROUTER_CONFIGS[provider].skillName}/SKILL.md (${buckets[provider].length} skills)`,
    );
  }

  if (opts.syncGlobal) {
    for (const provider of ['aws', 'azure']) {
      if (buckets[provider].length === 0) continue;
      const skillName = ROUTER_CONFIGS[provider].skillName;
      const linkPath = join(opts.skillsDir, skillName);
      const targetPath = join(REPO_SKILLS_DIR, skillName);
      const status = ensureSymlink(linkPath, targetPath);
      console.log(`Symlink ${linkPath} -> ${targetPath} (${status})`);
    }
    const jsonStatus = cleanLegacySkillsJson(opts.skillsJsonPath, opts.skillsDir);
    console.log(`Legacy skills.json (${opts.skillsJsonPath}): ${jsonStatus}`);
  }
}

main();
