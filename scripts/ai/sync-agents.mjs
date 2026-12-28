/**
 * 用法
 * - pnpm ai:sync：生成各 AI 工具读取的副本。
 *   - 子 Agent：以 .claude/agents/*.md 为准，生成 .codebuddy/agents、.cursor/agents 和 .codex/agents。
 *   - skill：以 .agents/skills/<名称>/ 为准，整目录复制到 .claude/skills 和 .codebuddy/skills。
 * - pnpm ai:check：只检查，不写入；存在差异时退出码为 1。
 * - 带 --soft 时，出现问题只打印、不让命令失败，供 pnpm install 的 prepare 步骤使用。
 *
 * 注意事项
 * - 只手工修改 .claude/agents 下的 Markdown 和 .agents/skills 下的文件。其余目录都是生成物，已被 .gitignore 忽略，
 *   克隆后由 pnpm install 触发本脚本生成，不要手工编辑。
 * - 各工具的差异：
 *   - CodeBuddy：子 Agent 内容与源文件相同，其中的 disallowedTools 禁止只读角色使用写入类工具。
 *   - Cursor：去掉 disallowedTools；CURSOR_READONLY 中的角色加 readonly: true。
 *   - Codex：生成 TOML，只包含 name、description 和 developer_instructions。
 * - 同步 skill 时会先删除目标目录中的同名 skill 再复制，目标是旧的符号链接时只删除链接。
 *   目标目录里与源 skill 不同名的内容不会被删除。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const SOURCE_DIR = '.claude/agents';
const COPY_DIR = '.codebuddy/agents';
const CURSOR_DIR = '.cursor/agents';
const CODEX_DIR = '.codex/agents';
const SKILLS_DIR = '.agents/skills';
const SKILL_COPY_DIRS = ['.claude/skills', '.codebuddy/skills'];

// Cursor 的 readonly 会限制会改变状态的命令。需要运行测试和构建的角色不要放进来。
const CURSOR_READONLY = new Set(['requirement-analyzer']);
const CLAUDE_ONLY_FIELDS = ['disallowedTools'];

function parseAgent(file) {
  const text = fs.readFileSync(file, 'utf8');
  const matched = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!matched) {
    throw new Error(`${path.relative(root, file)} 缺少 frontmatter`);
  }
  const lines = matched[1].split('\n');
  const fields = {};
  lines.forEach((line) => {
    const index = line.indexOf(':');
    if (index > 0) {
      fields[line.slice(0, index).trim()] = line.slice(index + 1).trim();
    }
  });
  if (!fields.name || !fields.description) {
    throw new Error(`${path.relative(root, file)} 的 frontmatter 必须包含 name 和 description`);
  }
  return {
    lines,
    fields,
    rest: matched[2],
    body: matched[2].replace(/^\n+/, '').replace(/\s+$/, ''),
  };
}

function toCursor({ lines, fields, rest }) {
  const kept = lines.filter((line) => !CLAUDE_ONLY_FIELDS.some((key) => line.startsWith(`${key}:`)));
  if (CURSOR_READONLY.has(fields.name)) {
    const at = kept.findIndex((line) => line.startsWith('description:'));
    kept.splice(at + 1, 0, 'readonly: true');
  }
  return `---\n${kept.join('\n')}\n---\n${rest}`;
}

function toToml({ fields, body }, name) {
  const escaped = body.replace(/\\/g, '\\\\').replace(/"""/g, '\\"\\"\\"');
  return [
    `# 由 ${SOURCE_DIR}/${name}.md 生成；修改请改该 Markdown 后运行 pnpm ai:sync`,
    `name = ${JSON.stringify(fields.name)}`,
    `description = ${JSON.stringify(fields.description)}`,
    'developer_instructions = """',
    escaped,
    '"""',
    '',
  ].join('\n');
}

function collectAgentTargets() {
  const sourceDir = path.join(root, SOURCE_DIR);
  const names = fs.readdirSync(sourceDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.slice(0, -3))
    .sort();
  const targets = [];
  names.forEach((name) => {
    const source = path.join(sourceDir, `${name}.md`);
    const agent = parseAgent(source);
    if (agent.fields.name !== name) {
      throw new Error(`${SOURCE_DIR}/${name}.md 的 name 为 ${agent.fields.name}，必须与文件名一致`);
    }
    targets.push({ file: `${COPY_DIR}/${name}.md`, content: fs.readFileSync(source, 'utf8') });
    targets.push({ file: `${CURSOR_DIR}/${name}.md`, content: toCursor(agent) });
    targets.push({ file: `${CODEX_DIR}/${name}.toml`, content: toToml(agent, name) });
  });
  return { names, targets };
}

function findStaleAgentFiles(names) {
  const stale = [];
  [[COPY_DIR, '.md'], [CURSOR_DIR, '.md'], [CODEX_DIR, '.toml']].forEach(([dir, ext]) => {
    const full = path.join(root, dir);
    if (!fs.existsSync(full)) {
      return;
    }
    fs.readdirSync(full)
      .filter((file) => file.endsWith(ext) && !names.includes(file.slice(0, -ext.length)))
      .forEach((file) => stale.push(`${dir}/${file} 在 ${SOURCE_DIR} 中没有对应的源文件`));
  });
  return stale;
}

function listSkills() {
  const dir = path.join(root, SKILLS_DIR);
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
}

function readTree(dir, base = dir, files = new Map()) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      readTree(full, base, files);
    } else if (entry.isFile()) {
      files.set(path.relative(base, full), fs.readFileSync(full));
    }
  });
  return files;
}

function sameTree(source, target) {
  if (source.size !== target.size) {
    return false;
  }
  return [...source].every(([file, content]) => target.has(file) && target.get(file).equals(content));
}

function syncSkill(copyDir, name, write) {
  const source = path.join(root, SKILLS_DIR, name);
  const target = path.join(root, copyDir, name);
  const display = `${copyDir}/${name}`;
  const stat = fs.lstatSync(target, { throwIfNoEntry: false });
  if (stat && !stat.isSymbolicLink() && stat.isDirectory()
    && sameTree(readTree(source), readTree(target))) {
    return {};
  }
  if (!write) {
    return { problem: `${display} ${stat ? '与 ' + SKILLS_DIR + '/' + name + ' 不一致' : '不存在'}` };
  }
  fs.rmSync(target, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.cpSync(source, target, { recursive: true });
  return { changed: display };
}

function run({ check }) {
  const problems = [];
  const changed = [];

  const { names, targets } = collectAgentTargets();
  targets.forEach(({ file, content }) => {
    const full = path.join(root, file);
    const current = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
    if (current === content) {
      return;
    }
    if (check) {
      problems.push(`${file} ${current === null ? '不存在' : '与源文件生成的内容不一致'}`);
      return;
    }
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
    changed.push(file);
  });
  problems.push(...findStaleAgentFiles(names));

  listSkills().forEach((name) => {
    SKILL_COPY_DIRS.forEach((copyDir) => {
      const result = syncSkill(copyDir, name, !check);
      if (result.problem) {
        problems.push(result.problem);
      }
      if (result.changed) {
        changed.push(result.changed);
      }
    });
  });

  return { problems, changed };
}

try {
  const args = process.argv.slice(2);
  const { problems, changed } = run({ check: args.includes('--check') });
  changed.forEach((file) => console.log(`已更新 ${file}`));
  if (problems.length) {
    console.error(`AI 配置存在 ${problems.length} 个问题：\n${problems.map((item) => `- ${item}`).join('\n')}\n请运行 pnpm ai:sync 修复。`);
    process.exit(args.includes('--soft') ? 0 : 1);
  }
  console.log(args.includes('--check') ? 'AI 配置检查通过' : 'AI 配置已同步');
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
