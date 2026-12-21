import { t, formatLocale } from "@/shared/i18n";
export default function getEChartsOptionCostDomains({ data = [] }) {
  const domainCosts = data.reduce((acc, d) => {
    const domain = d.DOMAIN_ID;
    const cost = +d.showedData;
    acc[domain] = (acc[domain] || 0) + cost;
    return acc;
  }, {});
  const totalCost = Object.values(domainCosts).reduce((sum, c) => sum + c, 0);

  const series = Object.entries(domainCosts).map(([domain, cost]) => ({
    name: domain,
    type: "bar",
    stack: "total",
    label: { show: false },
    data: [{ value: cost / totalCost, DOMAIN_ID: domain, showedData: cost }],
  }));

  return {
    tooltip: {
      trigger: "item",
      formatter: ({ seriesName, data }) =>
        `${t("reports.release.cost.tooltipDomain", { value: seriesName })}<br/>${t(
          "reports.release.cost.tooltipPercent",
          {
            value: (data.value * 100).toFixed(2),
          },
        )}<br/>${t("reports.release.cost.tooltipCost", {
          value: data.showedData.toLocaleString(formatLocale),
        })}`,
    },
    legend: {
      orient: "horizontal",
      top: 0,
      title: {
        text: t("common.domain"),
      },
      type: "scroll",
    },
    grid: {
      left: "2%",
      right: "2%",
      top: "10%",
      bottom: "10%",
      containLabel: true,
    },
    xAxis: {
      type: "value",
      name: t("reports.release.cost.percentOfCost"),
      nameLocation: "middle",
      axisLabel: {
        formatter: (v) => `${(v * 100).toFixed(0)}%`,
      },
      min: 0,
      max: 1,
      splitLine: {
        show: false,
      },
      nameTextStyle: {
        fontSize: 14,
      },
      nameGap: 30,
    },
    yAxis: {
      type: "category",
      data: [""],
      show: false,
    },
    series,
  };
}
