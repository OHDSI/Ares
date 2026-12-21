import { t } from "@/shared/i18n";
export default function getEChartsOptionYearsObservationBySex({
  zeroBaseline = false,
  data = [],
  minMax = false,
}) {
  const source = data.map((d) => ({
    ...d,
    MIN_VALUE: +d.MIN_VALUE,
    P10_VALUE: +d.P10_VALUE,
    P25_VALUE: +d.P25_VALUE,
    MEDIAN_VALUE: +d.MEDIAN_VALUE,
    P75_VALUE: +d.P75_VALUE,
    P90_VALUE: +d.P90_VALUE,
    MAX_VALUE: +d.MAX_VALUE,
  }));

  const sorted = [...source].sort((a, b) => a.categoryOrder - b.categoryOrder);
  const categories = sorted.map((d) => d.CATEGORY);
  const boxData = sorted.map((d) =>
    minMax
      ? [d.MIN_VALUE, d.P25_VALUE, d.MEDIAN_VALUE, d.P75_VALUE, d.MAX_VALUE]
      : [d.P10_VALUE, d.P25_VALUE, d.MEDIAN_VALUE, d.P75_VALUE, d.P90_VALUE],
  );

  return {
    tooltip: {
      trigger: "item",
      formatter: (param) => {
        const d = sorted[param.dataIndex];
        return [
          `<strong>${d.CATEGORY}</strong>`,
          t("reports.release.observationPeriod.boxplot.min", {
            value: d.MIN_VALUE,
          }),
          t("reports.release.observationPeriod.boxplot.p10", {
            value: d.P10_VALUE,
          }),
          t("reports.release.observationPeriod.boxplot.p25", {
            value: d.P25_VALUE,
          }),
          t("reports.release.observationPeriod.boxplot.median", {
            value: d.MEDIAN_VALUE,
          }),
          t("reports.release.observationPeriod.boxplot.p75", {
            value: d.P75_VALUE,
          }),
          t("reports.release.observationPeriod.boxplot.p90", {
            value: d.P90_VALUE,
          }),
          t("reports.release.observationPeriod.boxplot.max", {
            value: d.MAX_VALUE,
          }),
        ].join("<br/>");
      },
    },
    grid: {
      left: 15,
      right: "2%",
      bottom: "10%",
      top: "2%",
      containLabel: true,
    },
    xAxis: {
      type: "value",
      name: t("common.years"),
      nameLocation: "middle",
      nameGap: 30,
      nameTextStyle: { fontSize: 14 },
      min: zeroBaseline ? 0 : "dataMin",
      minInterval: 1,
      axisLabel: { formatter: (v) => `${v.toFixed(0)}`, hideOverlap: true },
      splitLine: { show: true },
    },
    yAxis: {
      type: "category",
      nameLocation: "middle",
      nameGap: 40,
      nameTextStyle: { fontSize: 14 },
      inverse: true,
      data: categories,
    },
    series: [
      {
        name: t(
          "reports.release.observationPeriod.yearsObservationBySexSeries",
        ),
        type: "boxplot",
        layout: "horizontal",
        data: boxData,
        itemStyle: {
          borderWidth: 1,
        },
      },
    ],
  };
}
