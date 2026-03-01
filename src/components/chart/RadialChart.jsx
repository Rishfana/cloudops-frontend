import React from "react"
import Chart from "react-apexcharts"

function RadialChart({ usedBytes, className, maxBytes }) {
  // define a logical max (example: 100 MB)
  const MAX_BYTES = maxBytes * 1024 * 1024

  const percentage = Math.min(
    Math.round((usedBytes / MAX_BYTES) * 100),
    100
  )

  const series = [percentage]

  const options = {
    colors: ["#000"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      type: "radialBar",
      height: 330,
      sparkline: { enabled: true },
    },
    plotOptions: {
      radialBar: {
        startAngle: -85,
        endAngle: 85,
        hollow: { size: "80%" },
        track: {
          background: "#E4E7EC",
          strokeWidth: "100%",
          margin: 5,
        },
        dataLabels: {
          name: { show: false },
          value: {
            fontSize: "32px",
            fontWeight: 600,
            offsetY: -20,
            color: "#1D2939",
            formatter: () =>
              `${(usedBytes / 1024 / 1024).toFixed(2)} MB`,
          },
        },
      },
    },
    stroke: { lineCap: "round" },
  }

  return (
    <div className={`${className} rounded-2xl border border-gray-200 bg-white px-5 pt-5 pb-10`}>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Storage Used
      </h3>

      <Chart
        options={options}
        series={series}
        type="radialBar"
        height={330}
      />

      <p className="mt-6 text-center text-sm text-gray-500">
        Total size of monitored directory
      </p>
    </div>
  )
}

export default RadialChart
