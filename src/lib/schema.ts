import { t } from "@/lib/translations";

const siteUrl = t("common.siteUrl");

export const schemaIds = {
  person: new URL("#person", siteUrl).href,
  profilePage: new URL("#profile", siteUrl).href,
  website: new URL("#website", siteUrl).href,
};

export const person = {
  "@id": schemaIds.person,
  "@type": "Person",
  "name": t("home.headingBanner.heading"),
  "url": siteUrl,
};
