// Mantenha esta lista igual à da função public.enforce_institutional_email() no banco.
export const ALLOWED_EMAIL_DOMAINS = ["acad.ifma.edu.br"] as const;
export const INSTITUTIONAL_DOMAIN = ALLOWED_EMAIL_DOMAINS[0];
export const IFMA_SITE = "https://www.ifma.edu.br";

export function isInstitutionalEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  return ALLOWED_EMAIL_DOMAINS.some((domain) => normalized.endsWith(`@${domain}`));
}
