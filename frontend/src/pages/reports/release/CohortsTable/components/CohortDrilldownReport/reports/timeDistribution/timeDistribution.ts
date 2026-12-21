import { t } from "@/shared/i18n";
export default function getEChartsOptionCohortTimeDistribution({
  zeroBaseline = false,
  data = [],
  minMax = false,
}) {
  const d = {
    ...data[0],
    MIN_VALUE: +data[0].min_value,
    P10_VALUE: +data[0].p_10_value,
    P25_VALUE: +data[0].p_25_value,
    MEDIAN_VALUE: +data[0].median_value,
    P75_VALUE: +data[0].p_75_value,
    P90_VALUE: +data[0].p_90_value,
    MAX_VALUE: +data[0].max_value,
  };

  const boxData = [
    minMax
      ? [d.MIN_VALUE, d.P25_VALUE, d.MEDIAN_VALUE, d.P75_VALUE, d.MAX_VALUE]
      : [d.P10_VALUE, d.P25_VALUE, d.MEDIAN_VALUE, d.P75_VALUE, d.P90_VALUE],
  ];

  return {
    tooltip: {
      trigger: "item",
      formatter: function (params) {
        const d = data[params.dataIndex];
        return [
          t("reports.release.cohorts.timeDistribution.tooltip.min", {
            value: d.min_value,
          }),
          t("reports.release.cohorts.timeDistribution.tooltip.p10", {
            value: d.p_10_value,
          }),
          t("reports.release.cohorts.timeDistribution.tooltip.p25", {
            value: d.p_25_value,
          }),
          t("reports.release.cohorts.timeDistribution.tooltip.median", {
            value: d.median_value,
          }),
          t("reports.release.cohorts.timeDistribution.tooltip.p75", {
            value: d.p_75_value,
          }),
          t("reports.release.cohorts.timeDistribution.tooltip.p90", {
            value: d.p_90_value,
          }),
          t("reports.release.cohorts.timeDistribution.tooltip.max", {
            value: d.max_value,
          }),
        ].join("<br/>");
      },
    },
    grid: { left: "2%", right: "2%", top: "2%", bottom: "15%" },
    xAxis: {
      type: "value",
      name: t("reports.release.cohorts.timeDistribution.timeInDays"),
      nameLocation: "middle",
      nameGap: 30,
      nameTextStyle: { fontSize: 14 },
      scale: true,
      min: zeroBaseline ? 0 : null,
    },
    yAxis: {
      type: "category",
      data: [""],
      show: false,
    },
    series: [
      {
        type: "boxplot",
        data: boxData,
        boxWidth: 28,
        itemStyle: {
          borderWidth: 1,
        },
      },
    ],
  };
}
