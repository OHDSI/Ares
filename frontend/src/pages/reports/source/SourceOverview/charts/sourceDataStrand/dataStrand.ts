import { t, formatLocale } from "@/shared/i18n";
import { classifyDomain, domainColors } from "@/shared/lib/chartColors";

export default function getEChartsDatastrand({ data = [] }) {
  const allowed = [
    "condition occurrence",
    "drug exposure",
    "measurement",
    "observation",
    "procedure occurrence",
    "visit occurrence",
    "device exposure",
  ];
  const filtered = data.filter((d) => allowed.includes(d.domain.toLowerCase()));

  const agg = {};
  const totals = {};
  filtered.forEach((d) => {
    const rel = d.cdm_release_key;
    const dom = d.domain;
    const cnt = +d.count_records;
    if (!agg[rel]) {
      agg[rel] = {};
      totals[rel] = 0;
    }
    agg[rel][dom] = (agg[rel][dom] || 0) + cnt;
    totals[rel] += cnt;
  });

  const releaseKeys = Object.keys(agg).sort();
  const domainSet = new Set();
  releaseKeys.forEach((rel) => {
    Object.keys(agg[rel]).forEach((dom) => domainSet.add(dom));
  });
  const domains = Array.from(domainSet);

  const globalCount = {};
  domains.forEach((dom) => {
    globalCount[dom] = 0;
    releaseKeys.forEach((rel) => {
      globalCount[dom] += agg[rel][dom] || 0;
    });
  });
  domains.sort((a, b) => globalCount[b] - globalCount[a]);

  const series = domains.map((dom) => {
    const dataPoints = releaseKeys.map((rel) => {
      const cnt = agg[rel][dom] || 0;
      const pct = totals[rel] ? cnt / totals[rel] : 0;
      return {
        value: pct,
        count: cnt,
        release: rel,
      };
    });
    return {
      name: dom,
      type: "bar",
      stack: "total",
      label: { show: false },
      itemStyle: { color: domainColors[classifyDomain(dom)] },
      data: dataPoints,
    };
  });

  return {
    tooltip: {
      trigger: "item",
      formatter: (params) => {
        const dom = params.seriesName;
        const rel = params.data.release;
        const cnt = params.data.count;
        const pct = params.value;
        return (
          `${t("reports.source.dataStrands.tooltipDataSource", { value: rel })}<br/>` +
          `${t("reports.source.dataStrands.tooltipDomain", { value: dom })}<br/>` +
          `${t("reports.source.dataStrands.tooltipPercent", { value: (pct * 100).toFixed(2) })}<br/>` +
          `${t("reports.source.dataStrands.tooltipRecords", { value: cnt.toLocaleString(formatLocale) })}`
        );
      },
    },
    legend: {
      data: domains,
      orient: "horizontal",
      selectedMode: "multiple",
      top: 0,
      type: "scroll",
    },
    grid: {
      left: "2%",
      right: "2%",
      bottom: 15,
      top: 30,
      containLabel: true,
    },
    xAxis: {
      type: "value",
      name: t("reports.source.dataStrands.percentOfRecords"),
      axisLabel: {
        formatter: (v) => `${(v * 100).toFixed(0)}%`,
      },
      min: 0,
      max: 1,
      splitLine: { show: false },
    },
    yAxis: {
      type: "category",
      data: releaseKeys,
      inverse: true,
    },
    series,
  };
}
