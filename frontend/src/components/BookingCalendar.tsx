import { useEffect, useMemo, useState } from "react";
import { DayPicker, type DateRange, type DayButtonProps } from "react-day-picker";
import { vi } from "date-fns/locale";
import type { BookedDateRange } from "../types";
import { IconCamera } from "./icons";

// Ngày đã có khách khác đặt: hiện ảnh của chính thiết bị đó thay số ngày, giống ô ghế đã bán ở rạp phim.
function createBookedDayButton(imageUrl: string | null | undefined) {
  return function BookedDayButton({ day: _day, modifiers, children, ...buttonProps }: DayButtonProps) {
    if (!modifiers.booked) {
      return <button {...buttonProps}>{children}</button>;
    }
    return (
      <button {...buttonProps}>
        {imageUrl ? (
          <img src={imageUrl} alt="" className="mx-auto h-5 w-5 rounded-sm object-cover" />
        ) : (
          <IconCamera className="mx-auto h-3.5 w-3.5" />
        )}
      </button>
    );
  };
}

interface BookingCalendarProps {
  bookedDates: BookedDateRange[];
  selected: DateRange | undefined;
  onSelect: (range: DateRange | undefined) => void;
  equipmentImageUrl?: string | null;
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

export default function BookingCalendar({
  bookedDates,
  selected,
  onSelect,
  equipmentImageUrl
}: BookingCalendarProps) {
  const isNarrowScreen = useIsNarrowScreen();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const disabledRanges = bookedDates.map((b) => ({
    from: new Date(b.startDate),
    to: new Date(b.endDate)
  }));

  const BookedDayButton = useMemo(() => createBookedDayButton(equipmentImageUrl), [equipmentImageUrl]);

  return (
    <DayPicker
      className="rdp-booking"
      mode="range"
      locale={vi}
      selected={selected}
      onSelect={onSelect}
      disabled={[{ before: today }, ...disabledRanges]}
      modifiers={{ booked: disabledRanges }}
      modifiersClassNames={{ booked: "rdp-day-booked" }}
      components={{ DayButton: BookedDayButton }}
      numberOfMonths={isNarrowScreen ? 1 : 2}
      weekStartsOn={1}
    />
  );
}
