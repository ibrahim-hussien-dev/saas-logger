import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuthStore from "../store/authStore";
import axiosInstance from "../api/axios";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from "recharts";
import { Activity, AlertTriangle, CheckCircle, Terminal } from "lucide-react";
import { toast } from "react-hot-toast";

const COLORS = ['#10B981', '#F59E0B', '#EF4444'];

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    totalApps: 0,
    totalLogs: 0,
    logsByLevel: [
      { name: "INFO", value: 0 },
      { name: "WARN", value: 0 },
      { name: "ERROR", value: 0 },
    ],
    recentLogs: []
  });
  const [isLoading, setIsLoading] = useState(true);

  // In a real application, we would have a specific /api/v1/dashboard endpoint
  // For this milestone, we will fetch applications and aggregate data if possible,
  // or just show empty/mocked states if no data is available.
  
  useEffect(() => {
    let isMounted = true;
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const response = await axiosInstance.get("/dashboard/stats");
        if (!isMounted) return;
        const data = response.data;
        
        setStats({
          totalApps: data.totalApps,
          totalLogs: data.totalLogs,
          logsByLevel: [
            { name: "INFO", value: data.infoCount },
            { name: "WARN", value: data.warnCount },
            { name: "ERROR", value: data.errorCount },
          ],
          timelineData: data.timelineData
        });
      } catch (error) {
        if (isMounted) toast.error("Failed to load dashboard data");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchDashboardData();
    return () => { isMounted = false; };
  }, []);

  if (isLoading) {
    return <div className="flex h-full items-center justify-center">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-gray-500">Welcome back, {user?.username}. Here's what's happening with your applications.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/applications" className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 p-6 flex items-center hover:-translate-y-1 transition-all cursor-pointer group">
          <div className="p-3 bg-indigo-50 group-hover:bg-indigo-100 text-indigo-600 rounded-xl mr-4 transition-colors">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">Total Applications</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalApps}</p>
          </div>
        </Link>
        
        <Link to="/applications" className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 p-6 flex items-center hover:-translate-y-1 transition-all cursor-pointer group">
          <div className="p-3 bg-green-50 group-hover:bg-green-100 text-green-600 rounded-xl mr-4 transition-colors">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">Total Logs</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalLogs}</p>
          </div>
        </Link>

        <Link to="/applications" className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 p-6 flex items-center hover:-translate-y-1 transition-all cursor-pointer group">
          <div className="p-3 bg-amber-50 group-hover:bg-amber-100 text-amber-600 rounded-xl mr-4 transition-colors">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">Warning Rate</p>
            <p className="text-2xl font-bold text-gray-900">
              {stats.totalLogs > 0 ? Math.round((stats.logsByLevel.find(l => l.name === 'WARN')?.value || 0) / stats.totalLogs * 100) : 0}%
            </p>
          </div>
        </Link>

        <Link to="/applications" className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 p-6 flex items-center hover:-translate-y-1 transition-all cursor-pointer group">
          <div className="p-3 bg-red-50 group-hover:bg-red-100 text-red-600 rounded-xl mr-4 transition-colors">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">Error Rate</p>
            <p className="text-2xl font-bold text-gray-900">
              {stats.totalLogs > 0 ? Math.round((stats.logsByLevel.find(l => l.name === 'ERROR')?.value || 0) / stats.totalLogs * 100) : 0}%
            </p>
          </div>
        </Link>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Line Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Log Volume (Last 7 Days)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.timelineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="logs" stroke="#4f46e5" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Logs by Level</h2>
          <div className="h-72 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.logsByLevel}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.logsByLevel.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* API Key Section */}
      <div className="bg-indigo-600 rounded-2xl shadow-lg p-8 text-white flex flex-col md:flex-row items-center justify-between">
        <div>
          <h3 className="text-xl font-bold mb-2">Your API Key</h3>
          <p className="text-indigo-200 text-sm max-w-md">Use this key to authenticate your SDK and send logs from your applications to the platform.</p>
        </div>
        <div className="mt-6 md:mt-0 flex items-center bg-indigo-800/50 rounded-lg p-2 w-full md:w-auto">
          <code className="px-4 py-2 text-indigo-100 font-mono text-sm break-all">
            {user?.apiKey || "********************************"}
          </code>
          <button 
            onClick={() => {
              navigator.clipboard.writeText(user?.apiKey);
              toast.success("API Key copied to clipboard!");
            }}
            className="ml-2 bg-indigo-500 hover:bg-indigo-400 px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap"
          >
            Copy
          </button>
        </div>
      </div>

    </div>
  );
}
