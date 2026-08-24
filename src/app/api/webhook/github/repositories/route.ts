import { NextRequest } from "next/server"
import { supabase } from "@/lib/supabase"
import { corsResponse, corsPreflight } from "@/lib/cors"

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get("origin") ?? undefined)
}

export async function GET(req: NextRequest) {
  const origin = req.headers.get("origin") ?? undefined
  const { searchParams } = new URL(req.url)

  const limit = Math.min(parseInt(searchParams.get("limit") ?? "10"), 50)

  // Get all events with repository info
  const { data: events, error } = await supabase
    .from("github_webhook_events")
    .select("repository_id, repository_name, repository_full_name, repository_owner, repository_url, repository_private, event_type, received_at")

  if (error) {
    console.error("Failed to fetch repositories:", error)
    return corsResponse({ error: "Failed to fetch repositories" }, 500, origin)
  }

  // Aggregate by repository
  const repoMap = new Map<string, {
    repository_id: number
    repository_name: string
    repository_full_name: string
    repository_owner: string
    repository_url: string
    repository_private: boolean
    event_count: number
    event_types: Record<string, number>
    last_activity: string
  }>()

  events?.forEach(event => {
    if (!event.repository_full_name) return

    const existing = repoMap.get(event.repository_full_name)
    if (existing) {
      existing.event_count++
      existing.event_types[event.event_type] = (existing.event_types[event.event_type] || 0) + 1
      if (event.received_at > existing.last_activity) {
        existing.last_activity = event.received_at
      }
    } else {
      repoMap.set(event.repository_full_name, {
        repository_id: event.repository_id,
        repository_name: event.repository_name,
        repository_full_name: event.repository_full_name,
        repository_owner: event.repository_owner,
        repository_url: event.repository_url,
        repository_private: event.repository_private,
        event_count: 1,
        event_types: { [event.event_type]: 1 },
        last_activity: event.received_at
      })
    }
  })

  // Convert to array and sort by event count
  const repositories = Array.from(repoMap.values())
    .sort((a, b) => b.event_count - a.event_count)
    .slice(0, limit)

  return corsResponse({
    data: repositories,
    total: repoMap.size
  }, 200, origin)
}
