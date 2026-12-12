const monthYear = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
});

export const formatMonthYear = (date: string) =>
  monthYear.format(new Date(date));

export const getCurrentYear = () => {
  return new Date().getFullYear();
};
