import { NextRequest } from "next/server"

export function getUserId(request: NextRequest): string {
  const authHeader = request.headers.get("authorization")

  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("UNAUTHORIZED")
  }

  const token = authHeader.replace("Bearer ", "")

  try {
    // JWT format: header.payload.signature
    const payloadBase64 = token.split(".")[1]
    const payloadJson = Buffer.from(payloadBase64, "base64").toString()
    const payload = JSON.parse(payloadJson)

    if (!payload.sub) {
      throw new Error("INVALID_TOKEN")
    }

    return payload.sub
  } catch {
    throw new Error("INVALID_TOKEN")
  }
}
