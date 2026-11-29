// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static guards for the Sprint 0.1 security baseline. These are cheap
 * regression checks, not a substitute for review or dependency scanning.
 */
const ROOT = join(import.meta.dirname, '..', '..');

function filesUnder(dir: string, extensions: readonly string[]): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...filesUnder(full, extensions));
    else if (extensions.some((ext) => full.endsWith(ext))) out.push(full);
  }
  return out;
}

const browserFiles = filesUnder(join(ROOT, 'src'), ['.ts', '.tsx']);
const SECRET_NAME = /(SECRET|TOKEN|PASSWORD|PRIVATE|API_KEY|CREDENTIAL|DATABASE_URL)/i;

describe('browser bundle hygiene', () => {
  it('never reads process.env or server-only env access in browser code', () => {
    const offenders = browserFiles.filter((file) => /process\.env|Netlify\.env/.test(readFileSync(file, 'utf8')));
    expect(offenders.map((f) => relative(ROOT, f))).toEqual([]);
  });

  it('only references VITE_ variables that do not look like secrets', () => {
    const names = new Set<string>();
    for (const file of browserFiles) for (const match of readFileSync(file, 'utf8').matchAll(/VITE_[A-Z0-9_]+/g)) names.add(match[0]);
    expect([...names].filter((name) => SECRET_NAME.test(name))).toEqual([]);
  });

  it('does not use dangerouslySetInnerHTML or eval-like APIs', () => {
    const offenders = browserFiles.filter((file) => /dangerouslySetInnerHTML|\beval\(|new Function\(/.test(readFileSync(file, 'utf8')));
    expect(offenders.map((f) => relative(ROOT, f))).toEqual([]);
  });

  it('does not import server code from the browser application', () => {
    const offenders = browserFiles.filter((file) => /from\s+['"][^'"]*\/(server|netlify)\//.test(readFileSync(file, 'utf8')));
    expect(offenders.map((f) => relative(ROOT, f))).toEqual([]);
  });

  it('opens external links safely if any exist', () => {
    const offenders = browserFiles.filter((file) => {
      const text = readFileSync(file, 'utf8');
      return /target=["']_blank["']/.test(text) && !/rel=["'][^"']*noopener/.test(text);
    });
    expect(offenders.map((f) => relative(ROOT, f))).toEqual([]);
  });
});

describe('configuration hygiene', () => {
  it('.env.example declares no secret-looking VITE_ variables', () => {
    const vars = readFileSync(join(ROOT, '.env.example'), 'utf8')
      .split('\n')
      .filter((line) => /^\s*VITE_/.test(line))
      .map((line) => line.split('=')[0]?.trim() ?? '');
    expect(vars.filter((name) => SECRET_NAME.test(name))).toEqual([]);
  });

  it('netlify.toml sets baseline security headers and no permissive CORS', () => {
    const toml = readFileSync(join(ROOT, 'netlify.toml'), 'utf8');
    for (const header of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy', 'Content-Security-Policy-Report-Only']) {
      expect(toml).toContain(header);
    }
    expect(toml).not.toMatch(/Access-Control-Allow-Origin/i);
  });

  it('.gitignore excludes local environment files', () => {
    const gitignore = readFileSync(join(ROOT, '.gitignore'), 'utf8');
    expect(gitignore).toMatch(/^\.env$/m);
    expect(gitignore).toMatch(/^\.env\.\*$/m);
  });

  it('contains no database migrations in Sprint 0.1', () => {
    let exists = true;
    try {
      statSync(join(ROOT, 'netlify', 'database', 'migrations'));
    } catch {
      exists = false;
    }
    expect(exists).toBe(false);
  });
});
