import {
  mdiDatabaseClockOutline,
  mdiDatabaseOutline,
  mdiNetworkOutline,
} from "@mdi/js";
import { t } from "@/shared/i18n";

// "name" identifies the folder (matched against report folders); "label" is shown.
export const folders = [
  {
    icon: mdiNetworkOutline,
    name: "Data Network",
    label: t("explorer.folders.dataNetwork"),
    key: "network",
  },
  {
    icon: mdiDatabaseOutline,
    name: "Data Source",
    label: t("common.dataSource"),
    key: "datasource",
  },
  {
    icon: mdiDatabaseClockOutline,
    name: "Data Source Release",
    label: t("explorer.folders.dataSourceRelease"),
    key: "cdm",
  },
];
