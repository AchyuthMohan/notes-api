import { Note } from "@/types/note"
import { randomUUID } from "crypto"

const notes = new Map<string, Note>()

export function createNote(
  userId: string,
  title: string,
  description: string
): Note {
  const now = new Date().toISOString()

  const note: Note = {
    id: randomUUID(),
    userId,
    title,
    description,
    createdAt: now,
    updatedAt: now,
  }

  notes.set(note.id, note)
  return note
}

export function listNotes(userId: string): Note[] {
  return Array.from(notes.values()).filter(
    note => note.userId === userId
  )
}

export function getNote(userId: string, id: string): Note | null {
  const note = notes.get(id)
  if (!note || note.userId !== userId) return null
  return note
}

export function updateNote(
  userId: string,
  id: string,
  updates: Partial<Pick<Note, "title" | "description">>
): Note | null {
  const note = getNote(userId, id)
  if (!note) return null

  const updated: Note = {
    ...note,
    ...updates,
    updatedAt: new Date().toISOString(),
  }

  notes.set(id, updated)
  return updated
}

export function deleteNote(userId: string, id: string): boolean {
  const note = getNote(userId, id)
  if (!note) return false

  notes.delete(id)
  return true
}
