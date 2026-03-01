import React, { useEffect, useState } from "react"
import RadialChart from "../components/chart/RadialChart"
import instance from "../lib/axios"
import toast from "react-hot-toast"
import BasicTableOne from "../components/table/BasicTableOne"
import { getPolicy } from "../lib/policy"

// --- Internal Components for Consistency ---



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
            {subValue && <p className="text-xs text-gray-400 font-mono mt-1">{subValue}</p>}
        </div>
        <div className="p-3 rounded-xl bg-gray-50 text-gray-600">
            {icon}
        </div>
    </div>
);

function Storage({ storageStats, cleanupResult, selectedServer, setSelectedServer, setStorageStats }) {
    const [policy, setPolicy] = useState(getPolicy());

    useEffect(() => {
        // window.location.reload();
    }, []);


    console.log(policy, 'policy');

    // -- Logic --
    if (!storageStats) return null

    const groupedServers = storageStats?.grouped || {}
    const allFiles = Object.values(groupedServers).flatMap(server => server.files)
    const totalFiles = allFiles.length
    const totalSize = allFiles.reduce((acc, f) => acc + f.size, 0)

    const deleteFile = async (serverKey, filePath) => {
        if (!window.confirm("Delete this file permanently?")) return

        try {
            const res = await instance.delete("/storage/delete", {
                data: { filePath }
            })
            toast.success(res.data.message)
            setStorageStats(prev => ({
                ...prev,
                grouped: {
                    ...prev.grouped,
                    [serverKey]: {
                        ...prev.grouped[serverKey],
                        files: prev.grouped[serverKey].files.filter(f => f.path !== filePath),
                        totalSize: prev.grouped[serverKey].totalSize - prev.grouped[serverKey].files.find(f => f.path === filePath).size
                    }
                }
            }))
        } catch (err) {
            toast.error("Failed to delete file")
            console.error(err)
        }
    }

    // -- Render --
    return (
        <div className="p-8 min-h-screen">
            <div className="max-w-[1600px] mx-auto space-y-8">

                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Storage Manager</h1>
                        <p className="text-gray-500 mt-2">Monitor disk usage and clean up artifacts across your fleet.</p>
                    </div>
                </div>

                {/* 1. Global Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatTile
                        label="Total Artifacts"
                        value={totalFiles}
                        icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>}
                    />
                    <StatTile
                        label="Total Consumption"
                        value={`${formatKB(totalSize)} KB`}
                        subValue="Across all nodes"
                        icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>}
                    />
                    <StatTile
                        label="Avg. File Size"
                        value={`${totalFiles > 0 ? formatKB(totalSize / totalFiles) : 0} KB`}
                        icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" /></svg>}
                    />
                </div>

                {/* 2. Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

                    {/* Left Col: Server Selection */}
                    <div className="lg:col-span-1">
                        <BentoCard title="" className="h">
                            <div className="space-y-3">
                                {Object.keys(groupedServers).map(serverKey => (
                                    <button
                                        key={serverKey}
                                        onClick={() => setSelectedServer(serverKey === selectedServer ? null : serverKey)}
                                        className={`w-full flex items-center justify-between p-4 rounded-xl transition-all duration-200 border
                                            ${selectedServer === serverKey
                                                ? "bg-gray-900 border-gray-900 text-white shadow-lg shadow-gray-200"
                                                : "bg-white border-gray-100 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${selectedServer === serverKey ? "bg-green-400" : "bg-gray-300"}`}></div>
                                            <span className="font-semibold">{serverKey}</span>
                                        </div>
                                        <span className={`text-xs ${selectedServer === serverKey ? "text-gray-400" : "text-gray-400"}`}>
                                            {groupedServers[serverKey].files.length} files
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </BentoCard>
                    </div>

                    {/* Right Cols: Visualization & Data */}
                    <div className="lg:col-span-3 space-y-8">

                        {/* Selected Server Analysis */}
                        {selectedServer ? (

                            <>
                                {/* Server Stats Row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


                                    <div className="space-y-6">
                                        <StatTile
                                            label=" Files"
                                            value={groupedServers[selectedServer].files.length}
                                            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>}
                                        />
                                        <StatTile
                                            label="Usage"
                                            value={`${formatKB(groupedServers[selectedServer].totalSize)} KB`}
                                            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>}
                                        />
                                    </div>
                                    <BentoCard title="" className="min-h-[300px]">
                                        <div className="flex items-center justify-center h-full">
                                            <div className="scale-110">
                                                <RadialChart usedBytes={totalSize} maxBytes={policy?.storage?.limit} />
                                            </div>
                                        </div>
                                    </BentoCard>
                                </div>


                            </>
                        ) : (
                            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-3xl h-full flex flex-col items-center justify-center text-gray-400 p-12">
                                <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1m-3.5 10l-1.5-1.5 2.5-2.5 2.5 2.5M21 17l-1.5 1.5M21 13h-4M5 7h14M7 7V5a2 2 0 012-2h6a2 2 0 012 2v2" /></svg>
                                <p className="text-lg font-medium">Select a node to view details</p>
                            </div>
                        )}

                    </div>
                </div>
                {selectedServer &&
                    <>
                        {/* File List */}
                        < BentoCard
                            title={`Files on ${selectedServer}`}
                            headerAction={<span className="text-xs font-mono text-gray-400">Manage artifacts</span>}
                        >
                            <div className="overflow-x-auto ">
                                <BasicTableOne
                                    largestFiles={[...groupedServers[selectedServer].files].sort((a, b) => b.size - a.size)}
                                    getFileName={getFileName}
                                    formatKB={formatKB}
                                    deleteFile={(filePath) => deleteFile(selectedServer, filePath)}
                                />
                            </div>
                        </BentoCard>
                    </>
                }
            </div>
        </div >
    )
}

export default Storage

// -------- helpers --------
function formatKB(bytes) {
    return (bytes / 1024).toFixed(2)
}

function getFileName(path) {
    return path.split("\\").pop()
}
