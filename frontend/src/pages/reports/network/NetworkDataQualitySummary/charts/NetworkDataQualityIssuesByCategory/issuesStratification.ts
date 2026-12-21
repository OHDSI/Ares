import { t } from "@/shared/i18n";
export default function getEChartsIssueStratificationByCategory({
  zeroBaseline = false,
  data = [],
}) {
  const totalPerCategory = {};
  data.forEach((d) => {
    const category = d.category;
    totalPerCategory[category] = (totalPerCategory[category] || 0) + 1;
  });

  const grouped = {};
  data.forEach((d) => {
    const cat = d.category;
    const src = d.CDM_SOURCE_ABBREVIATION;
    if (!grouped[cat]) grouped[cat] = {};
    grouped[cat][src] = (grouped[cat][src] || 0) + 1;
  });

  const categories = Object.keys(grouped);
  const sources = Array.from(
    new Set(data.map((d) => d.CDM_SOURCE_ABBREVIATION)),
  );

  const series = sources.map((src) => ({
    name: src,
    type: "bar",
    stack: "total",
    label: { show: false },
    data: categories.map((cat) => {
      const count = grouped[cat][src] || 0;
      const total = totalPerCategory[cat] || 1;
      return {
        value: count,
        category: cat,
        CDM_SOURCE_ABBREVIATION: src,
        CHECK_COUNT: count,
        PERCENT: count / total,
      };
    }),
  }));

  return {
    tooltip: {
      trigger: "item",
      formatter: ({ seriesName, data }) =>
        `${t("reports.network.tooltip.categoryValue", { value: data.category })}<br/>${t("reports.network.tooltip.sourceValue", { value: seriesName })}<br/>` +
        `${t("reports.network.dataQuality.numberOfIssuesValue", { value: data.CHECK_COUNT })}<br/>` +
        t("reports.network.tooltip.percentValue", {
          value: (data.PERCENT * 100).toFixed(2),
        }),
    },
    legend: {
      orient: "horizontal",
      top: 0,
      type: "scroll",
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
      name: t("reports.network.dataQuality.numberOfIssues"),
      nameLocation: "middle",
      min: zeroBaseline ? 0 : undefined,
      nameGap: 30,
      nameTextStyle: {
        fontSize: 14,
      },
      splitLine: {
        show: false,
      },
    },
    yAxis: {
      type: "category",
      data: categories,
    },
    series,
  };
}
