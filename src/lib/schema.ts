import { t } from "@/lib/translations";

const siteUrl = t("common.siteUrl");

export const schemaIds = {
  profilePage: new URL("#profile", siteUrl).href,
  website: new URL("#website", siteUrl).href,
  person: new URL("#person", siteUrl).href,
};
