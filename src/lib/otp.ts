// Mobile number verification with a one-time code (OTP). Server-side only.
//
// The code is 6 digits, valid for 5 minutes, 5 tries. Only its hash is stored. Once the buyer enters
// it, they get a signed proof for that number (valid 30 minutes), which the booking must carry.
//
// SMS: no SMS provider is connected in this demo, so sendSms() reports false and the code is shown on
// screen instead (like the simulated payment). To send real SMS, fill in sendSms() for the provider
// (in India the sender ID and message template must be DLT-registered first).

import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { bumpOtpAttempts, deleteOtp, getOtp, putOtp } from "./db";

const CODE_TTL = 5 * 60 * 1000;
const RESEND_AFTER = 30 * 1000;
const MAX_TRIES = 5;
const PROOF_TTL = 30 * 60 * 1000;

const g = globalThis as unknown as { __otpSecret?: string };
const secret = () => process.env.OTP_SECRET || (g.__otpSecret ??= randomBytes(32).toString("hex"));
const sign = (text: string) => createHmac("sha256", secret()).update(text).digest("hex");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const isMobile = (phone: unknown): phone is string => typeof phone === "string" && /^[6-9]\d{9}$/.test(phone);

async function sendSms(phone: string, code: string): Promise<boolean> {
  void phone;
  void code;
  return false; // no provider connected (demo)
}

export async function sendOtp(phone: string): Promise<{ error?: string; wait?: number; demoCode?: string }> {
  const last = await getOtp(phone);
  if (last && Date.now() - last.sent_at < RESEND_AFTER)
    return { error: "Please wait a few seconds before asking for a new code.", wait: Math.ceil((RESEND_AFTER - (Date.now() - last.sent_at)) / 1000) };
  const code = String(randomInt(0, 1e6)).padStart(6, "0");
  await putOtp(phone, sign(`code:${phone}:${code}`), Date.now() + CODE_TTL);
  const sent = await sendSms(phone, code);
  return sent ? {} : { demoCode: code };
}

export async function verifyOtp(phone: string, code: string): Promise<{ proof?: string; error?: string }> {
  const row = await getOtp(phone);
  if (!row || row.expires < Date.now()) return { error: "This code has expired. Ask for a new one." };
  if (row.attempts >= MAX_TRIES) return { error: "Too many wrong tries. Ask for a new code." };
  if (!/^\d{6}$/.test(code) || !same(row.code_hash, sign(`code:${phone}:${code}`))) {
    await bumpOtpAttempts(phone);
    return { error: "That code is not right. Check it and try again." };
  }
  await deleteOtp(phone);
  const until = Date.now() + PROOF_TTL;
  return { proof: `${until}.${sign(`verified:${phone}:${until}`)}` };
}

/** Whether `proof` (from verifyOtp) is a current proof that this number was verified. */
export function checkProof(phone: string, proof: unknown) {
  if (typeof proof !== "string") return false;
  const [until, mac] = proof.split(".");
  return Number(until) > Date.now() && !!mac && same(mac, sign(`verified:${phone}:${until}`));
}
