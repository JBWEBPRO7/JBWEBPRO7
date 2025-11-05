import axios from 'axios'
import { prisma } from './prisma'

interface WebhookPayload {
  event: string
  data: any
}

export async function triggerWebhooks(clientId: string, event: string, data: any) {
  try {
    const webhooks = await prisma.webhook.findMany({
      where: {
        clientId,
        isActive: true,
        events: {
          has: event
        }
      }
    })

    const promises = webhooks.map(async (webhook) => {
      try {
        const headers = webhook.headers ? (webhook.headers as Record<string, string>) : {}

        await axios.post(
          webhook.url,
          {
            event,
            data,
            timestamp: new Date().toISOString(),
            webhookId: webhook.id
          },
          {
            headers: {
              'Content-Type': 'application/json',
              ...headers
            },
            timeout: 10000
          }
        )

        console.log(`Webhook ${webhook.name} triggered successfully`)
      } catch (error) {
        console.error(`Error triggering webhook ${webhook.name}:`, error)
      }
    })

    await Promise.allSettled(promises)
  } catch (error) {
    console.error('Error in triggerWebhooks:', error)
  }
}
