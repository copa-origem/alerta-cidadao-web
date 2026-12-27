import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import { io, type Socket } from "socket.io-client"
import { API_URL } from "@/lib/api"

export function useSocket(user: User | null) {
  const [socket, setSocket] = useState<Socket | null>(null)

  useEffect(() => {
    if (!user) return

    const instance = io(API_URL, {
      auth: (send) => {
        user.getIdToken().then(
          (token) => send({ token }),
          () => send({}),
        )
      },
      transports: ["websocket"],
      reconnectionAttempts: 5,
    })
    setSocket(instance)

    return () => {
      instance.disconnect()
      setSocket(null)
    }
  }, [user])

  return socket
}
