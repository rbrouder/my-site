import { NextResponse } from "next/server";

/**
 * Lane 5 — Challenge 5. Declares the capstone domain and echoes the site
 * token so the grader knows which battery to send.
 */
export async function GET() {
  return NextResponse.json({
    service: "capstone",
    specVersion: "2",
    studentToken: process.env.SITE_TOKEN,
    domain: "inventory",
  });
}
