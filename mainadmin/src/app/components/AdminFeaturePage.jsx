"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import {
  CheckCircle,
  Clipboard,
  Download,
  ExternalLink,
  FileText,
  Eye,
  MoreVertical,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  X,
  XCircle,
  TrendingUp,
  Users,
  Activity,
  AlertCircle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";
import SuperLayout from "../SuperLayout/page";
import { statusStyles } from "../data/mainAdmin";
import { exportRowsToExcel } from "../lib/excel";
import { getUploadUrl } from "../lib/api";

const iconTones = [
  "bg-emerald-50 text-emerald-600 border-emerald-100",
  "bg-blue-50 text-blue-600 border-blue-100",
  "bg-amber-50 text-amber-600 border-amber-100",
  "bg-rose-50 text-rose-600 border-rose-100",
];

const getRowKey = (row, index) => row.id || row.name || row.caseId || row.orderId || index;

const isPlainValue = (value) =>
  value === null ||
  value === undefined ||
  ["string", "number", "boolean"].includes(typeof value);

const humanizeKey = (key) =>
  String(key || "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") return "Not available";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) {
    if (!value.length) return "Not available";
    if (value.every(isPlainValue)) return value.map(formatValue).join(", ");
    return `${value.length} item${value.length === 1 ? "" : "s"}`;
  }
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
};

const visibleEntries = (record) =>
  Object.entries(record || {}).filter(
    ([key, value]) => key !== "password" && key !== "raw" && value !== undefined
  );

const documentLabels = {
  fssaiDocument: "FSSAI License",
  gstDocument: "GST Certificate",
  panCard: "PAN Card",
  registrationCertificate: "Registration Certificate",
  cancelledCheque: "Cancelled Cheque",
  menuPdf: "Menu PDF",
  outletPhotos: "Outlet Photos",
  aadhaarFrontPhoto: "Aadhaar Front",
  aadhaarBackPhoto: "Aadhaar Back",
  drivingLicensePhoto: "Driving License",
  vehicleInsurance: "Vehicle Insurance",
  pucCertificate: "PUC Certificate",
  cancelledChequePhoto: "Cancelled Cheque",
  profilePhoto: "Profile Photo",
};

const documentKeyPattern = /(document|photo|certificate|cheque|pdf|panCard|aadhaar|insurance|license)/i;
const documentPathPattern =
  /^(https?:\/\/|\/uploads\/|uploads\/|data:image\/|data:application\/pdf|.*\.(pdf|png|jpe?g|webp|gif)(\?.*)?$)/i;

const getRowDocuments = (row) => {
  const source = row?.raw || row || {};
  return Object.entries(source).flatMap(([key, value]) => {
    if (!documentKeyPattern.test(key)) return [];
    const values = Array.isArray(value) ? value : value ? [value] : [];

    return values
      .filter((item) => typeof item === "string" && documentPathPattern.test(item.trim()))
      .map((item, index) => ({
        id: `${key}-${index}`,
        label: documentLabels[key] || humanizeKey(key),
        href: getUploadUrl(item),
      }));
  });
};

const renderCellValue = (row, column) => {
  if (typeof column.render === "function") return column.render(row);
  if (column.badge) return <StatusBadge value={row[column.key]} />;
  return formatValue(row[column.key]);
};

function DetailValue({ value, depth = 0 }) {
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <p className="text-sm font-medium text-slate-500">Not available</p>;
    }
    if (value.every(isPlainValue)) {
      return <p className="break-words text-sm font-semibold text-slate-900">{formatValue(value)}</p>;
    }
    return (
      <div className="space-y-3">
        {value.map((item, index) => (
          <div key={index} className="rounded-xl border border-slate-200/80 bg-white p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
              Item {index + 1}
            </p>
            <DetailValue value={item} depth={depth + 1} />
          </div>
        ))}
      </div>
    );
  }

  if (value && typeof value === "object") {
    const entries = visibleEntries(value);
    if (entries.length === 0) {
      return <p className="text-sm font-medium text-slate-500">Not available</p>;
    }
    return (
      <div className={depth === 0 ? "grid gap-3 sm:grid-cols-2" : "space-y-2.5"}>
        {entries.map(([key, nestedValue]) => (
          <div key={key} className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {humanizeKey(key)}
            </p>
            <div className="mt-1.5">
              <DetailValue value={nestedValue} depth={depth + 1} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return <p className="break-words text-sm font-semibold text-slate-800">{formatValue(value)}</p>;
}

export function StatusBadge({ value }) {
  const style = statusStyles[value] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
      {value}
    </span>
  );
}

function ViewDetailsPopup({ title, row, columns, onClose, onApprove, onReject, actionLoadingId }) {
  if (!row) return null;

  const fullRecord = row.raw || row;
  const columnKeys = new Set(columns.map((column) => column.key));
  const extraEntries = Object.entries(row).filter(
    ([key, value]) => key !== "raw" && !columnKeys.has(key) && isPlainValue(value)
  );
  const rawEntries = visibleEntries(fullRecord);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/50 px-2 py-3 backdrop-blur-xs sm:items-center sm:px-4 sm:py-6 animate-page-in">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
              Record Details
            </p>
            <h2 className="mt-0.5 break-words text-lg sm:text-xl font-bold text-slate-900">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            aria-label="Close view popup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-4 overflow-y-auto p-4 sm:p-6 bg-slate-50/40">
          <div className="grid gap-3 sm:grid-cols-2">
            {columns.map((column) => (
              <div key={column.key} className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {column.label}
                </p>
                <div className="mt-1.5 min-w-0 break-words text-sm font-semibold text-slate-900">
                  {renderCellValue(row, column)}
                </div>
              </div>
            ))}
          </div>

          {extraEntries.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
              <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Additional Fields
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {extraEntries.map(([key, value]) => (
                  <div key={key} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[180px_1fr] sm:gap-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {key}
                    </p>
                    <p className="break-words text-sm font-medium text-slate-800">
                      {formatValue(value)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
            <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Complete Backend Payload
              </p>
            </div>
            <div className="p-4">
              {rawEntries.length > 0 ? (
                <DetailValue value={fullRecord} />
              ) : (
                <p className="text-sm font-medium text-slate-500">No additional details found.</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-5 py-3.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto"
          >
            Close
          </button>
          {onApprove && (
            <button
              type="button"
              onClick={onApprove}
              disabled={actionLoadingId === row.id}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
            >
              <CheckCircle className="h-4 w-4" />
              Approve
            </button>
          )}
          {onReject && (
            <button
              type="button"
              onClick={onReject}
              disabled={actionLoadingId === row.id}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60 sm:w-auto"
            >
              <XCircle className="h-4 w-4" />
              Reject
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ConfirmRejectModal({ row, onCancel, onConfirm, loading }) {
  if (!row) return null;
  const label = row.name || row.account || row.restaurant || row.orderNumber || row.id || "this record";

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs animate-page-in">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 border border-rose-100">
          <AlertTriangle className="h-5 w-5 text-rose-600" />
        </div>
        <h3 className="text-center text-lg font-bold text-slate-900">Confirm Rejection</h3>
        <p className="mt-2 mb-6 text-center text-xs sm:text-sm text-slate-500">
          Are you sure you want to reject or suspend{" "}
          <span className="font-semibold text-slate-800">&quot;{label}&quot;</span>?
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {loading ? "Processing..." : "Yes, Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}

function RowActionMenu({
  open,
  row,
  canMutate,
  onClose,
  onView,
  onApprove,
  onReject,
  onCopy,
  onViewDocuments,
}) {
  if (!open) return null;
  const documents = getRowDocuments(row);

  const runAction = (callback) => {
    onClose?.();
    callback?.();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
      <button
        type="button"
        onClick={() => runAction(onView)}
        className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        <Eye className="h-4 w-4 text-slate-400" />
        View details
      </button>
      <button
        type="button"
        onClick={() => runAction(onCopy)}
        className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        <Clipboard className="h-4 w-4 text-slate-400" />
        Copy JSON
      </button>
      {documents.length > 0 && (
        <button
          type="button"
          onClick={() => runAction(onViewDocuments)}
          className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <FileText className="h-4 w-4 text-emerald-600" />
          View documents ({documents.length})
        </button>
      )}
      {canMutate && (
        <>
          <div className="border-t border-slate-100" />
          <button
            type="button"
            onClick={() => runAction(onApprove)}
            className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs sm:text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            <CheckCircle className="h-4 w-4" />
            Approve
          </button>
          <button
            type="button"
            onClick={() => runAction(onReject)}
            className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs sm:text-sm font-medium text-rose-700 hover:bg-rose-50"
          >
            <XCircle className="h-4 w-4" />
            Reject
          </button>
        </>
      )}
    </div>
  );
}

function DocumentsPopup({ row, onClose }) {
  if (!row) return null;

  const documents = getRowDocuments(row);
  const title = row.name || row.account || row.restaurant || row.title || "Uploaded documents";

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center bg-slate-900/50 px-2 py-3 backdrop-blur-xs sm:items-center sm:px-4 sm:py-6 animate-page-in">
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
              KYC &amp; Compliance Documents
            </p>
            <h2 className="mt-0.5 break-words text-lg sm:text-xl font-bold text-slate-900">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close documents popup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-4 sm:p-6 bg-slate-50/50">
          {documents.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No uploaded documents found for this record.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {documents.map((docItem) => {
                const isPdf = /\.pdf($|\?)/i.test(docItem.href);
                return (
                  <div
                    key={docItem.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {docItem.label}
                        </p>
                      </div>
                      <a
                        href={docItem.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-emerald-600" />
                        Open
                      </a>
                    </div>
                    <div className="aspect-[4/3] bg-slate-100">
                      {isPdf ? (
                        <iframe title={docItem.label} src={docItem.href} className="h-full w-full" />
                      ) : (
                        <img
                          src={docItem.href}
                          alt={docItem.label}
                          className="h-full w-full object-contain"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminFeaturePage({
  title,
  description,
  stats = [],
  rows = [],
  columns = [],
  primaryAction = "Export",
  secondaryAction = "Refresh",
  filters = ["All"],
  loading = false,
  error = "",
  onRefresh,
  onRowAction,
  actionLoadingId = null,
  children,
}) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [filter, setFilter] = useState(filters[0] || "All");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const [viewRow, setViewRow] = useState(null);
  const [documentsRow, setDocumentsRow] = useState(null);
  const [confirmRejectRow, setConfirmRejectRow] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim().toLowerCase());
      setPage(1);
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  const filteredRows = useMemo(() => {
    const list = rows.filter((row) => {
      const matchesQuery =
        !debouncedQuery ||
        Object.values(row).join(" ").toLowerCase().includes(debouncedQuery);
      const matchesFilter = filter === "All" || Object.values(row).includes(filter);
      return matchesQuery && matchesFilter;
    });

    if (!sortConfig.key) return list;

    return [...list].sort((a, b) => {
      const valA = String(a?.[sortConfig.key] ?? "").toLowerCase();
      const valB = String(b?.[sortConfig.key] ?? "").toLowerCase();
      if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [filter, debouncedQuery, rows, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);

  const canMutateRows = typeof onRowAction === "function";
  const closeRowMenu = () => setOpenMenu(null);

  const toggleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const toggleRowMenu = (event, key, row) => {
    event.stopPropagation();
    if (openMenu?.key === key) {
      closeRowMenu();
      return;
    }
    setOpenMenu({ key, row });
  };

  const handleView = (row) => {
    closeRowMenu();
    setViewRow(row);
    onRowAction?.("view", row);
  };

  const handleApprove = (row) => {
    closeRowMenu();
    onRowAction?.("approve", row);
  };

  const requestReject = (row) => {
    closeRowMenu();
    setConfirmRejectRow(row);
  };

  const confirmReject = () => {
    if (!confirmRejectRow) return;
    onRowAction?.("reject", confirmRejectRow);
    setConfirmRejectRow(null);
  };

  const handleCopy = async (row, key) => {
    closeRowMenu();
    const text = JSON.stringify(
      row.raw || row,
      (field, value) => (field === "password" ? undefined : value),
      2
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1300);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleExport = () => {
    exportRowsToExcel({
      filename: title,
      sheetName: title,
      rows: filteredRows,
      columns,
    });
  };

  const getStatIcon = (index, customIcon) => {
    if (customIcon) return customIcon;
    const icons = [Users, TrendingUp, Activity, AlertCircle];
    return icons[index % icons.length] || Shield;
  };

  return (
    <SuperLayout>
      <ViewDetailsPopup
        title={title}
        row={viewRow}
        columns={columns}
        onClose={() => setViewRow(null)}
        onApprove={canMutateRows && viewRow ? () => handleApprove(viewRow) : null}
        onReject={canMutateRows && viewRow ? () => requestReject(viewRow) : null}
        actionLoadingId={actionLoadingId}
      />
      <DocumentsPopup row={documentsRow} onClose={() => setDocumentsRow(null)} />
      <ConfirmRejectModal
        row={confirmRejectRow}
        onCancel={() => setConfirmRejectRow(null)}
        onConfirm={confirmReject}
        loading={Boolean(actionLoadingId && confirmRejectRow?.id === actionLoadingId)}
      />

      <div className="min-w-0 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="break-words text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-0.5 max-w-3xl text-xs sm:text-sm text-slate-500">
              {description}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              <span>{secondaryAction}</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 shadow-xs transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>{primaryAction}</span>
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-medium text-rose-800 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              <span className="break-words">{error}</span>
            </div>
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100 shrink-0"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {/* Stats Grid */}
        {stats.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat, index) => {
              const Icon = getStatIcon(index, stat.icon);
              const tone = iconTones[index % iconTones.length];
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-slate-300/80 transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
                        {stat.label}
                      </p>
                      <p className="mt-1.5 text-xl sm:text-2xl font-bold text-slate-900 truncate">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`p-2.5 rounded-xl border shrink-0 ${tone}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  {stat.change && (
                    <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="truncate">{stat.change}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {children}

        {/* Data Table Container */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          {/* Search & Filter Toolbar */}
          <div className="border-b border-slate-100 p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {title} Directory
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing {paginatedRows.length} of {filteredRows.length.toLocaleString("en-IN")} filtered records
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 outline-none transition-all"
                  placeholder={`Search ${title.toLowerCase()}...`}
                />
              </div>

              {filters.length > 1 && (
                <select
                  value={filter}
                  onChange={(event) => {
                    setFilter(event.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:border-emerald-500 focus:bg-white outline-none"
                >
                  {filters.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 outline-none"
              >
                <option value={15}>15 / page</option>
                <option value={30}>30 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold w-12">#</th>
                  {columns.map((column) => (
                    <th key={column.key} className="px-4 py-3 text-left font-semibold">
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors"
                      >
                        <span>{column.label}</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && rows.length === 0 ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-4 py-3.5">
                        <div className="h-4 w-6 bg-slate-200 rounded" />
                      </td>
                      {columns.map((c) => (
                        <td key={c.key} className="px-4 py-3.5">
                          <div className="h-4 w-24 bg-slate-100 rounded" />
                        </td>
                      ))}
                      <td className="px-4 py-3.5 text-right">
                        <div className="h-4 w-16 bg-slate-100 rounded ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length + 2} className="px-4 py-12 text-center">
                      <Search className="mx-auto h-6 w-6 text-slate-300 mb-2" />
                      <p className="text-sm font-semibold text-slate-800">No records found</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Try adjusting your search query or status filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((row, index) => {
                    const key = getRowKey(row, index);
                    const isMenuOpen = openMenu?.key === key;
                    const rowNum = (safePage - 1) * pageSize + index + 1;

                    return (
                      <Fragment key={key}>
                        <tr className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-3 text-xs font-semibold text-slate-400">
                            {rowNum}
                          </td>
                          {columns.map((column) => (
                            <td
                              key={column.key}
                              className="px-4 py-3 text-slate-700 max-w-[240px] break-words"
                            >
                              {renderCellValue(row, column)}
                            </td>
                          ))}
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="relative inline-flex items-center gap-1">
                              <button
                                onClick={() => handleView(row)}
                                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                                aria-label="View details"
                                title="View details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              {canMutateRows && (
                                <>
                                  <button
                                    onClick={() => handleApprove(row)}
                                    disabled={actionLoadingId === row.id}
                                    className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 disabled:opacity-40 transition-colors"
                                    aria-label="Approve"
                                    title="Approve"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => requestReject(row)}
                                    disabled={actionLoadingId === row.id}
                                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 disabled:opacity-40 transition-colors"
                                    aria-label="Reject"
                                    title="Reject"
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={(event) => toggleRowMenu(event, key, row)}
                                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
                                aria-label="More actions"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </button>
                              {copiedKey === key && (
                                <span className="absolute -top-6 right-0 rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                                  Copied
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                        {isMenuOpen && (
                          <tr className="bg-slate-50/50">
                            <td colSpan={columns.length + 2} className="px-4 py-2">
                              <div className="flex justify-end">
                                <div className="w-56">
                                  <RowActionMenu
                                    open={isMenuOpen}
                                    row={row}
                                    canMutate={canMutateRows}
                                    onClose={closeRowMenu}
                                    onView={() => handleView(row)}
                                    onApprove={() => handleApprove(row)}
                                    onReject={() => requestReject(row)}
                                    onCopy={() => handleCopy(row, key)}
                                    onViewDocuments={() => setDocumentsRow(row)}
                                  />
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="space-y-3 bg-slate-50/60 p-3 md:hidden">
            {loading && rows.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                <RefreshCw className="mx-auto mb-2 h-5 w-5 animate-spin text-emerald-600" />
                Loading {title.toLowerCase()}...
              </div>
            ) : paginatedRows.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                <Search className="mx-auto mb-2 h-5 w-5 text-slate-400" />
                No records found
              </div>
            ) : (
              paginatedRows.map((row, index) => {
                const key = getRowKey(row, index);
                const isMenuOpen = openMenu?.key === key;
                const rowNum = (safePage - 1) * pageSize + index + 1;

                return (
                  <div
                    key={key}
                    className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/70">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          #{rowNum}
                        </p>
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {columns[0] ? renderCellValue(row, columns[0]) : formatValue(row.id)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(event) => toggleRowMenu(event, key, row)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60"
                        aria-label="More actions"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 p-3.5">
                      {columns.slice(1, 5).map((column) => (
                        <div key={column.key} className="min-w-0">
                          <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            {column.label}
                          </span>
                          <span className="mt-0.5 block text-xs font-semibold text-slate-800 break-words">
                            {renderCellValue(row, column)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-3.5 py-2.5 bg-slate-50/40">
                      <button
                        onClick={() => handleView(row)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                      {canMutateRows && (
                        <>
                          <button
                            onClick={() => handleApprove(row)}
                            disabled={actionLoadingId === row.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 disabled:opacity-40"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            Approve
                          </button>
                          <button
                            onClick={() => requestReject(row)}
                            disabled={actionLoadingId === row.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>

                    {isMenuOpen && (
                      <div className="border-t border-slate-100 p-3 bg-slate-50">
                        <RowActionMenu
                          open={isMenuOpen}
                          row={row}
                          canMutate={canMutateRows}
                          onClose={closeRowMenu}
                          onView={() => handleView(row)}
                          onApprove={() => handleApprove(row)}
                          onReject={() => requestReject(row)}
                          onCopy={() => handleCopy(row, key)}
                          onViewDocuments={() => setDocumentsRow(row)}
                        />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="border-t border-slate-100 px-4 py-3 flex items-center justify-between gap-2 bg-white">
              <p className="text-xs text-slate-500">
                Page <span className="font-semibold text-slate-900">{safePage}</span> of{" "}
                <span className="font-semibold text-slate-900">{totalPages}</span>
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </SuperLayout>
  );
}
