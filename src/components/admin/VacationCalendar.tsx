"use client"

import { useState } from "react"
import type { Vacation } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface VacationCalendarProps {
  vacations: Vacation[]
  onDateSelect: (date: Date | undefined) => void
  selectedDate: Date | undefined
}

export function VacationCalendar({ vacations, onDateSelect, selectedDate }: VacationCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    return { daysInMonth, startingDayOfWeek, year, month }
  }

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth)

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  const getVacationsForDate = (day: number) => {
    const date = new Date(year, month, day)
    return vacations.filter((v) => {
      const vacationDate = new Date(v.date)
      return (
        vacationDate.getFullYear() === date.getFullYear() &&
        vacationDate.getMonth() === date.getMonth() &&
        vacationDate.getDate() === date.getDate()
      )
    })
  }

  const isSelectedDate = (day: number) => {
    if (!selectedDate) return false
    const date = new Date(year, month, day)
    return (
      selectedDate.getFullYear() === date.getFullYear() &&
      selectedDate.getMonth() === date.getMonth() &&
      selectedDate.getDate() === date.getDate()
    )
  }

  const handleDateClick = (day: number) => {
    const date = new Date(year, month, day)
    onDateSelect(date)
  }

  const monthNames = [
    "Janvier",
    "Février",
    "Mars",
    "Avril",
    "Mai",
    "Juin",
    "Juillet",
    "Août",
    "Septembre",
    "Octobre",
    "Novembre",
    "Décembre",
  ]
  const dayNames = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Calendrier des vacations
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={previousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-normal">
              {monthNames[month]} {year}
            </span>
            <Button variant="outline" size="sm" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {/* Day headers */}
          {dayNames.map((day) => (
            <div key={day} className="text-center text-xs font-medium text-muted-foreground">
              {day}
            </div>
          ))}

          {/* Empty cells for days before month starts */}
          {Array.from({ length: startingDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}

          {/* Calendar days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dayVacations = getVacationsForDate(day)
            const isSelected = isSelectedDate(day)

            return (
              <button
                key={day}
                onClick={() => handleDateClick(day)}
                className={cn(
                  "relative aspect-square rounded-lg border p-2 text-sm transition-all duration-200 hover:bg-accent hover:shadow-md",
                  isSelected && "border-blue-500 bg-blue-500 text-white font-bold shadow-lg ring-2 ring-blue-300",
                  dayVacations.length > 0 && !isSelected && "border-green-400 bg-green-50",
                  dayVacations.length > 0 && isSelected && "border-blue-500 bg-blue-500 text-white",
                )}
              >
                <span className="block text-center">{day}</span>
                {dayVacations.length > 0 && (
                  <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-0.5">
                    {dayVacations.slice(0, 3).map((_, idx) => (
                      <div key={idx} className="h-1 w-1 rounded-full bg-primary" />
                    ))}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
