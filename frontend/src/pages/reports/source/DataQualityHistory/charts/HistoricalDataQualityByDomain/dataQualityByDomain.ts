import { t } from "@/shared/i18n";
import { classifyDomain, domainColors } from "@/shared/lib/chartColors";

export default function getEChartsDataQualityResultsByDomain({
  zeroBaseline = false,
  data = [],
}) {
  const agg = {};
  data.forEach((d) => {
    const domain = d.cdm_table_name;
    const date = d.cdm_release_date;
    const count = +d.count_value;
    if (!agg[domain]) agg[domain] = {};
    if (!agg[domain][date]) agg[domain][date] = 0;
    agg[domain][date] += count;
  });

  const series = Object.keys(agg).map((domain) => {
    const dateMap = agg[domain];
    const entries = Object.keys(dateMap)
      .map((dt) => [dt, dateMap[dt]])
      .sort((a, b) => new Date(a[0]) - new Date(b[0]));
    const color = domainColors[classifyDomain(domain)];
    return {
      name: domain,
      type: "line",
      data: entries,
      showSymbol: true,
      symbol: "circle",
      symbolSize: 4,
      itemStyle: { color },
      lineStyle: { color },
    };
  });

  const domains = Object.keys(agg);

  return {
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "line",
        label: {
          show: true,
        },
      },
    },
    legend: {
      data: domains,
      orient: "horizontal",
      selectedMode: "multiple",
      type: "scroll",
    },
    grid: {
      left: 45,
      right: 20,
      bottom: "7%",
      top: "20%",
      containLabel: true,
    },
    xAxis: {
      type: "time",
      name: t("reports.source.shared.cdmReleaseDate"),
      nameLocation: "middle",
      nameGap: 30,
      axisLabel: {
        formatter: (value) => {
          const date = new Date(value);
          const yyyy = date.getUTCFullYear();
          const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
          const dd = String(date.getUTCDate()).padStart(2, "0");
          return `${yyyy}-${mm}-${dd}`;
        },
      },
      splitLine: { show: true },
      axisTick: { show: true },
    },
    yAxis: {
      type: "value",
      name: t("reports.source.shared.checksFailed"),
      nameLocation: "middle",
      nameRotate: 90,
      nameGap: 45,
      splitLine: { show: true },
      axisTick: { show: true },
      ...(zeroBaseline ? { min: 0 } : {}),
    },
    series,
  };
}
