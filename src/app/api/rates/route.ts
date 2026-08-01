import { NextResponse } from "next/server";

import { REVALIDATE_SECONDS } from "@/lib/constants";
import { fetchCbrRates } from "@/lib/rates/cbr";

export async function GET() {
  try {
    const rates = await fetchCbrRates();
    return NextResponse.json(rates, {
      headers: {
        "Cache-Control": `s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate`,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load rates";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
