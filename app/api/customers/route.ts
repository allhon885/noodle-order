import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";

    if (q.length < 2) {
      return NextResponse.json([]);
    }

    const result = await pool.query(
      `
      SELECT
        id,
        customer_name,
        phone,
        address
      FROM customers
      WHERE
        customer_name ILIKE $1
        OR phone ILIKE $1
      ORDER BY updated_at DESC
      LIMIT 10
      `,
      [`%${q}%`]
    );

    return NextResponse.json(result.rows);
  } catch (error: any) {
    console.error("SEARCH CUSTOMERS ERROR", error);

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}