"use client"

import { useState } from "react"
import { sendEmailVerification } from "firebase/auth"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { authErrorMessage } from "@/lib/auth-errors"

export function VerifyEmailNotice() {
  const { user } = useAuth()
  const [isSending, setIsSending] = useState(false)

  if (!user || user.emailVerified) return null

  const handleResend = async () => {
    setIsSending(true)
    try {
      await sendEmailVerification(user)
      toast.success("Enviamos um novo link para o seu email.")
    } catch (error) {
      toast.error(authErrorMessage(error))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 border-b bg-amber-50 px-4 py-2 text-sm text-amber-900">
      <p>Confirme seu email para denunciar, votar e gerar relatórios. Confira também o spam.</p>
      <Button variant="outline" size="sm" onClick={handleResend} disabled={isSending}>
        {isSending ? "Enviando..." : "Reenviar link"}
      </Button>
    </div>
  )
}
