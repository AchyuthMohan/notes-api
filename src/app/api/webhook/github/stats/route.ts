import { NextRequest } from "next/server"
import { supabase } from "@/lib/supabase"
import { corsResponse, corsPreflight } from "@/lib/cors"

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get("origin") ?? undefined)
}

export async function GET(req: NextRequest) {
  const origin = req.headers.get("origin") ?? undefined
  const { searchParams } = new URL(req.url)

  // Optional date range filter
  const startDate = searchParams.get("start_date")
  const endDate = searchParams.get("end_date")

  // Get total count
  let totalQuery = supabase
    .from("github_webhook_events")
    .select("*", { count: "exact", head: true })

  if (startDate) totalQuery = totalQuery.gte("received_at", startDate)
  if (endDate) totalQuery = totalQuery.lte("received_at", endDate)

  const { count: totalEvents, error: totalError } = await totalQuery

  if (totalError) {
    console.error("Failed to fetch stats:", totalError)
    return corsResponse({ error: "Failed to fetch stats" }, 500, origin)
  }

  // Get events by type
  let eventsQuery = supabase
    .from("github_webhook_events")
    .select("event_type")

  if (startDate) eventsQuery = eventsQuery.gte("received_at", startDate)
  if (endDate) eventsQuery = eventsQuery.lte("received_at", endDate)

  const { data: allEvents, error: eventsError } = await eventsQuery

  if (eventsError) {
    console.error("Failed to fetch event types:", eventsError)
    return corsResponse({ error: "Failed to fetch stats" }, 500, origin)
  }

  // Count by event type
  const eventsByType: Record<string, number> = {}
  allEvents?.forEach(event => {
    const type = event.event_type
    eventsByType[type] = (eventsByType[type] || 0) + 1
  })

  // Get unique repositories
  let reposQuery = supabase
    .from("github_webhook_events")
    .select("repository_full_name")

  if (startDate) reposQuery = reposQuery.gte("received_at", startDate)
  if (endDate) reposQuery = reposQuery.lte("received_at", endDate)

  const { data: repos } = await reposQuery
  const uniqueRepos = new Set(repos?.map(r => r.repository_full_name).filter(Boolean))

  // Get unique senders
  let sendersQuery = supabase
    .from("github_webhook_events")
    .select("sender_login")

  if (startDate) sendersQuery = sendersQuery.gte("received_at", startDate)
  if (endDate) sendersQuery = sendersQuery.lte("received_at", endDate)

  const { data: senders } = await sendersQuery
  const uniqueSenders = new Set(senders?.map(s => s.sender_login).filter(Boolean))

  // Get recent activity (last 7 days by default)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const { data: recentEvents } = await supabase
    .from("github_webhook_events")
    .select("received_at")
    .gte("received_at", sevenDaysAgo.toISOString())

  // Group by day
  const activityByDay: Record<string, number> = {}
  recentEvents?.forEach(event => {
    const day = event.received_at.split("T")[0]
    activityByDay[day] = (activityByDay[day] || 0) + 1
  })

  return corsResponse({
    totalEvents: totalEvents ?? 0,
    uniqueRepositories: uniqueRepos.size,
    uniqueSenders: uniqueSenders.size,
    eventsByType,
    recentActivity: activityByDay
  }, 200, origin)
}
