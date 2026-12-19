/**
 * TLS options for the scripts that open a direct Postgres connection
 * (`corpus:import`, `audit:privileges`).
 *
 * Supabase's database and pooler hosts present a chain that ends at
 * "Supabase Root 2021 CA", Supabase's own root, which is in no public trust
 * store. With `rejectUnauthorized: true` and no `ca`, every hosted connection
 * fails with `SELF_SIGNED_CERT_IN_CHAIN` (measured 2026-12-16 against
 * `aws-0-us-east-2.pooler.supabase.com`). So a hosted connection verifies
 * against that root, read from a file, and never against nothing:
 * `rejectUnauthorized: false` would accept any certificate, and a
 * man-in-the-middle would then receive the database password.
 *
 * Get the root from the dashboard (Project Settings -> Database -> SSL
 * Configuration -> Download certificate), not from what a server presents:
 * trusting the root a connection hands you proves nothing about that
 * connection.
 */
import { readFileSync } from 'node:fs';

/** Where the dashboard's download lands if saved under its own name in `supabase/`. */
export const DEFAULT_CA_PATH = new URL('../supabase/prod-ca-2021.crt', import.meta.url);

export type DbSsl = false | { rejectUnauthorized: true; ca: string };

export function isLocalHost(connectionString: string): boolean {
	return /^(127\.0\.0\.1|localhost)$/.test(new URL(connectionString).hostname);
}

/**
 * `false` for the local stack, which serves no TLS. Otherwise verification
 * against the CA at `SUPABASE_DB_CA_CERT` (a path), else `DEFAULT_CA_PATH`.
 * Throws when that file is missing or is not a PEM certificate, naming where to
 * get it -- an import that cannot verify the server must not connect.
 */
export function dbSsl(
	connectionString: string,
	env: Record<string, string | undefined> = process.env,
	read: (path: string | URL) => string = (p) => readFileSync(p, 'utf8')
): DbSsl {
	if (isLocalHost(connectionString)) return false;

	const path = env.SUPABASE_DB_CA_CERT || DEFAULT_CA_PATH;
	const shown = typeof path === 'string' ? path : 'supabase/prod-ca-2021.crt';
	let ca: string;
	try {
		ca = read(path);
	} catch {
		throw new Error(
			`No Supabase CA certificate at ${shown}. Download it from the dashboard ` +
				'(Project Settings -> Database -> SSL Configuration) and save it there, ' +
				'or set SUPABASE_DB_CA_CERT to its path.'
		);
	}
	if (!ca.includes('-----BEGIN CERTIFICATE-----')) {
		throw new Error(`${shown} is not a PEM certificate.`);
	}
	return { rejectUnauthorized: true, ca };
}
