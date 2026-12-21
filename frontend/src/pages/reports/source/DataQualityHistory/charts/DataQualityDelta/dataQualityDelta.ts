import { t } from "@/shared/i18n";
import { kmbFormatter } from "@/shared/lib/formatters";

export default function getEChartsDataQualityDelta({
  zeroBaseline = false,
  data = [],
}) {
  const releases = data.map((d) => d.release);

  const variables = ["NEW", "EXISTING", "RESOLVED", "STABLE"];
  // Displayed names; the variables stay the data keys.
  const labels = {
    NEW: t("reports.source.dataQualityDelta.seriesNew"),
    EXISTING: t("reports.source.dataQualityDelta.seriesExisting"),
    RESOLVED: t("reports.source.dataQualityDelta.seriesResolved"),
    STABLE: t("reports.source.dataQualityDelta.seriesStable"),
  };

  const series = variables.map((variable) => ({
    name: labels[variable],
    type: "line",
    data: data.map((d) => +d[variable] || 0),
    showSymbol: true,
    symbol: "circle",
    symbolSize: 6,
  }));

  return {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "line" },
    },
    legend: {
      data: variables.map((variable) => labels[variable]),
      orient: "horizontal",
      selectedMode: "multiple",
      type: "scroll",
    },
    grid: {
      left: 40,
      right: 20,
      bottom: "7%",
      top: "10%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      name: t("reports.source.dataQualityDelta.releaseName"),
      data: releases,
      nameLocation: "middle",
      nameGap: 30,
      splitLine: { show: true },
      axisTick: { show: true },
    },
    yAxis: {
      type: "value",
      name: t("common.count"),
      nameLocation: "middle",
      nameRotate: 90,
      nameGap: 55,
      splitLine: { show: true },
      axisTick: { show: true },
      ...(zeroBaseline ? { min: 0 } : {}),
      axisLabel: {
        formatter: (v) => kmbFormatter(v),
      },
    },
    series,
  };
}
