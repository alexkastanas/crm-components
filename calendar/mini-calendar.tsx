"use client";

import { useState } from "react";
import { CalendarEvent } from "@/lib/events/types";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MiniCalendarProps {
  events?: CalendarEvent[];
  onDateSelect?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  selectedDate?: Date;
}

export function MiniCalendar({
  events = [],
  onDateSelect,
  onEventClick,
  selectedDate,
}: MiniCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDate = new Date(monthStart);
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 42; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    days.push(date);
  }

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => {
      const eventDate = new Date(event.start_time);
      return (
        eventDate.getFullYear() === date.getFullYear() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getDate() === date.getDate()
      );
    });
  };

  const navigatePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const navigateNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  const handleDateClick = (date: Date) => {
    onDateSelect?.(date);
  };

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    onEventClick?.(event);
  };

  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <div className="bg-card rounded-lg p-3 border border-border">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={navigatePrev}
          className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-medium text-foreground">
          {currentDate.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          })}
        </span>
        <button
          onClick={navigateNext}
          className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Week day headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekDays.map((day, idx) => (
          <div
            key={idx}
            className="text-center text-xs text-muted-foreground font-medium"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((date, idx) => {
          const dateEvents = getEventsForDate(date);
          const isToday =
            date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth() &&
            date.getDate() === today.getDate();
          const isSelected =
            selectedDate &&
            date.getFullYear() === selectedDate.getFullYear() &&
            date.getMonth() === selectedDate.getMonth() &&
            date.getDate() === selectedDate.getDate();
          const isCurrentMonth = date.getMonth() === currentDate.getMonth();

          return (
            <div
              key={idx}
              onClick={() => handleDateClick(date)}
              className={cn(
                "relative min-h-[28px] p-0.5 rounded text-center cursor-pointer transition-colors",
                isCurrentMonth ? "text-foreground" : "text-muted-foreground",
                isToday && "bg-primary/20",
                isSelected && "bg-primary text-primary-foreground",
                !isSelected && "hover:bg-muted"
              )}
            >
              <span
                className={cn(
                  "text-xs",
                  isToday && "font-bold"
                )}
              >
                {date.getDate()}
              </span>
              {dateEvents.length > 0 && (
                <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                  {dateEvents.slice(0, 3).map((event, i) => (
                    <div
                      key={i}
                      onClick={(e) => handleEventClick(event, e)}
                      className={cn(
                        "w-1 h-1 rounded-full",
                        event.event_type === "meeting" && "bg-accent-blue",
                        event.event_type === "call" && "bg-accent-green",
                        event.event_type === "deadline" && "bg-accent-red",
                        event.event_type === "reminder" && "bg-accent-orange",
                        event.event_type === "other" && "bg-accent-purple"
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MiniCalendar;
