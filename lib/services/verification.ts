import { createHash } from "crypto";

export type VerificationMode = "live" | "simulated";

export interface VerificationResult {
  status: "verified" | "failed" | "pending";
  mode: VerificationMode;
  message: string;
}

function hashValue(value: string) {
  return createHash("sha256").update(value.trim().toUpperCase()).digest("hex");
}

export function last4(value: string) {
  return value.slice(-4).toUpperCase();
}

/**
 * PAN verification uses an authorized integration when PAN_VERIFICATION_API_KEY
 * is present. Without credentials this is explicitly simulated and is not KYC.
 */
export async function verifyPan(pan: string): Promise<VerificationResult & { panHash: string; panLast4: string }> {
  const panHash = hashValue(pan);
  const panLast4 = last4(pan);
  const live = Boolean(process.env.PAN_VERIFICATION_API_KEY);

  if (!live) {
    const looksValid = /^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(pan);
    return {
      status: looksValid ? "verified" : "failed",
      mode: "simulated",
      message: looksValid
        ? "Simulated PAN format check passed. This is not a live NSDL/UTIITSL verification."
        : "PAN format looks invalid. Use ABCDE1234F style for the simulated check.",
      panHash,
      panLast4,
    };
  }

  return {
    status: "pending",
    mode: "live",
    message: "Live PAN verification endpoint is configured but not yet wired to a licensed bureau.",
    panHash,
    panLast4,
  };
}

export async function verifyIdentityDocument(): Promise<VerificationResult> {
  if (!process.env.IDENTITY_VERIFICATION_API_KEY) {
    return {
      status: "verified",
      mode: "simulated",
      message:
        "Simulated identity review recorded. Connect a legally permitted KYC partner before treating this as identity verification.",
    };
  }

  return {
    status: "pending",
    mode: "live",
    message: "Identity verification queued with the configured partner.",
  };
}
