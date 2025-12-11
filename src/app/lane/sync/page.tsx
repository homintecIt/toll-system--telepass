"use client";

import { useEffect, useState } from "react";
import { SafePassageStore } from "../../../../lib/syncStore";
import { syncEngine } from "../../../../lib/syncEngine";
type PendingPassage = {
  id: number;
  data: any; // Consider replacing 'any' with a more specific type if possible
  createdAt: number;
  retries: number;
};

export default function SyncDashboard() {
  const [pending, setPending] = useState<PendingPassage[]>([]);
  const [dead, setDead] = useState<PendingPassage[]>([]);

  const refresh = async () => {
    const all = await SafePassageStore.getPending() as PendingPassage[];
    setPending(all);
    setDead(all.filter((i) => i.retries >= 10));
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-3xl font-bold">Dashboard Synchronisation</h1>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-blue-600 text-white p-6 rounded-xl shadow">
          <p className="text-4xl font-bold">{pending.length}</p>
          <p className="text-sm">Passages en attente</p>
        </div>

        <div className="bg-yellow-600 text-white p-6 rounded-xl shadow">
          <p className="text-4xl font-bold">{dead.length}</p>
          <p className="text-sm">Bloqués (dead-letter)</p>
        </div>

        <div className="bg-green-600 text-white p-6 rounded-xl shadow">
          <button
            onClick={async () => { await syncEngine(); refresh(); }}
            className="px-5 py-3 bg-white text-black rounded shadow"
          >
            Forcer sync
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Passages en attente</h2>

        <table className="w-full border-collapse text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">ID</th>
              <th className="p-2 border">Retries</th>
              <th className="p-2 border">Date</th>
            </tr>
          </thead>

          <tbody>
            {pending.map((p) => (
              <tr key={p.id}>
                <td className="p-2 border">{p.id}</td>
                <td className="p-2 border">{p.retries}</td>
                <td className="p-2 border">
                  {new Date(p.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
