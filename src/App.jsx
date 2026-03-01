import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { Toaster } from 'react-hot-toast';

import './App.css'
import DashboardLayout from './components/layouts/DashboardLayout'
import Health from './pages/Health'
import Storage from './pages/Storage'
import Cost from './pages/Cost'
import Dashboard from './pages/Dashboard';
import { useEffect } from 'react';
import { useState } from 'react';
import instance from './lib/axios';

function App() {
  const [apache, setApache] = useState(null)
  // const [storage, setStorage] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  //! storage 
  const [storageStats, setStorageStats] = useState(null)
  const [cleanupResult, setCleanupResult] = useState(null)
  const [selectedServer, setSelectedServer] = useState(null)

  useEffect(() => {
    let cancelled = false

    const fetchApache = async () => {
      try {
        const res = await instance.get("/health/apache")
        if (!cancelled) {
          setApache(res.data)
        }
      } catch (err) {
        console.error("Apache health check failed")
      }
    }

    // initial fetch
    fetchApache()

    //? poll every 10 seconds
    // const interval = setInterval(fetchApache, 15000)

    // return () => {
    //   cancelled = true
    //   clearInterval(interval)
    // }
  }, [])





  useEffect(() => {
    const fetchStorage = async () => {
      try {
        const res = await instance.get("/storage/status")
        setStorageStats(res.data)
      } catch (err) {
        console.error(err)
        setError("Failed to load storage data")
      } finally {
        setLoading(false)
      }
    }

    fetchStorage()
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
    // cleanupStorage()

    //? poll every 10 seconds
    // const interval = setInterval(cleanupStorage, 15000)

    // return () => {
    //   cancelled = true
    //   clearInterval(interval)
    // }
  }, [])


  const [costData, setCostData] = useState([]);

  useEffect(() => {
    instance.get("/cost/total").then(res => {
      setCostData(res.data);
    });

  }, []);




  const router = createBrowserRouter([
    {
      path: "/",
      element: <DashboardLayout />,
      children: [
        { path: '/', element: <Dashboard /> },
        { path: '/health', element: <Health apache={apache} storage={storageStats} loading={loading} error={error} /> },
        { path: '/storage', element: <Storage key={location.pathname} storageStats={storageStats} cleanupResult={cleanupResult} selectedServer={selectedServer} setSelectedServer={setSelectedServer} setStorageStats={setStorageStats} /> },
        { path: '/cost', element: <Cost key={location.pathname} costData={costData} /> },
      ]
    },
    { path: "*", element: <Navigate to="/" /> }
  ])

  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  )
}

export default App
