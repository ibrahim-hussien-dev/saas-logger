import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../api/axios";
import { toast } from "react-hot-toast";
import { 
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Loader2, ArrowLeft, Terminal, Search, Filter, Play } from "lucide-react";
import useAuthStore from "../store/authStore";
import axios from "axios";

export default function Logs() {
  const { name: appName } = useParams();
  const { user } = useAuthStore();
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const abortControllerRef = useRef(null);
  
  // Create Log State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createData, setCreateData] = useState({ level: "INFO", message: "" });
  
  // Edit Log State
  const [showEditModal, setShowEditModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ id: "", level: "INFO", message: "" });
  
  // Filters
  const [level, setLevel] = useState("");
  const [search, setSearch] = useState("");
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLogs = async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setIsLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (level) params.append("level", level);

      const response = await axiosInstance.get(`/applications/${appName}/logs?${params.toString()}`, {
        signal: abortControllerRef.current.signal
      });
      
      if (response.data.logs) {
        setLogs(response.data.logs);
        if (response.data.totalPages) {
          setTotalPages(response.data.totalPages);
        }
      } else if (response.data.data) {
        setLogs(response.data.data);
      } else if (Array.isArray(response.data)) {
         setLogs(response.data);
      } else {
         setLogs([]);
      }
    } catch (error) {
      if (axios.isCancel(error)) return;
      toast.error("Failed to load logs");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateLog = async (e) => {
    e.preventDefault();
    if (!createData.message.trim()) return toast.error("Message is required");
    
    setIsCreating(true);
    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"}/applications/${appName}/logs`,
        createData,
        {
          headers: {
            "x-api-key": user?.apiKey,
            "Content-Type": "application/json"
          }
        }
      );
      toast.success("Log created successfully!");
      setShowCreateModal(false);
      setCreateData({ level: "INFO", message: "" });
      fetchLogs();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create log");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteLog = async (logId) => {
    if (!window.confirm("Are you sure you want to delete this log?")) return;
    
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await axiosInstance.delete(`/applications/${appName}/logs/${logId}`);
      toast.success("Log deleted successfully");
      fetchLogs();
    } catch (error) {
      toast.error("Failed to delete log");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditLog = async (e) => {
    e.preventDefault();
    if (!editData.message.trim()) return toast.error("Message is required");

    setIsEditing(true);
    try {
      await axiosInstance.put(`/applications/${appName}/logs/${editData.id}`, {
        level: editData.level,
        message: editData.message
      });
      toast.success("Log updated successfully!");
      setShowEditModal(false);
      fetchLogs();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update log");
    } finally {
      setIsEditing(false);
    }
  };

  const handleClearLogs = async () => {
    if (!window.confirm("Are you sure you want to delete ALL logs for this application? This action cannot be undone.")) {
      return;
    }
    
    setIsLoading(true);
    try {
      await axiosInstance.delete(`/applications/${appName}/logs`);
      toast.success("All logs cleared successfully");
      setPage(1);
      fetchLogs(); // let fetchLogs handle the state and loading toggle
    } catch (error) {
      toast.error("Failed to clear logs");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [appName, page, level]);

  // Client side filtering for search since backend might not have text search implemented yet
  const filteredLogs = Array.isArray(logs) ? logs.filter(log => 
    log?.message?.toLowerCase().includes(search.toLowerCase())
  ) : [];

  const getLevelColor = (level) => {
    switch (level) {
      case "ERROR": return "bg-red-100 text-red-800 border-red-200";
      case "WARN": return "bg-amber-100 text-amber-800 border-amber-200";
      case "INFO": return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const columns = [
    {
      accessorKey: "createdAt",
      header: "Time",
      cell: (info) => (
        <span className="text-gray-500 text-sm whitespace-nowrap">
          {new Date(info.getValue()).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: "level",
      header: "Level",
      cell: (info) => (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getLevelColor(info.getValue())}`}>
          {info.getValue()}
        </span>
      ),
    },
    {
      accessorKey: "message",
      header: "Message",
      cell: (info) => <span className="font-mono text-sm text-gray-800">{info.getValue()}</span>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (info) => (
        <div className="flex space-x-2">
          <button
            onClick={() => {
              setEditData({
                id: info.row.original._id,
                level: info.row.original.level,
                message: info.row.original.message
              });
              setShowEditModal(true);
            }}
            className="text-indigo-500 hover:text-indigo-700 font-medium text-xs bg-indigo-50 px-3 py-1 rounded transition-colors"
          >
            Edit
          </button>
          <button
            onClick={() => handleDeleteLog(info.row.original._id)}
            className="text-red-500 hover:text-red-700 font-medium text-xs bg-red-50 px-3 py-1 rounded transition-colors"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data: filteredLogs,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/applications" className="p-2 text-gray-400 hover:text-gray-900 bg-white rounded-full hover:bg-gray-100 transition-colors shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              {appName} <span className="mx-2 text-gray-300">/</span> Logs
            </h1>
            <p className="mt-1 text-sm text-gray-500">View and filter logs for this application.</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center shadow-sm"
          >
            <Play className="w-4 h-4 mr-2" />
            Create Log
          </button>
          <button
            onClick={handleClearLogs}
            disabled={logs.length === 0 || isLoading}
            className="bg-white border border-gray-200 text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm disabled:opacity-50"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search messages..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none w-full sm:w-64"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={level}
              onChange={(e) => { setLevel(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
            >
              <option value="">All Levels</option>
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading && logs.length === 0 ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>
      ) : filteredLogs.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center flex flex-col items-center">
          <div className="bg-gray-50 p-4 rounded-full mb-4">
            <Terminal className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No logs found</h3>
          <p className="text-gray-500 max-w-sm mx-auto">
            {search || level ? "No logs match your current filters." : "This application hasn't received any logs yet."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Controls */}
          <div className="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200">
             <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50"
             >
               Previous
             </button>
             <span className="text-sm text-gray-500">Page {page}</span>
             <button 
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
             >
               Next
             </button>
          </div>
        </div>
      )}

      {/* Create Log Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Create New Log</h2>
            <form onSubmit={handleCreateLog} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Log Level
                </label>
                <select
                  value={createData.level}
                  onChange={(e) => setCreateData({...createData, level: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                >
                  <option value="INFO">INFO</option>
                  <option value="WARN">WARN</option>
                  <option value="ERROR">ERROR</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  value={createData.message}
                  onChange={(e) => setCreateData({...createData, message: e.target.value})}
                  placeholder="e.g. Failed to connect to database"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-shadow resize-none"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => { setShowCreateModal(false); setCreateData({level: "INFO", message: ""}); }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center"
                >
                  {isCreating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                  Create Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Log Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Edit Log</h2>
            <form onSubmit={handleEditLog} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Log Level
                </label>
                <select
                  value={editData.level}
                  onChange={(e) => setEditData({...editData, level: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                >
                  <option value="INFO">INFO</option>
                  <option value="WARN">WARN</option>
                  <option value="ERROR">ERROR</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  value={editData.message}
                  onChange={(e) => setEditData({...editData, message: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-shadow resize-none"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isEditing}
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center"
                >
                  {isEditing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
