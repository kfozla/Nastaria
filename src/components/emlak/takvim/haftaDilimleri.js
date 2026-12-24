import { addDays } from "@/utils/emlakCalendar";

export function splitIntoWeeks(days) {
  const result = [];

  for (let i = 0; i < days.length; i += 7) {
    const week = days.slice(i, i + 7);

    while (week.length < 7) week.push(null);

    result.push(week);
  }

  return result;
}

export function getWeekDiscountSegments(week, discounts, lastVisibleDay) {
  return discounts
    .map((discount) => {
      const indexes = week
        .map((day, index) =>
          day && discount.baslangicTarihi <= day && day < discount.bitisTarihi
            ? index
            : -1,
        )
        .filter((index) => index !== -1);
      if (!indexes.length) return null;
      const first = indexes[0];
      const last = indexes[indexes.length - 1];
      const segmentLastDay = week[last];
      return {
        discount,
        startColumn: first + 1,
        endColumn: last + 2,
        showDelete:
          addDays(segmentLastDay, 1) >= discount.bitisTarihi ||
          segmentLastDay === lastVisibleDay,
      };
    })
    .filter(Boolean);
}

export function getWeekBlockSegments(week, events, lastVisibleDay) {
  return events
    .filter((event) => event.type === "block")
    .map((event) => {
      const indexes = week
        .map((day, index) =>
          day && event.start <= day && day < event.end ? index : -1,
        )
        .filter((index) => index !== -1);

      if (!indexes.length) return null;

      const first = indexes[0];
      const last = indexes[indexes.length - 1];
      const segmentLastDay = week[last];

      return {
        event,
        startColumn: first + 1,
        endColumn: last + 2,
        isBeginning: week[first] === event.start,
        showDelete:
          addDays(segmentLastDay, 1) >= event.end ||
          segmentLastDay === lastVisibleDay,
      };
    })
    .filter(Boolean);
}
