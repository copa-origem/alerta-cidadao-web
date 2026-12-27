import { FirebaseError } from "firebase/app"

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Email ou senha incorretos.",
  "auth/wrong-password": "Email ou senha incorretos.",
  "auth/user-not-found": "Email ou senha incorretos.",
  "auth/invalid-email": "Email inválido.",
  "auth/email-already-in-use": "Já existe uma conta com esse email.",
  "auth/weak-password": "Escolha uma senha mais forte.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente de novo.",
  "auth/network-request-failed": "Sem conexão. Verifique sua internet.",
  "auth/popup-blocked": "O navegador bloqueou a janela do Google.",
  "auth/unauthorized-domain": "O login com Google não está liberado neste endereço.",
}

const CANCELLED = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"]

export function authErrorMessage(error: unknown): string | null {
  if (!(error instanceof FirebaseError)) return "Algo deu errado. Tente novamente."
  if (CANCELLED.includes(error.code)) return null
  return MESSAGES[error.code] ?? "Não foi possível entrar. Tente novamente."
}
