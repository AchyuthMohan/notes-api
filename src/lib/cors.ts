import { NextResponse } from "next/server"

export function corsHeaders(origin?: string) {
  return {
    "Access-Control-Allow-Origin": origin ?? "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
  }
}

export function corsResponse(
  data: any,
  status = 200,
  origin?: string
) {
  return NextResponse.json(data, {
    status,
    headers: corsHeaders(origin),
  })
}

export function corsPreflight(origin?: string) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(origin),
  })
}
