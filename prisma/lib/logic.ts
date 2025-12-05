import { transactionService } from "@/services/apiService";
import { prisma } from "./prisma";



enum PaymentMethod {
  cash,
  card,
  electronic,
  subscription
}


export async function POST(req: Request) {
  const data = await req.json();

  await prisma.localTransaction.create({
    data: {
      laneId: data.laneId,
      cashierId: data.cashierId,
      vacationId: data.vacationId,
      vehicleCategoryId: data.vehicleCategoryId,
      amount: data.amount,
      paymentMethod: data.paymentMethod,
      plateNumber: data.plateNumber,
      mode: data.mode,
      status: data.status,
      timestamp: new Date(),
      synced: false
    }
  });

  return Response.json({ success: true });
}


export async function PATCH() {

  const unsynced = await prisma.localTransaction.findMany({
    where: { synced: false }
  });

  for (const tx of unsynced) {
    if (!tx) continue;
    try {
      await transactionService.synchAfterServerIsAvaible({
        laneId: tx.laneId,
        cashierId: tx.cashierId,
        vacationId: tx.vacationId,
        vehicleCategoryId: tx.vehicleCategoryId,
        amount: tx.amount!,
        paymentMethod: tx.paymentMethod?? "cash",
        mode: tx.mode,
        status: tx.status,
        timestamp: tx.timestamp,
        
      });

      // Marquer comme synchronisé
      await prisma.localTransaction.update({
        where: { id: tx.id },
        data: { synced: true }
      });
    } catch (error) {
      console.error("Error syncing transaction", tx.id, error);
    }
  }
};
