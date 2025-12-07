import { prisma } from "../../../../lib/prisma";
import { transactionService } from "@/services/apiService";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
 const text = await req.text();
  console.log("Raw body:", text);

  try{
  let data = JSON.parse(text);

  console.log("Parsed:", data);
  console.log(data)

  // Validate required fields
  if (!data.laneId || !data.cashierId || !data.vacationId || !data.vehicleCategoryId || data.amount === undefined || !data.paymentMethod || !data.mode || !data.status) {
    throw new Error("Missing required fields");
  }

  await prisma.localTransaction.create({
    data: {
      laneId: data.laneId,
      cashierId: data.cashierId,
      vacationId: data.vacationId,
      vehicleCategoryId: data.vehicleCategoryId,
      amount: data.amount,
      paymentMethod: data.paymentMethod,
      plateNumber: data.plateNumber || "",
      mode: data.mode,
      status: data.status,
      timestamp: new Date(),
      synced: false,
    },
  });
} catch (e: any) {
  const errorMessage = e?.message || 'An unknown error occurred';
  const errorName = e?.name || 'UnknownError';
  const errorStack = e?.stack || '';
  return NextResponse.json({ error: errorMessage, meta: { name: errorName, stack: errorStack } }, { status: 500 });
}
  return NextResponse.json({ success: true });
}

// ✅ PATCH doit recevoir `req: Request` aussi
export async function PATCH(req: Request) {
 
  try {
    const  unsynced = await prisma.localTransaction.findMany({
    where: { synced: false },
  });

  if (unsynced.length === 0) {
    return NextResponse.json({ synced: true, message: "No pending transactions" });
  }

  console.log("Found unsynced transactions:", unsynced);

  for (const tx of unsynced) {
    try {
      await transactionService.synchAfterServerIsAvaible({
        laneId: tx.laneId,
        cashierId: tx.cashierId,
        vacationId: tx.vacationId,
        vehicleCategoryId: tx.vehicleCategoryId,
        amount: tx.amount,
        paymentMethod: tx.paymentMethod ?? "cash",
        mode: tx.mode,
        status: tx.status,
        timestamp: tx.timestamp,
      });

      await prisma.localTransaction.update({
        where: { id: tx.id },
        data: { synced: true },
      });
    }
  
   catch (error:any) {
    console.log(error.stack);
    console.log("Database connection error:", error);
  }
}
  
    } catch (error) {
      console.error("Error syncing transaction", error);
    }
  

  return NextResponse.json({ synced: true });
}
