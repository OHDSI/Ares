import { t } from "@/shared/i18n";
import { getEthnicityConceptColor } from "@/shared/lib/chartColors";

export default function specEthnicityECharts({ data = [] }) {
  const total = data.reduce((sum, d) => sum + d.COUNT_VALUE, 0);
  const processed = data.map((d) => ({
    ...d,
    PERCENT: d.COUNT_VALUE / total,
  }));

  const series = processed.map((d) => ({
    name: d.CONCEPT_NAME,
    type: "bar",
    stack: "total",
    itemStyle: { color: getEthnicityConceptColor(d.CONCEPT_NAME) },
    data: [{ value: d.PERCENT, COUNT_VALUE: d.COUNT_VALUE }],
  }));

  return {
    grid: {
      left: 15,
      right: 20,
      top: "10%",
      bottom: "10%",
      containLabel: true,
    },
    legend: {
      orient: "horizontal",
      top: 0,
      left: "center",
      data: processed.map((d) => d.CONCEPT_NAME),
      type: "scroll",
    },
    xAxis: {
      type: "value",
      min: 0,
      max: 1,
      name: t("reports.release.person.pctOfPeople"),
      nameLocation: "middle",
      nameGap: 30,
      nameTextStyle: {
        fontSize: 14,
      },
      splitNumber: 5,
      axisLabel: {
        formatter: (v: number) => `${(v * 100).toFixed(0)}%`,
      },
      splitLine: {
        show: false,
      },
    },
    yAxis: {
      type: "category",
      data: [""],
      show: false,
    },
    tooltip: {
      trigger: "item",
      formatter: (params: any) => {
        return `${t("reports.release.person.numPeopleValue", { value: params.data.COUNT_VALUE })} <br/>
${t("reports.release.person.pctPeopleValue", { value: (params.value * 100).toFixed(2) })}`;
      },
    },
    series,
  };
}
