import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    totalBalance: 12350.42,
    deltaPercent: 4.2,
    sparkline: [11200, 11550, 11720, 11800, 12010, 12130, 12350],
  });
}


