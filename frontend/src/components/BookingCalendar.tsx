import { useEffect, useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { vi } from "date-fns/locale";
import type { BookedDateRange } from "../types";

interface BookingCalendarProps {
  bookedDates: BookedDateRange[];
  selected: DateRange | undefined;
  onSelect: (range: DateRange | undefined) => void;
}

// react-day-picker với 2 tháng cạnh nhau bị tràn ngang trên màn hình nhỏ — chỉ hiện 1 tháng dưới breakpoint sm.
function useIsNarrowScreen(breakpointPx = 640): boolean {
  const [isNarrow, setIsNarrow] = useState(
    () => typeof window !== "undefined" && window.innerWidth < breakpointPx
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`);
    const handler = () => setIsNarrow(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [breakpointPx]);

  return isNarrow;
}

export default function BookingCalendar({ bookedDates, selected, onSelect }: BookingCalendarProps) {
  const isNarrowScreen = useIsNarrowScreen();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const disabledRanges = bookedDates.map((b) => ({
    from: new Date(b.startDate),
    to: new Date(b.endDate)
  }));

  return (
    <DayPicker
      className="rdp-booking"
      mode="range"
      locale={vi}
      selected={selected}
      onSelect={onSelect}
      disabled={[{ before: today }, ...disabledRanges]}
      numberOfMonths={isNarrowScreen ? 1 : 2}
      weekStartsOn={1}
    />
  );
}
