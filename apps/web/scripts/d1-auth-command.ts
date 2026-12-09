import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function sqlString(value: string): string {
	return `'${value.replaceAll("'", "''")}'`;
}

export async function executeAuthSql(statements: string, remote: boolean): Promise<void> {
	const directory = await mkdtemp(join(tmpdir(), "blog-auth-"));
	const file = join(directory, "provision.sql");
	try {
		await writeFile(file, statements, { mode: 0o600 });
		const command = spawnSync(
			"wrangler",
			["d1", "execute", "DB", remote ? "--remote" : "--local", "--yes", "--file", file],
			{ stdio: "inherit" },
		);
		if (command.error) throw command.error;
		if (command.status !== 0) throw new Error("Wrangler could not update D1");
	} finally {
		await rm(directory, { recursive: true, force: true });
	}
}
