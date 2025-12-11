"use client";

import { useEffect, useState } from "react";

interface PendingPassage {
  id: number;
  data: any;
  createdAt: number;
  retries: number;
}
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableCell, TableBody } from "@/components/ui/table";
import { SafePassageStore } from "../../../../lib/syncStore";
import { syncEngine } from "../../../../lib/syncEngine";

export default function SyncStatusPage() {
  const [pending, setPending] = useState<PendingPassage[]>([]);

  const refresh = async () => {
    setPending(await SafePassageStore.getPending());
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <h1 className="text-xl font-semibold">État de synchronisation</h1>
        </CardHeader>

        <CardContent>
          <Button onClick={async () => { await syncEngine(); refresh(); }}>
            Forcer la synchronisation
          </Button>

          <Table className="mt-4">
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Retries</TableHead>
                <TableHead>Créé le</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {pending.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{p.id}</TableCell>
                  <TableCell>{p.retries}</TableCell>
                  <TableCell>{new Date(p.createdAt).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
