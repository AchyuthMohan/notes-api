// src/app/api/notes/[id]/route.ts
import { NextRequest } from "next/server"
import { getUserId } from "@/lib/auth"
import { getNote, updateNote, deleteNote } from "@/lib/notes.store"
import { corsResponse, corsPreflight } from "@/lib/cors"

// OPTIONS for preflight
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get("origin") ?? undefined)
}

// GET /api/notes/:id
export async function GET(req: NextRequest, context: { params: any }) {
  try {
    const userId = getUserId(req)
    const { id } = await context.params // <--- Await params

    const note = getNote(userId, id)

    if (!note) {
      return corsResponse(
        { error: "Note not found" },
        404,
        req.headers.get("origin") ?? undefined
      )
    }

    return corsResponse(note, 200, req.headers.get("origin") ?? undefined)
  } catch (err) {
    return corsResponse(
      { error: "Missing or invalid authorization header" },
      401,
      req.headers.get("origin") ?? undefined
    )
  }
}

// PATCH /api/notes/:id
export async function PATCH(req: NextRequest, context: { params: any }) {
  try {
    const userId = getUserId(req)
    const { id } = await context.params // <--- Await params
    const body = await req.json()

    const updated = updateNote(userId, id, body)

    if (!updated) {
      return corsResponse(
        { error: "Note not found" },
        404,
        req.headers.get("origin") ?? undefined
      )
    }

    return corsResponse(updated, 200, req.headers.get("origin") ?? undefined)
  } catch (err) {
    return corsResponse(
      { error: "Missing or invalid authorization header" },
      401,
      req.headers.get("origin") ?? undefined
    )
  }
}

// DELETE /api/notes/:id
export async function DELETE(req: NextRequest, context: { params: any }) {
  try {
    const userId = getUserId(req)
    const { id } = await context.params // <--- Await params

    const deleted = deleteNote(userId, id)

    if (!deleted) {
      return corsResponse(
        { error: "Note not found" },
        404,
        req.headers.get("origin") ?? undefined
      )
    }

    return corsResponse(
      { message: "Note deleted successfully" },
      200,
      req.headers.get("origin") ?? undefined
    )
  } catch (err) {
    return corsResponse(
      { error: "Missing or invalid authorization header" },
      401,
      req.headers.get("origin") ?? undefined
    )
  }
}
