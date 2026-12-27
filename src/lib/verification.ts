import { appLink, sendEmail } from "@/lib/email";
import { createToken } from "@/lib/tokens";

export async function sendVerificationEmail(accountId: string, email: string): Promise<void> {
  const token = createToken("verify", accountId, 60 * 60 * 24, email);
  await sendEmail(email, "Verify your Ved Vyas email", `Confirm your email address:\n\n${appLink(`/verify-email#${token}`)}\n\nThe link expires in 24 hours.`);
}
