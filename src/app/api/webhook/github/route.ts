import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function POST(req: NextRequest) {
  const payload = await req.json()
  const event = req.headers.get("x-github-event")
  const delivery = req.headers.get("x-github-delivery")

  console.log("GitHub Webhook Received:")
  console.log("Event:", event)
  console.log("Delivery ID:", delivery)

  // Extract common fields from payload
  const repository = payload.repository
  const sender = payload.sender

  // Store webhook event in database
  const { error } = await supabase
    .from("github_webhook_events")
    .insert({
      event_type: event,
      delivery_id: delivery,
      action: payload.action ?? null,
      repository_id: repository?.id ?? null,
      repository_name: repository?.name ?? null,
      repository_full_name: repository?.full_name ?? null,
      repository_owner: repository?.owner?.login ?? null,
      repository_private: repository?.private ?? false,
      repository_url: repository?.html_url ?? null,
      sender_login: sender?.login ?? null,
      sender_id: sender?.id ?? null,
      sender_avatar_url: sender?.avatar_url ?? null,
      hook_id: payload.hook_id ?? payload.hook?.id ?? null,
      payload: payload
    })

  if (error) {
    console.error("Failed to store webhook event:", error)
    return NextResponse.json({ received: true, stored: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json({ received: true, stored: true })
}
