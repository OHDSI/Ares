import { t, formatLocale } from "@/shared/i18n";
export default function getEChartsOptionObservationByMonth({
  zeroBaseline = false,
  data = [],
}) {
  const parsed = data
    .map((d) => ({
      date: new Date(d.DATE),
      count: +d.COUNT_VALUE,
      pct: +d.PERCENT_VALUE,
    }))
    .sort((a, b) => a.date - b.date);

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
            return new Date(params.value).toISOString().slice(0, 7);
          },
        },
      },
      formatter: (pts) => {
        const p =
          pts.find(
            (p) =>
              p.seriesName ===
              t("reports.release.observationPeriod.pctOfPeople"),
          ) || pts[0];
        const d = parsed[p.dataIndex];
        return [
          t("reports.release.observationPeriod.dateValue", {
            value: d.date.toISOString().slice(0, 7),
          }),
          t("reports.release.observationPeriod.numOfPeopleValue", {
            value: d.count.toLocaleString(formatLocale),
          }),
          t("reports.release.observationPeriod.pctOfPeopleValue", {
            value: (d.pct * 100).toFixed(2),
          }),
        ].join("<br/>");
      },
    },
    grid: { left: 55, right: 15, top: "2%", bottom: "15%" },
    xAxis: {
      type: "time",
      splitLine: { show: true },
      splitNumber: 20,
      axisLabel: {
        formatter: (v) => new Date(v).toISOString().slice(0, 7),
        interval: 0,
      },
    },
    yAxis: {
      type: "value",
      name: t("reports.release.observationPeriod.pctOfPeople"),
      splitLine: { show: true },
      nameLocation: "middle",
      nameRotate: 90,
      nameGap: 40,
      nameTextStyle: {
        fontSize: 14,
      },
      axisLabel: { formatter: (v) => `${(v * 100).toFixed(0)}%` },
      min: zeroBaseline ? 0 : null,
    },
    dataZoom: [
      {
        type: "slider",
        xAxisIndex: 0,
        filterMode: "none",
        height: 30,
        bottom: "5%",
      },
      {
        type: "inside",
        xAxisIndex: 0,
      },
    ],
    series: [
      {
        name: t("reports.release.observationPeriod.pctOfPeople"),
        type: "line",
        data: parsed.map((d) => [d.date, d.pct]),
        showSymbol: true,
        symbolSize: 4,
        lineStyle: { width: 1 },
      },
    ],
  };
}
