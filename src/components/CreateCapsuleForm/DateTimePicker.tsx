// src/components/CreateCapsuleForm/DateTimePicker.tsx
"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Clock,
  Calendar,
} from "lucide-react";

interface DateTimePickerProps {
  value: Date;
  onChange: (nextDate: Date) => void;
  error?: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface CalendarCell {
  date: Date;
  inCurrentMonth: boolean;
}

function buildCalendarGrid(year: number, month: number): CalendarCell[] {
  const firstDayOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells: CalendarCell[] = [];

  // Leading days from previous month
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    cells.push({
      date: new Date(year, month - 1, daysInPrevMonth - i),
      inCurrentMonth: false,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      date: new Date(year, month, d),
      inCurrentMonth: true,
    });
  }

  // Trailing days to complete 5 or 6 full weeks (35 or 42 cells)
  const totalCells = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < totalCells) {
    cells.push({
      date: new Date(year, month + 1, nextDay++),
      inCurrentMonth: false,
    });
  }

  return cells;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function DateTimePicker({
  value,
  onChange,
  error,
}: DateTimePickerProps) {
  const [viewYear, setViewYear] = useState(value.getFullYear());
  const [viewMonth, setViewMonth] = useState(value.getMonth());

  const today = useMemo(() => new Date(), []);
  const cells = useMemo(
    () => buildCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const hours24 = value.getHours();
  const isPM = hours24 >= 12;
  const hour12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minutes = value.getMinutes();

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" }
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day: Date) => {
    const next = new Date(value);
    next.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());
    setViewYear(day.getFullYear());
    setViewMonth(day.getMonth());
    onChange(next);
  };

  const setHour12 = (newHour12: number) => {
    const wrapped = ((newHour12 - 1 + 12) % 12) + 1;
    const next24 = isPM
      ? wrapped === 12
        ? 12
        : wrapped + 12
      : wrapped === 12
      ? 0
      : wrapped;
    const next = new Date(value);
    next.setHours(next24);
    onChange(next);
  };

  const setMinuteVal = (newMin: number) => {
    const wrapped = (newMin + 60) % 60;
    const next = new Date(value);
    next.setMinutes(wrapped);
    onChange(next);
  };

  const setPeriod = (pm: boolean) => {
    if (pm === isPM) return;
    const next = new Date(value);
    const current24 = value.getHours();
    next.setHours(pm ? (current24 % 12) + 12 : current24 % 12);
    onChange(next);
  };

  const formattedSummary = useMemo(() => {
    const datePart = value.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const hh = String(hour12).padStart(2, "0");
    const mm = String(minutes).padStart(2, "0");
    const period = isPM ? "PM" : "AM";
    return `${datePart} at ${hh}:${mm} ${period}`;
  }, [value, hour12, minutes, isPM]);

  return (
    <div className="w-full rounded-2xl bg-[#FFFFFF] border border-[#E9E7F2] p-4 sm:p-5 text-[#111827]">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-[#F1EDFF] text-[#7657E8] flex items-center justify-center shrink-0">
          <Calendar className="w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-bold text-[#111827]">Select Date &amp; Time</p>
          <p className="text-xs text-[#6B7280]">
            Choose when to unlock your memory capsule.
          </p>
        </div>
      </div>

      {/* Two-Column Desktop / Stacked Mobile */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Left: Calendar */}
        <div className="md:col-span-7">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-3 px-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="w-7 h-7 rounded-lg bg-[#F7F6FC] hover:bg-[#F1EDFF] text-[#111827] flex items-center justify-center transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-bold text-[#111827]">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="w-7 h-7 rounded-lg bg-[#F7F6FC] hover:bg-[#F1EDFF] text-[#111827] flex items-center justify-center transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-y-1 text-center mb-1.5">
            {WEEKDAYS.map((day, idx) => (
              <div
                key={day}
                className={`text-xs font-medium py-1 ${
                  idx === 0 ? "text-[#7657E8]" : "text-[#6B7280]"
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {cells.map((cell, i) => {
              const selected = isSameDay(cell.date, value);
              const isToday = isSameDay(cell.date, today);
              const isSunday = cell.date.getDay() === 0;

              let textColor = "text-[#111827]";
              if (selected) textColor = "text-white font-semibold";
              else if (!cell.inCurrentMonth) textColor = "text-[#B8B6C5]";
              else if (isSunday) textColor = "text-[#7657E8]";

              return (
                <div key={i} className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => handleSelectDay(cell.date)}
                    className={`w-9 h-9 rounded-xl text-xs sm:text-sm flex items-center justify-center transition-colors ${textColor} ${
                      selected
                        ? "bg-[#7657E8]"
                        : isToday
                        ? "bg-[#F1EDFF] font-semibold"
                        : "hover:bg-[#F1EDFF]/70"
                    }`}
                  >
                    {cell.date.getDate()}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Time Picker + Unlock Summary */}
        <div className="md:col-span-5 md:border-l md:border-[#E9E7F2] md:pl-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-[#111827]" />
              <span className="text-sm font-bold text-[#111827]">Time</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Hour Box */}
              <div className="flex items-center justify-between w-[68px] px-2.5 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E9E7F2]">
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Hour"
                  value={String(hour12).padStart(2, "0")}
                  onChange={(e) => {
                    const num = parseInt(e.target.value.replace(/\D/g, ""), 10);
                    if (!Number.isNaN(num) && num >= 1 && num <= 12) {
                      setHour12(num);
                    }
                  }}
                  className="w-7 text-sm font-semibold text-[#111827] bg-transparent focus:outline-none tabular-nums"
                />
                <div className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => setHour12(hour12 + 1)}
                    aria-label="Increase hour"
                    className="text-[#6B7280] hover:text-[#7657E8] leading-none"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHour12(hour12 - 1)}
                    aria-label="Decrease hour"
                    className="text-[#6B7280] hover:text-[#7657E8] leading-none"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <span className="text-sm font-bold text-[#111827]">:</span>

              {/* Minute Box */}
              <div className="flex items-center justify-between w-[68px] px-2.5 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E9E7F2]">
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Minute"
                  value={String(minutes).padStart(2, "0")}
                  onChange={(e) => {
                    const num = parseInt(e.target.value.replace(/\D/g, ""), 10);
                    if (!Number.isNaN(num) && num >= 0 && num <= 59) {
                      setMinuteVal(num);
                    }
                  }}
                  className="w-7 text-sm font-semibold text-[#111827] bg-transparent focus:outline-none tabular-nums"
                />
                <div className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => setMinuteVal(minutes + 1)}
                    aria-label="Increase minute"
                    className="text-[#6B7280] hover:text-[#7657E8] leading-none"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMinuteVal(minutes - 1)}
                    aria-label="Decrease minute"
                    className="text-[#6B7280] hover:text-[#7657E8] leading-none"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* AM / PM Toggle */}
              <div className="inline-flex p-0.5 rounded-xl bg-[#FFFFFF] border border-[#E9E7F2]">
                <button
                  type="button"
                  onClick={() => setPeriod(false)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    !isPM
                      ? "bg-[#7657E8] text-white"
                      : "text-[#6B7280] hover:text-[#111827]"
                  }`}
                >
                  AM
                </button>
                <button
                  type="button"
                  onClick={() => setPeriod(true)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    isPM
                      ? "bg-[#7657E8] text-white"
                      : "text-[#6B7280] hover:text-[#111827]"
                  }`}
                >
                  PM
                </button>
              </div>
            </div>
          </div>

          {/* Unlock Date Summary */}
          <div className="rounded-xl bg-[#F1EDFF] px-3.5 py-3 flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[#7657E8] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#6B7280]">Unlock on</p>
              <p className="text-xs sm:text-sm font-bold text-[#111827] mt-0.5 break-words">
                {formattedSummary}
              </p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-3 text-xs font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}
