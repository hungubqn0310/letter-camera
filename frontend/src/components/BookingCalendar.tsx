import { DayPicker, type DateRange } from "react-day-picker";
import { vi } from "date-fns/locale";
import type { BookedDateRange } from "../types";

interface BookingCalendarProps {
  bookedDates: BookedDateRange[];
  selected: DateRange | undefined;
  onSelect: (range: DateRange | undefined) => void;
}

export default function BookingCalendar({ bookedDates, selected, onSelect }: BookingCalendarProps) {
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
      numberOfMonths={2}
      weekStartsOn={1}
    />
  );
}
