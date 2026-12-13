"use client";

import React, { useState, useEffect } from "react";
import { ScheduleSlot, SocialPlatform } from "@/types/marketing";

interface CalendarEvent {
  schedule_id: number;
  content_id: number;
  slot: ScheduleSlot;
  scheduled_at: string;
  platforms: SocialPlatform[];
  schedule_status: string;
  main_heading?: string;
  short_description?: string;
  content_type?: string;
  content_status?: string;
  thumbnail_url?: string;
  file_path?: string;
}

interface MarketingCalendarViewProps {
  actorName?: string;
  onNavigateToEditor?: (contentId: number) => void;
}

export default function MarketingCalendarView({ actorName, onNavigateToEditor }: MarketingCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1; // 1-12

  const fetchCalendar = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/marketing/calendar?year=${year}&month=${month}`);
      const data = await res.json();
      if (data.success) {
        setEvents(data.events || []);
      }
    } catch (err: any) {
      console.error("Error fetching calendar events:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendar();
  }, [year, month]);

  const handlePrevMonth = () => {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Generate days in month
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0 is Sun

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const calendarDays = [];
  // Empty padding for days before 1st of month
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(d);
  }

  const getEventsForDay = (day: number) => {
    const dayStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return events.filter((ev) => ev.scheduled_at && ev.scheduled_at.startsWith(dayStr));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-black flex items-center gap-2">
            <span>📅</span> Autonomous Marketing Calendar
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Dual-slot calendar showing Morning (09:00 AM IST) &amp; Evening (09:00 PM IST) scheduled broadcasts.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToday}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors border border-slate-700"
          >
            Today
          </button>
          <div className="flex items-center bg-slate-800/80 rounded-lg p-0.5 border border-slate-700">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 text-slate-400 hover:text-black rounded hover:bg-slate-700 transition-colors"
            >
              ◀
            </button>
            <span className="px-3 text-xs font-semibold text-slate-200">
              {monthNames[month - 1]} {year}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 text-slate-400 hover:text-black rounded hover:bg-slate-700 transition-colors"
            >
              ▶
            </button>
          </div>
          <button
            onClick={fetchCalendar}
            disabled={loading}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors border border-slate-700"
          >
            🔄
          </button>
        </div>
      </div>

      {/* Days of Week Header */}
      <div className="bg-slate-900/60 rounded-2xl border border-slate-800 overflow-hidden shadow-xl p-4">
        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-slate-400">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="h-32 bg-slate-950/20 rounded-xl border border-slate-900/40"></div>;
            }

            const dayEvents = getEventsForDay(day);
            const today = new Date();
            const isToday =
              today.getFullYear() === year &&
              today.getMonth() + 1 === month &&
              today.getDate() === day;

            return (
              <div
                key={`day-${day}`}
                className={`min-h-[120px] p-2.5 rounded-xl border flex flex-col justify-between transition-all ${
                  isToday
                    ? "bg-blue-950/20 border-blue-500/40 ring-1 ring-blue-500/20"
                    : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700"
                }`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span
                    className={`text-xs font-bold ${
                      isToday
                        ? "w-6 h-6 rounded-full bg-blue-600 text-black flex items-center justify-center text-[11px]"
                        : "text-slate-400"
                    }`}
                  >
                    {day}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="text-[10px] text-slate-500 font-mono">
                      {dayEvents.length} post{dayEvents.length > 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                {/* Day Slot Pills */}
                <div className="space-y-1.5 overflow-y-auto max-h-24">
                  {dayEvents.map((ev) => {
                    const isMorning = ev.slot === "morning";
                    const isPublished = ev.schedule_status === "published";

                    return (
                      <div
                        key={ev.schedule_id}
                        onClick={() => setSelectedEvent(ev)}
                        className={`p-1.5 rounded-lg text-[10px] cursor-pointer transition-all border ${
                          isPublished
                            ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/40"
                            : isMorning
                            ? "bg-amber-950/30 border-amber-500/30 text-amber-300 hover:bg-amber-900/40"
                            : "bg-indigo-950/30 border-indigo-500/30 text-indigo-300 hover:bg-indigo-900/40"
                        }`}
                      >
                        <div className="flex items-center gap-1 font-semibold truncate">
                          <span>{isMorning ? "🌅" : "🌙"}</span>
                          <span className="truncate">{ev.main_heading || `Post #${ev.content_id}`}</span>
                        </div>
                        <div className="flex items-center justify-between mt-0.5 text-[9px] text-slate-400">
                          <span>{isMorning ? "09:00 AM" : "09:00 PM"}</span>
                          <span className="capitalize">{ev.schedule_status}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {dayEvents.length === 0 && (
                  <div className="text-[10px] text-slate-600 italic text-center py-4">No posts</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedEvent(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-black text-lg font-bold"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{selectedEvent.slot === "morning" ? "🌅" : "🌙"}</span>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  {selectedEvent.slot} Slot • {selectedEvent.scheduled_at ? selectedEvent.scheduled_at.replace("T", " ").slice(0, 16) : ""} IST
                </span>
                <h3 className="font-bold text-black text-base mt-0.5">
                  {selectedEvent.main_heading || `Scheduled Post #${selectedEvent.schedule_id}`}
                </h3>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Short Description</span>
                <p>{selectedEvent.short_description || "Ready for distribution"}</p>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400">Target Platforms:</span>
                <div className="flex gap-1.5">
                  {selectedEvent.platforms.map((p) => (
                    <span
                      key={p}
                      className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] border border-slate-700 capitalize"
                    >
                      {p.replace("_", " ")}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400">Schedule Status:</span>
                <span className="font-semibold capitalize text-emerald-400">{selectedEvent.schedule_status}</span>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
