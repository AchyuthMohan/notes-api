import { NextRequest } from "next/server"
import { supabase } from "@/lib/supabase"
import { corsResponse, corsPreflight } from "@/lib/cors"

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get("origin") ?? undefined)
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const origin = req.headers.get("origin") ?? undefined
  const { id } = await params

  const { data, error } = await supabase
    .from("github_webhook_events")
    .select("*")
    .eq("id", id)
    .single()

  if (error) {
    if (error.code === "PGRST116") {
      return corsResponse({ error: "Event not found" }, 404, origin)
    }
    console.error("Failed to fetch event:", error)
    return corsResponse({ error: "Failed to fetch event" }, 500, origin)
  }

  return corsResponse({ data }, 200, origin)
}
