import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, X } from "lucide-react";
import axiosInstance from "../api/axios";

export default function Logs() {
  console.count("LogsPage render");

  const { name } = useParams();
  const applicationId = name ?? "";

  let userFromStorage = {};
  try {
    userFromStorage = JSON.parse(localStorage.getItem("user") || "{}") || {};
  } catch (parseError) {
    console.log("LogsPage user parse failed", { parseError });
    userFromStorage = {};
  }

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createMode, setCreateMode] = useState("one");
  const [createMessage, setCreateMessage] = useState("");
  const [createLevel, setCreateLevel] = useState("INFO");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editLogId, setEditLogId] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [editLevel, setEditLevel] = useState("INFO");

  const lockRef = useRef(false);
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  const fetchLogs = async (requestedPage = page) => {
    console.log("fetchLogs called", { applicationId, requestedPage });

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (isMountedRef.current) {
      setLoading(true);
      setError("");
    }

    try {
      const response = await axiosInstance.get(
        `/applications/${applicationId}/logs`,
        {
          params: {
            page: requestedPage,
            limit: 15,
          },
          signal: controller.signal,
        },
      );

      const responseLogs = Array.isArray(response?.data?.logs)
        ? response?.data?.logs
        : Array.isArray(response?.data)
          ? response?.data
          : [];

      const responsePage = Number(response?.data?.page || requestedPage || 1);
      const responseTotalPages = Math.max(
        1,
        Number(response?.data?.totalPages || 1),
      );

      if (isMountedRef.current) {
        setLogs(Array.isArray(responseLogs) ? responseLogs : []);
        setPage(responsePage > 0 ? responsePage : 1);
        setTotalPages(responseTotalPages);
      }
    } catch (fetchError) {
      const isCancelled =
        fetchError?.code === "ERR_CANCELED" ||
        fetchError?.name === "CanceledError";

      if (!isCancelled && isMountedRef.current) {
        setError(fetchError?.response?.data?.message || "Failed to fetch logs.");
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }

      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  const createOneLog = async () => {
    console.log("createOneLog called", { applicationId, createLevel });

    if (lockRef.current) {
      return;
    }

    const normalizedMessage = createMessage.trim();
    if (!normalizedMessage) {
      setError("Log name/message is required.");
      return;
    }

    lockRef.current = true;

    if (isMountedRef.current) {
      setLoading(true);
      setError("");
    }

    try {
      await axiosInstance.post(
        `/applications/${applicationId}/logs`,
        {
          level: createLevel,
          message: normalizedMessage,
        },
        {
          headers: {
            "x-api-key": userFromStorage?.apiKey ?? "",
          },
        },
      );

      if (isMountedRef.current) {
        setCreateModalOpen(false);
      }

      await fetchLogs(page);
    } catch (createError) {
      if (isMountedRef.current) {
        setError(
          createError?.response?.data?.message || "Failed to create one log.",
        );
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
      lockRef.current = false;
    }
  };

  const createTenLogs = async () => {
    console.log("createTenLogs called", { applicationId, createLevel });

    if (lockRef.current) {
      return;
    }

    const normalizedMessage = createMessage.trim();
    if (!normalizedMessage) {
      setError("Log name/message is required.");
      return;
    }

    lockRef.current = true;

    if (isMountedRef.current) {
      setLoading(true);
      setError("");
    }

    try {
      for (let index = 0; index < 10; index += 1) {
        await axiosInstance.post(
          `/applications/${applicationId}/logs`,
          {
            level: createLevel,
            message: `${normalizedMessage} #${index + 1}`,
          },
          {
            headers: {
              "x-api-key": userFromStorage?.apiKey ?? "",
            },
          },
        );
      }

      if (isMountedRef.current) {
        setCreateModalOpen(false);
      }

      await fetchLogs(page);
    } catch (createError) {
      if (isMountedRef.current) {
        setError(
          createError?.response?.data?.message || "Failed to create ten logs.",
        );
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
      lockRef.current = false;
    }
  };

  const deleteLog = async (logId) => {
    console.log("deleteLog called", { applicationId, logId });

    if (!logId) {
      return;
    }

    if (lockRef.current) {
      return;
    }

    lockRef.current = true;

    if (!window.confirm("Delete this log?")) {
      lockRef.current = false;
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError("");
    }

    try {
      await axiosInstance.delete(`/applications/${applicationId}/logs/${logId}`);

      const nextPage = Array.isArray(logs) && logs.length === 1 && page > 1
        ? page - 1
        : page;

      await fetchLogs(nextPage);
    } catch (deleteError) {
      if (isMountedRef.current) {
        setError(deleteError?.response?.data?.message || "Failed to delete log.");
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
      lockRef.current = false;
    }
  };

  const updateLog = async () => {
    console.log("updateLog called", { applicationId, editLogId, editLevel });

    if (lockRef.current) {
      return;
    }

    const normalizedMessage = editMessage.trim();
    if (!editLogId || !normalizedMessage) {
      setError("Valid log message is required.");
      return;
    }

    lockRef.current = true;

    if (isMountedRef.current) {
      setLoading(true);
      setError("");
    }

    try {
      await axiosInstance.put(`/applications/${applicationId}/logs/${editLogId}`, {
        level: editLevel,
        message: normalizedMessage,
      });

      if (isMountedRef.current) {
        setEditModalOpen(false);
      }

      await fetchLogs(page);
    } catch (updateError) {
      if (isMountedRef.current) {
        setError(updateError?.response?.data?.message || "Failed to update log.");
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
      lockRef.current = false;
    }
  };

  const goToPage = async (nextPage) => {
    if (loading || lockRef.current) {
      return;
    }

    const safeNextPage = Math.max(1, Math.min(nextPage, totalPages));
    if (safeNextPage === page) {
      return;
    }

    await fetchLogs(safeNextPage);
  };

  const openCreateModal = (mode) => {
    if (loading || lockRef.current) {
      return;
    }
    setCreateMode(mode === "ten" ? "ten" : "one");
    setCreateMessage("");
    setCreateLevel("INFO");
    setCreateModalOpen(true);
  };

  const openEditModal = (log) => {
    if (!log?._id || loading || lockRef.current) {
      return;
    }
    setEditLogId(log?._id || "");
    setEditMessage(log?.message || "");
    setEditLevel(log?.level || "INFO");
    setEditModalOpen(true);
  };

  const onSubmitCreate = async (event) => {
    event.preventDefault();
    if (createMode === "ten") {
      await createTenLogs();
      return;
    }
    await createOneLog();
  };

  const onSubmitEdit = async (event) => {
    event.preventDefault();
    await updateLog();
  };

  useEffect(() => {
    isMountedRef.current = true;
    fetchLogs(1);

    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [applicationId]);

  const safeLogs = Array.isArray(logs) ? logs : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/applications"
            className="p-2 text-gray-400 hover:text-gray-900 bg-white rounded-full hover:bg-gray-100 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {applicationId} Logs
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Backend-synced log list with simple stable controls.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openCreateModal("one")}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
          >
            Create One Log
          </button>
          <button
            type="button"
            onClick={() => openCreateModal("ten")}
            disabled={loading}
            className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
          >
            Create 10 Logs
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Level
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Created At
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {Array.isArray(safeLogs) && safeLogs.length > 0 ? (
                safeLogs.map((log) => (
                  <tr key={log?._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900 font-mono">
                      {log?.message ?? "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {log?.level ?? "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">
                      {log?.createdAt
                        ? new Date(log?.createdAt).toLocaleString()
                        : "-"}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => openEditModal(log)}
                          disabled={loading || !log?._id}
                          className="text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteLog(log?._id)}
                          disabled={loading || !log?._id}
                          className="text-red-600 hover:text-red-700 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-10 text-center text-sm text-gray-500"
                  >
                    {loading ? "Loading logs..." : "No logs found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-3">
          <button
            type="button"
            onClick={() => goToPage(page - 1)}
            disabled={loading || page <= 1}
            className="rounded-md border border-gray-300 bg-white px-3 py-1 text-sm text-gray-700 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page} of {Math.max(1, totalPages)}
          </span>
          <button
            type="button"
            onClick={() => goToPage(page + 1)}
            disabled={loading || page >= totalPages}
            className="rounded-md border border-gray-300 bg-white px-3 py-1 text-sm text-gray-700 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {createModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {createMode === "ten" ? "Create 10 Logs" : "Create One Log"}
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                disabled={loading}
                className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={onSubmitCreate} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Log Name / Message
                </label>
                <input
                  type="text"
                  value={createMessage}
                  onChange={(event) => setCreateMessage(event.target.value)}
                  placeholder="e.g. payment-processed"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  maxLength={200}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Log Type
                </label>
                <select
                  value={createLevel}
                  onChange={(event) => setCreateLevel(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="INFO">INFO</option>
                  <option value="WARN">WARN</option>
                  <option value="ERROR">ERROR</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  disabled={loading}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {createMode === "ten" ? "Create 10" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {editModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Edit Log</h2>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                disabled={loading}
                className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={onSubmitEdit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Log Name / Message
                </label>
                <input
                  type="text"
                  value={editMessage}
                  onChange={(event) => setEditMessage(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  maxLength={200}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Log Type
                </label>
                <select
                  value={editLevel}
                  onChange={(event) => setEditLevel(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="INFO">INFO</option>
                  <option value="WARN">WARN</option>
                  <option value="ERROR">ERROR</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  disabled={loading}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
