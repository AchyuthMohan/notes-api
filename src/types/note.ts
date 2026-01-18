export interface Note {
  id: string
  userId: string
  title: string
  description: string
  createdAt: string
  updatedAt: string
}

export interface CreateNoteRequest {
  title: string
  description: string
}

export interface UpdateNoteRequest {
  title?: string
  description?: string
}
