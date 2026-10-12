export interface PasswordRequirement {
  id: string;
  label: string;
  met: boolean;
}

export function checkPasswordRequirements(password: string): {
  isValid: boolean;
  score: number;
  requirements: PasswordRequirement[];
} {
  const requirements: PasswordRequirement[] = [
    {
      id: "length",
      label: "Au moins 12 caractères",
      met: password.length >= 12,
    },
    {
      id: "uppercase",
      label: "Au moins une lettre majuscule (A-Z)",
      met: /[A-Z]/.test(password),
    },
    {
      id: "lowercase",
      label: "Au moins une lettre minuscule (a-z)",
      met: /[a-z]/.test(password),
    },
    {
      id: "number",
      label: "Au moins un chiffre (0-9)",
      met: /[0-9]/.test(password),
    },
    {
      id: "special",
      label: "Au moins un symbole spécial (@, ., !, etc.)",
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const metCount = requirements.filter((r) => r.met).length;
  const isValid = metCount === requirements.length;
  const score = Math.round((metCount / requirements.length) * 100);

  return { isValid, score, requirements };
}

export function getPasswordValidationError(password: string): string | null {
  if (!password) {
    return "Le mot de passe est obligatoire.";
  }
  const { isValid, requirements } = checkPasswordRequirements(password);
  if (isValid) return null;

  const unmet = requirements.filter((r) => !r.met);
  if (unmet.length === 1) {
    return `Le mot de passe doit respecter la règle : ${unmet[0].label.toLowerCase()}.`;
  }
  return "Le mot de passe ne respecte pas les critères de sécurité (12 caractères min., 1 majuscule, 1 minuscule, 1 chiffre, 1 symbole spécial).";
}
