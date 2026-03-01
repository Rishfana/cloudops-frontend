import React, { useEffect, useState } from "react";
import instance from "../lib/axios";

function Terminal() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchLogs();

    const interval = setInterval(fetchLogs, 3000); // poll every 3s
    return () => clearInterval(interval);
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await instance.get("/health/logs");
      setLogs(res.data);
    } catch (err) {
      console.error("Failed to load logs");
    }
  };

  return (
    <div className="bg-black rounded-md p-4 h-64 overflow-y-auto font-mono text-sm shadow-inner">
      {logs.map((log) => (
        <div key={log._id} className="leading-relaxed">
          <span className="text-green-400">
            [{formatTime(log.createdAt)}]
          </span>{" "}
          <span
            className={
              log.level === "error" ? "text-red-500" : "text-green-500"
            }
          >
            {log.message}
          </span>
        </div>
      ))}
    </div>
  );
}

export default Terminal;

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}
