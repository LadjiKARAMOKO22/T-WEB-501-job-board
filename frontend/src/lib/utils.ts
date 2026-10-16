export { cn } from "cn";

/** Message d'erreur renvoyé par l'API (axios), ou fallback. */
export const getApiErrorMessage = (error: unknown, fallback: string) => {
  const message = (error as { response?: { data?: { message?: string } } })
    ?.response?.data?.message;
  return message || fallback;
};
