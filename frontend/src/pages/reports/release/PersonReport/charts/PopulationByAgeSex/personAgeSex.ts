import { t } from "@/shared/i18n";
import { kmbFormatter } from "@/shared/lib/formatters";
import { genderColors } from "@/shared/lib/chartColors";

export default function getEChartsOptionAgeSex({
  zeroBaseline = false,
  data = [],
}) {
  return {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
    },
    legend: {
      top: 0,
      data: [
        t("reports.release.person.male"),
        t("reports.release.person.female"),
      ],
    },
    grid: {
      left: 50,
      right: 20,
      bottom: "10%",
      top: "10%",
      containLabel: true,
    },
    dataset: [
      {
        id: "raw",
        source: data.map((d) => ({
          ...d,
          AGE: +d.AGE,
          COUNT_VALUE: +d.COUNT_VALUE,
        })),
      },
      {
        id: "filtered",
        fromDatasetId: "raw",
        transform: {
          type: "filter",
          config: {
            and: [
              { dimension: "AGE", gte: 0 },
              { dimension: "AGE", lte: 100 },
            ],
          },
        },
      },
      {
        id: "sorted",
        fromDatasetId: "filtered",
        transform: {
          type: "sort",
          config: {
            dimension: "AGE",
            order: "asc",
          },
        },
      },
      {
        id: "maleFiltered",
        fromDatasetId: "sorted",
        transform: {
          type: "filter",
          config: { dimension: "CONCEPT_NAME", eq: "MALE" },
        },
      },
      {
        id: "femaleFiltered",
        fromDatasetId: "sorted",
        transform: {
          type: "filter",
          config: { dimension: "CONCEPT_NAME", eq: "FEMALE" },
        },
      },
    ],
    xAxis: {
      type: "category",
      name: t("reports.release.person.ageAtFirstObservation"),
      nameLocation: "middle",
      nameGap: 30,
      nameTextStyle: {
        fontSize: 14,
      },
    },
    yAxis: {
      type: "value",
      name: t("common.numberOfPeople"),
      nameLocation: "middle",
      nameRotate: 90,
      nameGap: 50,
      nameTextStyle: {
        fontSize: 14,
      },
      min: zeroBaseline ? 0 : "dataMin",
      axisLabel: {
        formatter: (v) => kmbFormatter(v),
      },
    },
    series: [
      {
        name: t("reports.release.person.male"),
        type: "bar",
        datasetId: "maleFiltered",
        encode: { x: "AGE", y: "COUNT_VALUE" },
        itemStyle: { color: genderColors.Male },
      },
      {
        name: t("reports.release.person.female"),
        type: "bar",
        datasetId: "femaleFiltered",
        encode: { x: "AGE", y: "COUNT_VALUE" },
        itemStyle: { color: genderColors.Female },
      },
    ],
  };
}
