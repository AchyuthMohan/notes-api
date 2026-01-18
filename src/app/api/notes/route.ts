import { NextRequest } from "next/server"
import { getUserId } from "@/lib/auth"
import { createNote, listNotes } from "@/lib/notes.store"
import { corsResponse, corsPreflight } from "@/lib/cors"

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get("origin") ?? undefined)
}

export async function POST(req: NextRequest) {
  try {
    const userId = getUserId(req)
    const body = await req.json()
    const { title, description } = body

    if (!title || !description) {
      return corsResponse(
        { error: "Title and description are required" },
        400,
        req.headers.get("origin") ?? undefined
      )
    }

    const note = createNote(userId, title, description)

    return corsResponse(note, 201, req.headers.get("origin") ?? undefined)
  } catch {
    return corsResponse(
      { error: "Missing or invalid authorization header" },
      401,
      req.headers.get("origin") ?? undefined
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const userId = getUserId(req)
    const notes = listNotes(userId)

    return corsResponse(notes, 200, req.headers.get("origin") ?? undefined)
  } catch {
    return corsResponse(
      { error: "Missing or invalid authorization header" },
      401,
      req.headers.get("origin") ?? undefined
    )
  }
}
