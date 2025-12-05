import { prisma } from "../../../../lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Test the database connection by running a simple query
    await prisma.$connect();

    // Optional: Run a simple query to ensure tables exist
    const count = await prisma.localTransaction.count();

    return NextResponse.json({
      success: true,
      message: "Database connection successful",
      transactionCount: count
    });
  } catch (error: any) {
    console.error("Database connection error:", error);
    return NextResponse.json({
      success: false,
      message: "Database connection failed",
      error: error.message
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
