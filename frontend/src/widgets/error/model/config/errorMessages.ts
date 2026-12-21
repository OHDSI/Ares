import { t } from "@/shared/i18n";

// Getters, so each message is looked up in the current language when read.
export default {
  reportsMissingFiles: {
    get index(): string {
      return t("errors.reportsMissingFiles.index");
    },
  },
  technicalError: {
    get codeError(): string {
      return t("errors.technicalError.codeError");
    },
    get networkError(): string {
      return t("errors.technicalError.networkError");
    },
  },
  webApiErrors: {
    get 404(): string {
      return t("errors.webApi.notFound");
    },
    get 500(): string {
      return t("errors.webApi.internalServerError");
    },
    get 403(): string {
      return t("errors.webApi.forbidden");
    },
  },
};
