"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock } from "lucide-react"
import { vacationService } from "@/services/apiService"
import { useState, useEffect } from "react"

export function VacationScheduleManager() {

     const [filters, setFilters] = useState({
        status: "",
        laneId: "",
        caissierId: "",
        vacationTypeId: "",
        startDate: "",
        search: "",
      });

  const [schedules, setSchedules] = useState<any[]>([]);

  useEffect(() => {
    vacationService.
    getScheduled(
          1,
          10,
          filters.status || undefined,
          filters.laneId || undefined,
          filters.caissierId || undefined,
          filters.vacationTypeId || undefined,
          filters.startDate || undefined,
          filters.search || undefined
        )
        .then((response) => setSchedules(response.data));
  }, [filters]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Types de vacations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {schedules.map((schedule: any) => (
          <div key={schedule.id} className="rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{schedule.name}</h3>
                <Badge variant="outline" className="capitalize">
                  {schedule.type}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {schedule.startTime} - {schedule.endTime}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
