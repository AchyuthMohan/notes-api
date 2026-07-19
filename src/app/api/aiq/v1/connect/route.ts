import { NextRequest } from "next/server"
import { supabase } from "@/lib/supabase"
import { corsResponse, corsPreflight } from "@/lib/cors"


export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get("origin") ?? undefined)
}


export async function POST(req: NextRequest) {

  try {

    const body = await req.json()

    const {
      fullName,
      workEmail,
      company,
      message
    } = body


    // Validation
    if (!fullName || !workEmail || !company) {
      return corsResponse(
        {
          error:
          "Full name, work email and company are required"
        },
        400,
        req.headers.get("origin") ?? undefined
      )
    }


    // Insert into Supabase
    const { data, error } = await supabase
      .from("aiq_connect_requests")
      .insert({
        full_name: fullName,
        work_email: workEmail,
        company,
        message: message ?? null
      })
      .select()
      .single()


    if(error){
      console.error(error)

      return corsResponse(
        {
          error:"Failed to save request"
        },
        500,
        req.headers.get("origin") ?? undefined
      )
    }


    return corsResponse(
      {
        message:"Request submitted successfully",
        data
      },
      201,
      req.headers.get("origin") ?? undefined
    )


  } catch(err){

    return corsResponse(
      {
        error:"Invalid request body"
      },
      400,
      req.headers.get("origin") ?? undefined
    )

  }
}
