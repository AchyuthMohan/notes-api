import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import { corsResponse, corsPreflight } from "@/lib/cors"

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get("origin") ?? undefined)
}

export async function GET(req: NextRequest) {
  const origin = req.headers.get("origin") ?? undefined
  const { searchParams } = new URL(req.url)

  // Pagination
  const page = parseInt(searchParams.get("page") ?? "1")
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100)
  const offset = (page - 1) * limit

  // Filters
  const eventType = searchParams.get("event_type")
  const repository = searchParams.get("repository")
  const sender = searchParams.get("sender")
  const startDate = searchParams.get("start_date")
  const endDate = searchParams.get("end_date")

  let query = supabase
    .from("github_webhook_events")
    .select("id, event_type, action, delivery_id, repository_name, repository_full_name, repository_owner, sender_login, sender_avatar_url, hook_id, received_at", { count: "exact" })
    .order("received_at", { ascending: false })
    .range(offset, offset + limit - 1)

  // Apply filters
  if (eventType) {
    query = query.eq("event_type", eventType)
  }
  if (repository) {
    query = query.ilike("repository_full_name", `%${repository}%`)
  }
  if (sender) {
    query = query.ilike("sender_login", `%${sender}%`)
  }
  if (startDate) {
    query = query.gte("received_at", startDate)
  }
  if (endDate) {
    query = query.lte("received_at", endDate)
  }

  const { data, error, count } = await query

  if (error) {
    console.error("Failed to fetch events:", error)
    return corsResponse({ error: "Failed to fetch events" }, 500, origin)
  }

  return corsResponse({
    data,
    pagination: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit)
    }
  }, 200, origin)
}
