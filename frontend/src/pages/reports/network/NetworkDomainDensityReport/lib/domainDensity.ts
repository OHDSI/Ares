import { kmbFormatter } from "@/shared/lib/formatters";
import { CDM_TABLE_ORDER, colorSeries } from "@/shared/lib/chartColors";

export function buildOrderedDomains(rows: { domain: string }[] = []): string[] {
  const domains = [...new Set(rows.map((row) => row.domain))];
  return domains.sort((a, b) => {
    const idxA = CDM_TABLE_ORDER.indexOf(
      a.toLowerCase().replace(/_/g, " ").trim(),
    );
    const idxB = CDM_TABLE_ORDER.indexOf(
      b.toLowerCase().replace(/_/g, " ").trim(),
    );
    if (idxA >= 0 && idxB >= 0) return idxA - idxB;
    if (idxA >= 0) return -1;
    if (idxB >= 0) return 1;
    return a.localeCompare(b);
  });
}

export function buildSourceColorMap(
  rows: { cdm_source_key: string }[] = [],
): Record<string, string> {
  return colorSeries([...new Set(rows.map((row) => row.cdm_source_key))]);
}

export function makeDomainSourceChartSpec(
  sourceColorMap: Record<string, string>,
  sourceLabelByKey: Record<string, string>,
) {
  return function getEChartsOptionNetworkDomainDensity({
    zeroBaseline = false,
    data = [],
  }) {
    return {
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "cross",
        },
      },
      legend: {
        type: "scroll",
        top: 0,
      },
      grid: [
        {
          top: "10%",
          height: "60%",
          left: 45,
          right: "1%",
          bottom: "10%",
        },
      ],
      dataset: {
        source: data.map((d) => ({
          ...d,
          date: new Date(d.date),
        })),
      },
      xAxis: {
        type: "time",
        nameLocation: "middle",
        nameGap: 25,
      },
      yAxis: {
        type: "value",
        nameLocation: "middle",
        nameGap: 30,
        min: zeroBaseline ? 0 : "dataMin",
        axisLabel: {
          formatter: (v) => kmbFormatter(v),
        },
      },
      dataZoom: [
        {
          type: "inside",
          xAxisIndex: 0,
          start: 0,
          end: 100,
        },
        {
          type: "slider",
          xAxisIndex: 0,
          bottom: "10%",
        },
      ],
      series: [...new Set(data.map((d) => d.cdm_source_key))].map((key) => ({
        name: sourceLabelByKey[key] || key,
        type: "line",
        xAxisIndex: 0,
        yAxisIndex: 0,
        showSymbol: false,
        itemStyle: { color: sourceColorMap[key] },
        lineStyle: { color: sourceColorMap[key] },
        data: data
          .filter((d) => d.cdm_source_key === key)
          .map((d) => [d.date, d.records]),
      })),
    };
  };
}
