import { t } from "@/shared/i18n";
export default function getEChartsOptionLengthOfEra({
  zeroBaseline = false,
  data = [],
  minMax = false,
}) {
  const d = {
    ...data[0],
    MIN_VALUE: +data[0]?.MIN_VALUE,
    P10_VALUE: +data[0]?.P10_VALUE,
    P25_VALUE: +data[0]?.P25_VALUE,
    MEDIAN_VALUE: +data[0]?.MEDIAN_VALUE,
    P75_VALUE: +data[0]?.P75_VALUE,
    P90_VALUE: +data[0]?.P90_VALUE,
    MAX_VALUE: +data[0]?.MAX_VALUE,
  };

  const boxData = [
    minMax
      ? [d.MIN_VALUE, d.P25_VALUE, d.MEDIAN_VALUE, d.P75_VALUE, d.MAX_VALUE]
      : [d.P10_VALUE, d.P25_VALUE, d.MEDIAN_VALUE, d.P75_VALUE, d.P90_VALUE],
  ];

  return {
    tooltip: {
      trigger: "item",
      formatter: () =>
        [
          t("reports.release.domainTable.boxplot.min", { value: d.MIN_VALUE }),
          t("reports.release.domainTable.boxplot.p10", { value: d.P10_VALUE }),
          t("reports.release.domainTable.boxplot.p25", { value: d.P25_VALUE }),
          t("reports.release.domainTable.boxplot.median", {
            value: d.MEDIAN_VALUE,
          }),
          t("reports.release.domainTable.boxplot.p75", { value: d.P75_VALUE }),
          t("reports.release.domainTable.boxplot.p90", { value: d.P90_VALUE }),
          t("reports.release.domainTable.boxplot.max", { value: d.MAX_VALUE }),
        ].join("<br/>"),
    },
    grid: {
      left: "2%",
      right: "2%",
      bottom: "10%",
      top: "2%",
      containLabel: true,
    },
    xAxis: {
      type: "value",
      name: t("reports.release.domainTable.daysSupply"),
      nameLocation: "middle",
      nameGap: 30,
      minInterval: 1,
      nameTextStyle: { fontSize: 14 },
      min: zeroBaseline ? 0 : "dataMin",
      splitLine: { show: true },
      axisLabel: { hideOverlap: true },
    },
    yAxis: {
      type: "category",
      data: [" "],
      nameGap: 40,
      axisLabel: { show: true },
      axisTick: { show: true },
      axisLine: { show: true },
    },
    series: [
      {
        name: t("reports.release.domainTable.numberOfDays"),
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
