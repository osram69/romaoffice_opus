import { sqlQuote } from "./staff-password-sql";

// Prints the SQL that creates an admin of the PREVIEW site (schema "anteprima", see docs/anteprima/). It never connects
// to a database: the hash is computed here and the statement is pasted into the Supabase SQL editor.
//   npx tsx scripts/preview-admin-sql.ts [username]
async function main() {
  const username = (process.argv[2] ?? "anteprima").trim().toLowerCase();
  process.env.DATABASE_URL = "postgres://unused:unused@127.0.0.1:1/unused"; // "@/db" wants one; nothing connects to it.
  const { hashPassword } = await import("@/lib/customer-auth");
  const { generatePassword, validateUsername } = await import("@/lib/staff-users");
  const invalid = validateUsername(username);
  if (invalid) { console.error(invalid); process.exit(1); }
  const password = generatePassword();
  console.log(`INSERT INTO anteprima.staff_users (username, password_hash, role) VALUES (${sqlQuote(username)}, ${sqlQuote(await hashPassword(password))}, 'admin');`);
  console.log(`\nIncolla la riga SQL qui sopra nell'editor SQL di Supabase.\nUtente: ${username}\nPassword: ${password}`);
}
main().catch(() => { console.error("Creazione della riga SQL non riuscita."); process.exit(1); });
