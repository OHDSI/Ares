import { DENSITY_TOTAL } from "@/shared/config/files";
import { DensityTotal } from "@/processes/exploreReports/model/interfaces/files/DensityTotal";
import { MultipleFilesRawInterface } from "@/processes/exploreReports/model/interfaces/MultipleFilesRawInterface";

export default function networkDataDensityReport(data) {
  const densityTotal: MultipleFilesRawInterface<DensityTotal[]>[] =
    data[DENSITY_TOTAL];
  let processedData;

  if (densityTotal && densityTotal.length) {
    processedData = densityTotal.reduce(
      (prevValue, current) => [
        ...prevValue,
        ...(current.data ?? []).map((value) => ({
          ...value,
          cdm_source_key: current.source.cdm_source_key,
          cdm_release_key: current.source.releases[0]?.release_id,
          cdm_source_abbreviation: current.source.cdm_source_abbreviation,
        })),
      ],
      [],
    );
  }

  return { networkDomainDensity: processedData };
}
