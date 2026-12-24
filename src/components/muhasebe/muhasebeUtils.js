export const money = (value) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(Number(value ?? 0));

export const dateText = (value) => {
  if (!value) return "-";
  const [year, month, day] = String(value).slice(0, 10).split("-");
  return `${day}.${month}.${year}`;
};

export const initialFilters = () => {
  const year = Number(
    new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      timeZone: "Europe/Istanbul",
    }).format(new Date()),
  );
  return {
    baslangicTarihi: `${year}-01-01`,
    bitisTarihi: `${year}-12-31`,
    emlakId: null,
  };
};

export const monthNames = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
];

export const compactMoney = (value) =>
  new Intl.NumberFormat("tr-TR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value ?? 0));

export function buildMonthlyData(items, startDate, endDate) {
  if (!startDate || !endDate) return [];

  const firstYear = Number(startDate.slice(0, 4));
  const firstMonth = Number(startDate.slice(5, 7));
  const lastYear = Number(endDate.slice(0, 4));
  const lastMonth = Number(endDate.slice(5, 7));
  const byMonth = new Map(
    (items ?? []).map((item) => [
      `${item.yil ?? item.Yil}-${item.ay ?? item.Ay}`,
      item,
    ]),
  );

  const result = [];
  for (let year = firstYear; year <= lastYear; year++) {
    const begin = year === firstYear ? firstMonth : 1;
    const end = year === lastYear ? lastMonth : 12;
    for (let month = begin; month <= end; month++) {
      const found = byMonth.get(`${year}-${month}`) ?? {};
      result.push({
        key: `${year}-${String(month).padStart(2, "0")}`,
        label: `${monthNames[month - 1]} ${year}`,
        rezervasyonHacmi: Number(
          found.rezervasyonHacmi ?? found.RezervasyonHacmi ?? 0,
        ),
        onOdeme: Number(found.onOdeme ?? found.OnOdeme ?? 0),
        komisyon: Number(found.komisyon ?? found.Komisyon ?? 0),
        evSahibiHakedis: Number(
          found.evSahibiHakedis ?? found.EvSahibiHakedis ?? 0,
        ),
      });
    }
  }
  return result;
}

export const tooltipFormatter = (value, name) => [money(value), name];
