import BasicTableOne from "../components/table/BasicTableOne"

// Internal Bento Card Component (Consistent with Dashboard)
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

function Health({ apache, storage, loading, error }) {

  // -- Data Processing --
  const grouped = storage?.grouped ?? {}
  const allFiles = Object.values(grouped).flatMap(server =>
    (server.files ?? []).map(file => ({
      ...file,
      server: server.serverName || "",
    }))
  )

  const largestFiles = [...allFiles]
    .sort((a, b) => b.size - a.size)
    .slice(0, 10)


  // -- UI Helpers --
  const isRunning = apache?.status === 'running';

  return (
    <div className="p-8 min-h-screen">
      <div className="max-w-[1600px] mx-auto space-y-8">

        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight ml-1">Health Status</h1>

        <div className="">

          {/* Apache Service Status (Read Only) */}
          <div className="flex">
            <BentoCard title="Service Status" className="mb-5">
              <div className="">
                {/* Large Status Indicator */}
                <div className={`flex m-auto rounded-full  mb-6 shadow-2xl transition-all duration-500
                                    ${isRunning
                    ? 'bg-gradient-to-br from-green-400 w-12 h-12 to-emerald-600 shadow-emerald-200'
                    : 'bg-gradient-to-br from-red-400 w-12 h-12 to-rose-600 shadow-rose-200'
                  }`}>
                  {isRunning && (
                    <span className=" inset-0 rounded-full bg-emerald-400 animate-ping opacity-20"></span>
                  )}
                  <svg className="w-8 h-8 flex m-auto text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M12 5l7 7-7 7" /></svg>
                </div>

                <div className="text-center">
                  <h2 className="text-lg font-medium text-gray-500 mb-1">Apache Server</h2>
                  <h3 className={`text-xl font-bold ${isRunning ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {isRunning ? "Active" : "Stopped"}
                  </h3>
                </div>

                {apache?.lastRestartAt && (
                  <div className="mt-8 px-4 py-2 bg-gray-50 rounded-full border border-gray-100">
                    <p className="text-xs text-gray-400 font-mono tracking-wider">
                      Last Restarted: <span className="text-gray-700 font-bold">{new Date(apache.lastRestartAt).toLocaleTimeString()}</span>
                    </p>
                  </div>
                )}
              </div>
            </BentoCard>
          </div>

          {/* File Table Section */}
          <div className="">
            <BentoCard
              title="Large Files"
              headerAction={<span className="px-3 py-1 rounded-full bg-gray-100 text-xs font-bold text-gray-500">Top 10</span>}
              className="h-full"
            >
              <div className="overflow-x-auto">
                <BasicTableOne
                  largestFiles={largestFiles}
                  getFileName={getFileName}
                  formatKB={formatKB}
                  deleteFile={null}
                />
              </div>
            </BentoCard>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Health

// -- Utilities --
function formatKB(bytes) {
  return (bytes / 1024).toFixed(2)
}

function getFileName(path) {
  return path.split("\\").pop()
}
