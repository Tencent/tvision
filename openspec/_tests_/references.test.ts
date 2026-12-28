import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import { expect, test } from 'vitest';
import { parse } from 'yaml';

const root = fileURLToPath(new URL('../../', import.meta.url));
const parser = new MarkdownIt();

function markdown(dir: string) {
  return readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
    .map(entry => join(entry.parentPath, entry.name));
}

const skills = markdown('.agents/skills');
const specIndex = 'openspec/README.md';

test('Claude 引用共享入口，OpenSpec 提供规格索引与归档指引', () => {
  expect(readFileSync(join(root, 'CLAUDE.md'), 'utf8')).toMatch(/^@AGENTS\.md\s*$/m);
  const config = parse(readFileSync(join(root, 'openspec/config.yaml'), 'utf8'));
  expect(config.context).toContain(specIndex);
  expect(config.operations?.archive?.guidance).toEqual(expect.arrayContaining([expect.stringMatching(/\S/)]));
});

test('Skill 名称与目录一致、描述非空，项目 Skill 避免客户端专属字段', () => {
  const entries = skills.filter(path => basename(path) === 'SKILL.md');
  expect(entries.length).toBeGreaterThan(0);
  for (const file of entries) {
    const text = readFileSync(file, 'utf8');
    const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
    expect(header, file).toBeTruthy();
    const fields = parse(header[1]);
    const name = basename(dirname(file));
    expect(fields?.name, file).toBe(name);
    expect(fields?.description, file).toMatch(/\S/);
    if (!/^openspec(?:-|$)/.test(name)) {
      expect(fields, file).not.toHaveProperty('argument-hint');
      expect(fields, file).not.toHaveProperty('user-invocable');
    }
  }
});

function anchors(text: string) {
  const ids = new Set<string>();
  const tokens = parser.parse(text, {});
  tokens.forEach((token, i) => {
    if (token.type !== 'heading_open') return;
    const title = tokens[i + 1].children.map(child => child.content).join('');
    const slug = title.toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, '')
      .replace(/ /g, '-');
    let id = slug;
    for (let j = 1; ids.has(id); j++) id = `${slug}-${j}`;
    ids.add(id);
  });
  return ids;
}

test('锚点区分同名标题，忽略代码块中的标题', () => {
  expect([...anchors('## 示例\n## 示例\n~~~\n## 忽略\n~~~')]).toEqual(['示例', '示例-1']);
});

test('阅读入口与现行规格的 Markdown 链接和标题锚点有效', () => {
  const files = [
    join(root, 'AGENTS.md'),
    join(root, 'CLAUDE.md'),
    join(root, 'CONTRIBUTING.md'),
    join(root, specIndex),
    ...markdown('openspec/specs'),
    ...markdown('.agents/roles'),
    ...markdown('.claude/agents'),
    ...skills,
  ];
  for (const file of files) {
    const tokens = parser.parse(readFileSync(file, 'utf8'), {});
    for (const token of tokens.flatMap(t => t.children ?? [])) {
      const link = token.attrGet('href') ?? token.attrGet('src');
      if (!link || /^(?:[a-z]+:|\/\/)/i.test(link)) continue;
      const [path, fragment] = link.split('#');
      const target = path ? resolve(dirname(file), decodeURIComponent(path)) : file;
      const message = `${file} -> ${link}`;
      expect(existsSync(target), message).toBe(true);
      if (fragment && target.endsWith('.md')) {
        expect(anchors(readFileSync(target, 'utf8')), message).toContain(decodeURIComponent(fragment));
      }
    }
  }
});
