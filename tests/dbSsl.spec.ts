/**
 * TLS options for the direct-Postgres scripts (`scripts/dbSsl.ts`). A hosted
 * connection must verify against Supabase's own root CA and must never fall
 * back to accepting any certificate.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dbSsl, DEFAULT_CA_PATH } from '../scripts/dbSsl.js';

const HOSTED = 'postgresql://u:p@aws-0-us-east-2.pooler.supabase.com:5432/postgres';
const PEM = '-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----\n';
const missing = () => {
	throw new Error('ENOENT');
};

describe('dbSsl', () => {
	it('uses no TLS for the local stack', () => {
		expect(dbSsl('postgresql://postgres:postgres@127.0.0.1:54322/postgres', {}, missing)).toBe(
			false
		);
		expect(dbSsl('postgresql://postgres:postgres@localhost:54322/postgres', {}, missing)).toBe(
			false
		);
	});

	it('verifies a hosted connection against the CA at SUPABASE_DB_CA_CERT', () => {
		const reads: unknown[] = [];
		const ssl = dbSsl(HOSTED, { SUPABASE_DB_CA_CERT: '/certs/ca.crt' }, (p) => {
			reads.push(p);
			return PEM;
		});
		expect(ssl).toEqual({ rejectUnauthorized: true, ca: PEM });
		expect(reads).toEqual(['/certs/ca.crt']);
	});

	it('falls back to supabase/prod-ca-2021.crt when the variable is unset', () => {
		const reads: unknown[] = [];
		dbSsl(HOSTED, {}, (p) => {
			reads.push(p);
			return PEM;
		});
		expect(reads).toEqual([DEFAULT_CA_PATH]);
		expect(String(DEFAULT_CA_PATH)).toMatch(/\/supabase\/prod-ca-2021\.crt$/);
	});

	it('refuses to connect without a CA rather than skipping verification', () => {
		expect(() => dbSsl(HOSTED, {}, missing)).toThrow(/No Supabase CA certificate/);
	});

	it('refuses a file that is not a PEM certificate', () => {
		expect(() => dbSsl(HOSTED, { SUPABASE_DB_CA_CERT: '/x' }, () => 'not a cert')).toThrow(
			/not a PEM certificate/
		);
	});

	it('is what both scripts connect with, and neither disables verification', () => {
		for (const script of ['corpus-import.ts', 'audit-privileges.ts']) {
			const src = readFileSync(new URL(`../scripts/${script}`, import.meta.url), 'utf8');
			expect(src, script).toMatch(/ssl: dbSsl\(/);
			expect(src, script).not.toMatch(/rejectUnauthorized/);
		}
	});
});
