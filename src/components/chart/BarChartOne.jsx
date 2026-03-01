import Chart from "react-apexcharts";

export default function BarChartOne({ costData, className }) {
  const categories = costData.map(w => w._id);

  const series = [
    {
      name: "Total Cost (₹)",
      data: costData.map(w => Number(w.totalCost.toFixed(2))),
    },
    {
      name: "Total CPU Hours",
      data: costData.map(w =>
        Number((w.totalCpuSeconds / 60 / 60).toFixed(2))
      ),
    }
  ];

  const options = {
    chart: {
      type: "bar",
      height: 320,
      toolbar: { show: false },
      fontFamily: "Outfit, sans-serif",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "45%",
        borderRadius: 6,
      },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "left",
    },
    grid: {
      yaxis: { lines: { show: true } },
    },
    tooltip: {
      y: {
        formatter: val => val.toString(),
      },
    },
  };

  return (
    <div className={className}>
      <Chart options={options} series={series} type="bar" height={320} />
    </div>
  );
}
