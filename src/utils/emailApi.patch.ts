// ─── ADD to src/utils/emailApi.ts ─────────────────────────────────────────
// Add this function alongside the existing sendPasswordResetOTP.

/**
 * Send a 6-digit OTP to a specific user's email address (not the admin email).
 * Used for customer password reset on the /profile page.
 */
export async function sendUserOTP(
  smtpConfig: SmtpConfig,
  targetEmail: string,
  userName?: string,
): Promise<{ success: boolean; token?: string; error?: string }> {
  try {
    const res = await fetch(`/api/send-user-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig, targetEmail, userName }),
    });
    return await res.json();
  } catch {
    return { success: false, error: 'Server unreachable' };
  }
}
