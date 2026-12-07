import translations from "@/locales/en-GB/translations.json";

export const language = "en-GB";
export const t = (
  key: keyof typeof translations,
  values: Record<string, string | number | Date> = {}
) =>
  translations[key].replace(
    /\{\{(\w+)(?:, datetime)?\}\}/gv,
    (match, name: string) => {
      const value = values[name];
      if (value instanceof Date) {
        return new Intl.DateTimeFormat(language, {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          timeZone: "UTC",
        }).format(value);
      }
      return value === undefined ? match : String(value);
    }
  );
