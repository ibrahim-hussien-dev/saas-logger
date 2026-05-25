import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import axiosInstance from "../api/axios";
import { toast } from "react-hot-toast";
import { 
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Trash2, Plus, Loader2, AppWindow, Eye } from "lucide-react";
import { Link } from "react-router-dom";

const schema = z.object({
  name: z.string().min(3, { message: "Application name must be at least 3 characters" })
    .regex(/^\S+$/, { message: "Application name cannot contain whitespace" }),
});

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const fetchApplications = async () => {
    try {
      const response = await axiosInstance.get("/applications");
      setApplications(response.data);
    } catch (error) {
      toast.error("Failed to load applications");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const onSubmit = async (data) => {
    setIsCreating(true);
    try {
      await axiosInstance.post("/applications", data);
      toast.success("Application created successfully!");
      setShowModal(false);
      reset();
      fetchApplications();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create application");
    } finally {
      setIsCreating(false);
    }
  };

  const deleteApplication = async (name) => {
    if (!window.confirm(`Are you sure you want to delete '${name}'? This will also delete all its logs.`)) {
      return;
    }
    
    try {
      await axiosInstance.delete(`/applications/${name}`);
      toast.success("Application deleted successfully");
      fetchApplications();
    } catch (error) {
      toast.error("Failed to delete application");
    }
  };

  const columns = [
    {
      accessorKey: "name",
      header: "Application Name",
      cell: (info) => <span className="font-semibold text-gray-900">{info.getValue()}</span>,
    },
    {
      accessorKey: "createdAt",
      header: "Created At",
      cell: (info) => new Date(info.getValue()).toLocaleDateString(),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (info) => (
        <div className="flex items-center space-x-2">
          <Link
            to={`/applications/${info.row.original.name}/logs`}
            className="text-indigo-500 hover:text-indigo-700 transition-colors p-2 hover:bg-indigo-50 rounded-full"
            title="View Logs"
          >
            <Eye className="w-5 h-5" />
          </Link>
          <button
            onClick={() => deleteApplication(info.row.original.name)}
            className="text-red-500 hover:text-red-700 transition-colors p-2 hover:bg-red-50 rounded-full"
            title="Delete Application"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data: applications,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (isLoading) {
    return <div className="flex h-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your applications and start logging.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create App
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center flex flex-col items-center">
          <div className="bg-indigo-50 p-4 rounded-full mb-4">
            <AppWindow className="w-8 h-8 text-indigo-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No applications yet</h3>
          <p className="text-gray-500 max-w-sm mx-auto mb-6">Create your first application to get started with logging and monitoring.</p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Application
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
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
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Create Application</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Application Name
                </label>
                <input
                  {...register("name")}
                  type="text"
                  placeholder="e.g. payment-service"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-shadow"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
                <p className="mt-2 text-xs text-gray-500">Must be unique and contain no spaces.</p>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); reset(); }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center"
                >
                  {isCreating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
