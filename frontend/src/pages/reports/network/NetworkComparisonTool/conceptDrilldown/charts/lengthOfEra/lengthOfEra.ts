import { t } from "@/shared/i18n";
export default function getEChartsOptionLengthOfEraFaceted({
  zeroBaseline = false,
  data = [],
  minMax = false,
}) {
  const grouped = {};
  data.forEach((row) => {
    const key = row.SOURCE || t("reports.network.drilldown.unknown");
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push({
      MIN_VALUE: +row.MIN_VALUE,
      P10_VALUE: +row.P10_VALUE,
      P25_VALUE: +row.P25_VALUE,
      MEDIAN_VALUE: +row.MEDIAN_VALUE,
      P75_VALUE: +row.P75_VALUE,
      P90_VALUE: +row.P90_VALUE,
      MAX_VALUE: +row.MAX_VALUE,
    });
  });

  const yCategories = Object.keys(grouped);

  const boxData = [];
  const tooltipMap = [];

  yCategories.forEach((source) => {
    const d = grouped[source][0];
    const values = minMax
      ? [d.MIN_VALUE, d.P25_VALUE, d.MEDIAN_VALUE, d.P75_VALUE, d.MAX_VALUE]
      : [d.P10_VALUE, d.P25_VALUE, d.MEDIAN_VALUE, d.P75_VALUE, d.P90_VALUE];

    boxData.push(values);
    tooltipMap.push(d);
  });

  return {
    tooltip: {
      trigger: "item",
      formatter: (params) => {
        const d = tooltipMap[params.dataIndex];
        return [
          t("reports.network.tooltip.minValue", { value: d.MIN_VALUE }),
          t("reports.network.tooltip.p10Value", { value: d.P10_VALUE }),
          t("reports.network.tooltip.p25Value", { value: d.P25_VALUE }),
          t("reports.network.tooltip.medianValue", { value: d.MEDIAN_VALUE }),
          t("reports.network.tooltip.p75Value", { value: d.P75_VALUE }),
          t("reports.network.tooltip.p90Value", { value: d.P90_VALUE }),
          t("reports.network.tooltip.maxValue", { value: d.MAX_VALUE }),
        ].join("<br/>");
      },
    },
    grid: {
      left: "2%",
      right: "2%",
      bottom: "10%",
      top: "10%",
      containLabel: true,
    },
    xAxis: {
      type: "value",
      name: t("reports.network.drilldown.numberOfDays"),
      nameLocation: "middle",
      nameGap: 30,
      minInterval: 1,
      min: zeroBaseline ? 0 : "dataMin",
      splitLine: { show: true },
      axisLabel: { hideOverlap: true },
    },
    yAxis: {
      type: "category",
      data: yCategories,
      axisLine: { show: true },
    },
    series: [
      {
        name: t("reports.network.drilldown.daysSupply"),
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
