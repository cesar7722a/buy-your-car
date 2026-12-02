import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type { ContactMessageInput } from "~/schemas"
import type { ContactMessage, MessageStatus } from "~/types"

export async function listMessages(
  status?: MessageStatus
): Promise<ContactMessage[]> {
  return withLatency(() =>
    getDemoStore()
      .messages.filter((message) => !status || message.status === status)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  )
}

export async function createMessage(
  input: ContactMessageInput
): Promise<ContactMessage> {
  return withLatency(() => {
    const message: ContactMessage = {
      id: `message-${crypto.randomUUID()}`,
      ...input,
      status: "new",
      createdAt: new Date().toISOString(),
    }

    getDemoStore().messages.unshift(message)
    return message
  })
}

export async function updateMessageStatus(
  id: string,
  status: MessageStatus
): Promise<ContactMessage> {
  return withLatency(() => {
    const message = getDemoStore().messages.find(
      (candidate) => candidate.id === id
    )
    if (!message) throw new Error("Mensagem não encontrada.")
    message.status = status
    return message
  })
}
