import { t } from "@/shared/i18n";
export default function getEChartsOptionAgeAtFirstObservation({
  zeroBaseline = false,
  data = [],
}) {
  return {
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "cross",
        label: {
          formatter: (params) => {
            if (params.axisDimension === "y") {
              return `${(params.value * 100).toFixed(0)}%`;
            }
            return `${params.value}`;
          },
        },
      },
      formatter: (params) => {
        const value = params[0]?.data?.PERCENT_VALUE;
        return value != null
          ? `${(value * 100).toFixed(0)}%`
          : t("common.notAvailable");
      },
    },
    grid: {
      left: 25,
      right: 20,
      bottom: "10%",
      top: "2%",
      containLabel: true,
    },
    dataset: [
      {
        id: "raw",
        source: data.map((d) => ({
          ...d,
          INTERVAL_INDEX: +d.INTERVAL_INDEX,
          PERCENT_VALUE: +d.PERCENT_VALUE,
        })),
      },
      {
        id: "sorted",
        fromDatasetId: "raw",
        transform: {
          type: "sort",
          config: {
            dimension: "INTERVAL_INDEX",
            order: "asc",
          },
        },
      },
    ],
    xAxis: {
      type: "value",
      name: t("common.age"),
      nameLocation: "middle",
      nameGap: 30,
      nameTextStyle: { fontSize: 14 },
      interval: 2,
      axisLabel: {
        formatter: (v) => `${v}`,
      },
    },
    yAxis: {
      type: "value",
      name: t("reports.release.observationPeriod.pctOfPeople"),
      nameLocation: "middle",
      nameRotate: 90,
      nameGap: 40,
      axisLabel: {
        formatter: (v) => `${(v * 100).toFixed(0)}%`,
      },
      nameTextStyle: { fontSize: 14 },
      min: zeroBaseline ? 0 : "dataMin",
    },
    series: [
      {
        type: "line",
        datasetId: "sorted",
        encode: { x: "INTERVAL_INDEX", y: "PERCENT_VALUE" },
      },
    ],
  };
}
