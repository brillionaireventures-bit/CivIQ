// Lets scheduled jobs (pg_cron in the database) call protected functions.
// Accepts either the CRON_SECRET function secret, or the random token the
// database keeps in Vault (checked through public.verify_cron_token), so no
// person ever has to copy a secret around.
import { serviceClient } from "./cache.ts";

export async function isCronRequest(req: Request): Promise<boolean> {
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return false;
  const envSecret = Deno.env.get("CRON_SECRET");
  if (envSecret && token === envSecret) return true;
  try {
    const { data, error } = await serviceClient().rpc("verify_cron_token", { token });
    return !error && data === true;
  } catch {
    return false;
  }
}
