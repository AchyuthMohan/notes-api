import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  const payload = await req.json()
  const event = req.headers.get("x-github-event")
  const delivery = req.headers.get("x-github-delivery")

  console.log("GitHub Webhook Received:")
  console.log("Event:", event)
  console.log("Delivery ID:", delivery)
  console.log("Payload:", JSON.stringify(payload, null, 2))

  return NextResponse.json({ received: true })
}
