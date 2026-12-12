import { randomBytes } from "node:crypto";
export const localDb = "postgres://daric@127.0.0.1:55432/daric";
export function configuration(env: NodeJS.ProcessEnv) {
  const mode = env.NODE_ENV;
  if (mode !== "test" && mode !== "development")
    throw Error("Real SMS adapter required outside local/test (DM-034)");
  if (env.SMS_PROVIDER && env.SMS_PROVIDER !== "fake") throw Error("Unsupported SMS provider");
  const key = (name: string) => {
    const hex = env[name];
    if (!hex) return randomBytes(32);
    if (!/^[a-f0-9]{64}$/i.test(hex)) throw Error("Invalid " + name);
    return Buffer.from(hex, "hex");
  };
  const keys = [
    "INVITE_ENCRYPTION_KEY",
    "PHONE_ENCRYPTION_KEY",
    "OTP_MAC_KEY",
    "PHONE_FINGERPRINT_KEY",
    "RECEIPT_KEY",
  ].map(key);
  if (new Set(keys.map((k) => k.toString("hex"))).size !== keys.length)
    throw Error("Use independent keys");
  const budget = Number(env.SMS_DAILY_BUDGET ?? 1000);
  const timeout = Number(env.SMS_PROVIDER_TIMEOUT_MS ?? 5000);
  if (
    !Number.isSafeInteger(budget) ||
    budget < 1 ||
    !Number.isInteger(timeout) ||
    timeout < 1 ||
    timeout >= 15000
  )
    throw Error("Invalid SMS limits");
  const [invite, phone, mac, fingerprint, receipt] = keys;
  return {
    mode,
    db: env.DATABASE_URL ?? localDb,
    bot: env.TELEGRAM_BOT_TOKEN || randomBytes(32).toString("hex"),
    invite,
    phone,
    mac,
    fingerprint,
    receipt,
    budget,
    timeout,
    enabled: env.NEW_MATCHES_ENABLED !== "false",
  };
}
export type Config = ReturnType<typeof configuration>;
