import { auth } from "@/app/firebase"
import type { Category } from "@/lib/types"

export const API_URL = process.env.NEXT_PUBLIC_API_URL

const STATUS_MESSAGES: Record<number, string> = {
  401: "Sua sessão expirou. Entre novamente.",
  403: "Você não tem permissão para fazer isso.",
  404: "Esse registro não existe mais.",
  409: "Você já votou nesse problema.",
  413: "A foto é grande demais.",
  429: "Muitas tentativas. Aguarde um minuto e tente de novo.",
}

export class ApiError extends Error {}

interface RequestOptions {
  method?: "GET" | "POST" | "DELETE"
  body?: unknown
  authenticated?: boolean
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, authenticated = false } = options
  const headers: Record<string, string> = {}

  if (body !== undefined) headers["Content-Type"] = "application/json"

  if (authenticated) {
    const token = await auth.currentUser?.getIdToken()
    if (!token) throw new ApiError(STATUS_MESSAGES[401])
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError("Não foi possível conectar ao servidor.")
  })

  if (!response.ok) {
    throw new ApiError(STATUS_MESSAGES[response.status] ?? "Algo deu errado. Tente novamente.")
  }

  return response.json()
}

export async function fetchCategory(name: string): Promise<Category> {
  const [category] = await apiRequest<Category[]>(`/categories/${encodeURIComponent(name)}`)
  if (!category) throw new ApiError("Setor não encontrado.")
  return category
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : "Algo deu errado. Tente novamente."
}
