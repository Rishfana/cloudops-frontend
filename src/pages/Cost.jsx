import { useEffect } from "react";
import BarChartOne from "../components/chart/BarChartOne";

// --- Internal Components for Consistency ---
const BentoCard = ({ title, children, className = "", headerAction }) => (
  <div className={`bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col ${className}`}>
    <div className="px-6 py-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
      <h3 className="font-bold text-gray-800 text-lg">{title}</h3>
      {headerAction}
    </div>
    <div className="p-6 flex-1 relative">
      {children}
    </div>
  </div>
);

const StatTile = ({ label, value, subValue, icon }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-start justify-between transition-transform hover:-translate-y-1 duration-300">
    <div>
      <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
      <h4 className="text-2xl font-bold text-gray-900">{value}</h4>
      {subValue && <p className="text-xs text-green-600 font-semibold mt-1">{subValue}</p>}
    </div>
    <div className="p-3 rounded-xl bg-gray-50 text-gray-600">
      {icon}
    </div>
  </div>
);

function Cost({ costData = [] }) {

  useEffect(() => {}, []);

  // -- Calculations --
  const totalCost = costData.reduce((acc, item) => acc + item.totalCost, 0);
  const totalCpuSeconds = costData.reduce((acc, item) => acc + item.totalCpuSeconds, 0);
  const totalCpuHours = (totalCpuSeconds / 3600).toFixed(2);
  const activeWorkers = costData.length;
  const avgCostPerWorker = activeWorkers > 0 ? (totalCost / activeWorkers).toFixed(2) : "0.00";

  return (
    <div className="p-8 min-h-screen">
      <div className="max-w-[1600px] mx-auto space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Cost Analysis</h1>
          <p className="text-gray-500 mt-2">Track infrastructure spending and resource utilization.</p>
        </div>

        {/* 1. Global Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatTile
            label="Total Spending"
            value={`₹${totalCost.toFixed(2)}`}
            subValue="Cumulative"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <StatTile
            label="CPU Hours"
            value={`${totalCpuHours}h`}
            subValue="Processing time"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <StatTile
            label=" Workers"
            value={activeWorkers}
            subValue="Reporting nodes"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>}
          />
          <StatTile
            label="Avg. Cost / Node"
            value={`₹${avgCostPerWorker}`}
            subValue="Efficiency metric"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
          />
        </div>

        {/* 2. Main Chart Section */}
        <BentoCard
          title="Spending Distribution"
          className="min-h-[500px]"
          headerAction={<div className="flex gap-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-gray-500">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Cost
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-gray-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> CPU
            </span>
          </div>}
        >
          <div className="h-[400px] w-full">
            <BarChartOne costData={costData} className="w-full h-full" />
          </div>
        </BentoCard>

      </div>
    </div>
  );
}

export default Cost;
