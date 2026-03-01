import React, { useEffect, useState } from 'react'
import instance from '../lib/axios';
import Terminal from '../components/Terminal';
import toast from 'react-hot-toast';
import { getPolicy } from '../lib/policy';

function Dashboard() {


    const [apache, setApache] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    //! storage 
    const [storageStats, setStorageStats] = useState(null)
    const [cleanupResult, setCleanupResult] = useState(null)


    const [workers, setWorkers] = useState([])
    const [workersLoading, setWorkersLoading] = useState(true)
    const [policy, setPolicy] = useState({});

    useEffect(() => {
        // Dynamic import helps if we want to code-split, 
        // but since policy is imported directly in lib, this is just a wrapper now.
        
            setPolicy(getPolicy());
 
    }, []);
    const [costData, setCostData] = useState([]);

    console.log(policy);

    useEffect(() => {
        let cancelled = false

        const fetchApache = async () => {
            try {
                const res = await instance.get("/health/apache")
                if (!cancelled) {
                    setApache(res.data)
                    console.log((res.data));
                }
            } catch (err) {
                console.error("Apache health check failed")
            }
        }
        // initial fetch
        fetchApache()

        // ? poll every 20 seconds
        const interval = setInterval(fetchApache, policy?.apache?.checkInterval || 20000)

        return () => {
            cancelled = true
            clearInterval(interval)
        }

    }, [])


    useEffect(() => {
        let cancelled = false
        const fetchStorage = async () => {
            try {
                const res = await instance.get("/storage/status")
                if (!cancelled) {
                    setStorageStats(res.data)
                    console.log((res.data));
                }
            } catch (err) {
                console.error(err)
                setError("Failed to load storage data")
            } finally {
                setLoading(false)
            }
        }

        fetchStorage()
        const interval = setInterval(fetchStorage,16000)

        return () => {
            cancelled = true
            clearInterval(interval)
        }
    }, [])


    useEffect(() => {
        let cancelled = false

        const cleanupStorage = async () => {
            try {
                const res = await instance.post("/storage/cleanup")
                if (!cancelled) {
                    setCleanupResult(res.data)
                }

                console.log(res);

            } catch (err) {
                console.error(err)
            }
        }

        // initial fetch
        cleanupStorage()
        const interval = setInterval(cleanupStorage, policy?.storage?.cleanupInterval || 25000)
        return () => {
            cancelled = true
            clearInterval(interval)
        }
    }, [])



    useEffect(() => {
        instance.get("/cost/total").then(res => {
            setCostData(res.data);
        });
    }, []);



    useEffect(() => {
        let cancelled = false
        const fetchWorkers = async () => {
            try {
                const res = await instance.get("/health/workers")
                if (!cancelled) {
                    setWorkers(res.data)
                    setWorkersLoading(false)
                }
            } catch (err) {
                console.error("Worker health check failed")
                setWorkersLoading(false)
            }
        }
        fetchWorkers()
        const interval = setInterval(fetchWorkers, policy?.workers?.checkInterval || 5000)

        return () => {
            cancelled = true
            clearInterval(interval)
        }
    }, [])

    if (
        loading ||
        !storageStats ||
        !storageStats.grouped ||
        !Array.isArray(costData)
    ) {
        return <div className="flex h-screen items-center justify-center text-gray-500 font-medium tracking-wide">Initializing dashboard...</div>
    }

    const allFiles = Object.values(storageStats?.grouped).flatMap(server => server.files)
    // const totalFiles = allFiles.length
    // const totalSize = allFiles?.reduce((acc, f) => acc + f.size, 0)

    let agents = { status: '3 / 3' }
    let percentage = { status: ((storageStats?.totalSize / (policy?.storage?.limit * 1024 * 1024)) * 100).toFixed(1) + '%' }
    let cost = { status: '₹ ' + costData.reduce((acc, item) => acc + item.totalCost, 0).toFixed(2) }
    let moniterd = { status: 'Apache, Storage' }

    const handleWorkerAction = async (action) => {
        try {
            const res = await instance.post(`/health/workers/${action}`);
            toast.success(res.data.message);
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || `Failed to ${action} workers`);
        }
    };


    const limitMB = policy?.storage?.limit;
    const usedMB = storageStats?.totalSize / 1024 / 1024;
    const recoverSpaceMB = Number((limitMB - usedMB).toFixed(2));

    // --- Internal Components for Redesign ---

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

    const StatTile = ({ label, value, subValue, iconColor = "bg-gray-100 text-gray-600", icon }) => (
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-start justify-between transition-transform hover:-translate-y-1 duration-300">
            <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
                <h4 className="text-2xl font-bold text-gray-900">{value}</h4>
                {subValue && <p className="text-xs text-green-600 font-semibold mt-1">{subValue}</p>}
            </div>
            <div className={`p-3 rounded-xl ${iconColor}`}>
                {/* Generic Icon Placeholder - can be customized */}
                {icon || <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
            </div>
        </div>
    );

    const WorkerRow = ({ worker }) => (
        <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${worker.running ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                </div>
                <div>
                    <h5 className="font-semibold text-gray-800 text-sm">{worker.name}</h5>
                    <p className="text-xs text-gray-400 font-mono">PID: {worker.pid}</p>
                </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${worker.running ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {worker.running ? 'Active' : 'Stopped'}
            </span>
        </div>
    );


    return (
        <div className="p-8  min-h-screen">
            <div className="max-w-[1600px] mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">System Dashboard</h1>
                        {/* <p className="text-gray-500 mt-2">Real-time infrastructure monitoring</p> */}
                    </div>
                </div>

                {/* 1. Key Metrics Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatTile
                        label="Active Agents"
                        value={agents.status}
                        iconColor="bg-gray-900 text-white"
                    />
                    <StatTile
                        label="Monitor Scope"
                        value={moniterd.status}
                        iconColor="bg-gray-900 text-white"
                    />
                    <StatTile
                        label="Storage Used"
                        value={percentage.status}
                        subValue={`${(storageStats.totalSize / 1024 / 1024).toFixed(1)} MB / ${limitMB} MB`}
                        iconColor="bg-gray-900 text-white"
                        icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>}

                    />
                    <StatTile
                        label="Est. Cost"
                        value={cost.status}
                        iconColor="bg-gray-900 text-white"
                        icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}

                    />
                </div>

                {/* 2. Main Bento Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">

                    {/* Left Col: Apache & Storage Health (Takes 2 cols on wide) */}
                    <div className="lg:col-span-2 xl:col-span-2 space-y-6">

                        {/* Apache Card */}
                        <BentoCard title="Apache Server Status" className="min-h-[200px]" headerAction={
                            <div className="flex items-center gap-2">
                                <span className={`flex h-3 w-3 rounded-full ${apache?.status === 'running' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'}`}></span>
                                <p className='text-xs font-semibold text-gray-500'>{apache?.status === 'running' ? 'Running' : 'Stopped'}</p>
                            </div   >
                        }>
                            {/* <p>{apache?.status}</p> */}
                            <div className="grid grid-cols-2 gap-8 h-full items-center">
                                <div className="space-y-4">
                                    <div className="flex justify-between border-b border-gray-100 pb-2">
                                        <span className="text-gray-500 text-sm">Port</span>
                                        <span className="font-mono font-medium text-gray-900">80</span>
                                    </div>
                                    <div className="flex justify-between border-b border-gray-100 pb-2">
                                        <span className="text-gray-500 text-sm">Restart Count</span>
                                        <span className="font-mono font-medium text-gray-900">{apache?.restartCount ?? 0}</span>
                                    </div>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                                    <span className="text-xs text-gray-400 uppercase tracking-widest font-semibold mb-2">Last Restart</span>
                                    <span className="text-sm font-medium text-gray-700">
                                        {apache?.lastRestartAt ? new Date(apache.lastRestartAt).toLocaleString() : 'Never'}
                                    </span>
                                </div>
                            </div>
                        </BentoCard>

                        {/* Storage Optimization Card */}
                        <BentoCard title="Storage Optimization">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <p className="text-3xl font-bold text-gray-900">{recoverSpaceMB} <span className="text-lg text-gray-400 font-normal">MB</span></p>
                                    <p className="text-sm text-gray-500">Space Recovered </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-gray-900">{cleanupResult?.deletedCount ?? 0}</p>
                                    <p className="text-sm text-gray-500">Files Cleaned</p>
                                </div>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                <div className="bg-gray-900 h-2.5 rounded-full transition-all duration-1000" style={{ width: percentage.status }}></div>
                            </div>
                            <div className="flex justify-between mt-2 text-xs text-gray-400">
                                <span>0 MB</span>
                                <span>{limitMB} MB Limit</span>
                            </div>
                        </BentoCard>
                    </div>



                    {/* Middle Col: Worker Fleet */}
                    <div className="">
                        <BentoCard title="Worker Fleet" className="h-full" headerAction={
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleWorkerAction('start')}
                                    className="px-3 py-1.5 text-xs font-bold bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition-colors shadow-sm"
                                >
                                    Start Fleet
                                </button>
                                <button
                                    onClick={() => handleWorkerAction('stop')}
                                    className="px-3 py-1.5 text-xs font-bold bg-white text-red-600 border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-100 transition-colors"
                                >
                                    Stop
                                </button>
                            </div>
                        }>
                            {workersLoading ? (
                                <div className="animate-pulse space-y-4">
                                    {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl"></div>)}
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {workers.map(worker => (
                                        <WorkerRow key={worker.name} worker={worker} />
                                    ))}
                                    {workers.length === 0 && <div className="text-center py-10 text-gray-400">No workers active</div>}
                                </div>
                            )}
                            <div className="mt-6 pt-4 border-t border-gray-50 text-center">
                                {/* <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Auto-Scaling Enabled</span> */}
                            </div>
                        </BentoCard>
                    </div>

                    {/* Right Col: Analytics / Visualization */}
                    {/* <div className="lg:col-span-3 xl:col-span-1">
                        <BentoCard title="Capacity" className="h-full">
                            <div className="flex flex-col items-center justify-center p-4">
                                <div className="scale-110">
                                    <RadialChart usedBytes={totalSize} />
                                </div>
                                <div className="mt-8 text-center bg-gray-50 p-4 rounded-xl w-full">
                                    <p className="text-sm text-gray-500 mb-1">Total Files Indexed</p>
                                    <p className="text-2xl font-bold text-gray-900">{totalFiles}</p>
                                </div>
                            </div>
                        </BentoCard>
                    </div> */}

                </div>

                {/* 3. System Logs (Full Width) */}
                <div className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
                    {/* <div className="px-6 py-4 bg-gray-900 border-b border-gray-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
                            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
                            <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
                            <span className="ml-3 text-sm font-mono text-gray-400">system-logs.txt</span>
                        </div>
                        <span className="text-xs text-gray-500 font-mono">Live Stream</span>
                    </div> */}
                    <Terminal storageMessage={cleanupResult?.message} apacheMessage={apache?.message} />
                </div>

            </div>
        </div>
    )
}

export default Dashboard
