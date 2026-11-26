
"use client";

import { useMemo, useState } from "react";
import * as XLSX from "xlsx";

import {
    IconSearch,
    IconChevronDown,
    IconChevronLeft,
    IconChevronRight,
    IconChevronsLeft,
    IconChevronsRight,
    IconArrowUp,
    IconArrowDown,
    IconArrowsSort,
    IconDownload,
    IconFileSpreadsheet,
    IconFilter,
    IconRefresh,
    IconTrash,
    IconX,
    IconDatabase,
    IconLoader2,
} from "@tabler/icons-react";

export default function DataTable({
    title = "Data Table",
    description = "Manage and view your records.",
    columns = [],
    data = [],
    loading = false,
    filterOptions = [],
    filterKey = "status",
    searchPlaceholder = "Search records...",
    emptyMessage = "No records found.",
    pageSizeOptions = [10, 25, 50, 100],
    defaultPageSize = 10,
    exportFileName = "admin-data",
    exportColumns = [],
    onBulkDelete,
    onRefresh,
    toolbarActions,
}) {
    const [sorting, setSorting] = useState({
        id: "",
        desc: false,
    });

    const [globalFilter, setGlobalFilter] = useState("");
    const [activeFilter, setActiveFilter] = useState("");
    const [rowSelection, setRowSelection] = useState({});
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(defaultPageSize);
    const [exportMenuOpen, setExportMenuOpen] = useState(false);
    const [bulkDeleting, setBulkDeleting] = useState(false);

    const getRowId = (row, index) => String(row.id ?? index);

    const getValue = (row, column) => {
        if (typeof column.accessorFn === "function") {
            return column.accessorFn(row);
        }

        if (column.accessorKey) {
            return row[column.accessorKey];
        }

        return "";
    };

    const filteredRows = useMemo(() => {
        let result = [...data];

        if (globalFilter.trim()) {
            const search = globalFilter.trim().toLowerCase();

            result = result.filter((row) =>
                Object.values(row).some((value) =>
                    String(value ?? "").toLowerCase().includes(search)
                )
            );
        }

        if (activeFilter) {
            result = result.filter(
                (row) =>
                    String(row[filterKey] ?? "") === String(activeFilter)
            );
        }

        return result;
    }, [data, globalFilter, activeFilter, filterKey]);

    const sortedRows = useMemo(() => {
        if (!sorting.id) return filteredRows;

        const column = columns.find(
            (item) => (item.id || item.accessorKey) === sorting.id
        );

        if (!column) return filteredRows;

        return [...filteredRows].sort((a, b) => {
            const valueA = getValue(a, column);
            const valueB = getValue(b, column);

            if (valueA == null && valueB == null) return 0;
            if (valueA == null) return sorting.desc ? -1 : 1;
            if (valueB == null) return sorting.desc ? 1 : -1;

            let comparison = 0;

            if (
                typeof valueA === "number" &&
                typeof valueB === "number"
            ) {
                comparison = valueA - valueB;
            } else {
                comparison = String(valueA).localeCompare(
                    String(valueB),
                    undefined,
                    {
                        numeric: true,
                        sensitivity: "base",
                    }
                );
            }

            return sorting.desc ? -comparison : comparison;
        });
    }, [filteredRows, sorting, columns]);

    const pageCount = Math.max(
        Math.ceil(sortedRows.length / pageSize),
        1
    );

    const currentPageIndex = Math.min(pageIndex, pageCount - 1);

    const currentPageRows = useMemo(() => {
        const start = currentPageIndex * pageSize;

        return sortedRows.slice(start, start + pageSize);
    }, [sortedRows, currentPageIndex, pageSize]);

    const selectedRows = useMemo(() => {
        return data.filter((row, index) =>
            Boolean(rowSelection[getRowId(row, index)])
        );
    }, [data, rowSelection]);

    const selectedCount = selectedRows.length;

    const currentPageSelectedCount = currentPageRows.filter(
        (row, index) =>
            Boolean(
                rowSelection[
                    getRowId(row, currentPageIndex * pageSize + index)
                ]
            )
    ).length;

    const allPageSelected =
        currentPageRows.length > 0 &&
        currentPageSelectedCount === currentPageRows.length;

    const somePageSelected =
        currentPageSelectedCount > 0 && !allPageSelected;

    const hasActiveFilters =
        Boolean(globalFilter) ||
        Boolean(activeFilter) ||
        Boolean(sorting.id);

    const handleSort = (column) => {
        if (column.enableSorting === false) return;

        const id = column.id || column.accessorKey;

        if (!id) return;

        setSorting((previous) => ({
            id,
            desc: previous.id === id ? !previous.desc : false,
        }));

        setPageIndex(0);
    };

    const handleSelectAll = () => {
        setRowSelection((previous) => {
            const next = { ...previous };

            if (allPageSelected) {
                currentPageRows.forEach((row, index) => {
                    delete next[
                        getRowId(row, currentPageIndex * pageSize + index)
                    ];
                });
            } else {
                currentPageRows.forEach((row, index) => {
                    next[
                        getRowId(row, currentPageIndex * pageSize + index)
                    ] = true;
                });
            }

            return next;
        });
    };

    const handleSelectRow = (row, index) => {
        const rowId = getRowId(
            row,
            currentPageIndex * pageSize + index
        );

        setRowSelection((previous) => ({
            ...previous,
            [rowId]: !previous[rowId],
        }));
    };

    const clearFilters = () => {
        setGlobalFilter("");
        setActiveFilter("");
        setSorting({ id: "", desc: false });
        setRowSelection({});
        setPageIndex(0);
    };

    const getExportRows = () => {
        return selectedRows.length > 0
            ? selectedRows
            : sortedRows;
    };

    const getExportData = (rows) => {
        if (!exportColumns.length) {
            return rows;
        }

        return rows.map((row) => {
            const item = {};

            exportColumns.forEach((column) => {
                item[column.header] =
                    typeof column.accessor === "function"
                        ? column.accessor(row)
                        : row[column.accessor] ?? "";
            });

            return item;
        });
    };

    const handleExcelExport = () => {
        const rows = getExportRows();

        if (!rows.length) {
            setExportMenuOpen(false);
            return;
        }

        try {
            const exportData = getExportData(rows);
            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                "Records"
            );

            const safeFileName = String(exportFileName)
                .replace(/[^a-zA-Z0-9-_]/g, "-")
                .replace(/-+/g, "-");

            XLSX.writeFile(
                workbook,
                `${safeFileName || "admin-data"}.xlsx`
            );

            setExportMenuOpen(false);
        } catch (error) {
            console.error("Excel Export Error:", error);
        }
    };

    const handleBulkDelete = async () => {
        if (!onBulkDelete || !selectedCount || bulkDeleting) {
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete ${selectedCount} selected record(s)? This action cannot be undone.`
        );

        if (!confirmed) return;

        setBulkDeleting(true);

        try {
            await onBulkDelete(selectedRows);
            setRowSelection({});
        } catch (error) {
            console.error("Bulk Delete Error:", error);
        } finally {
            setBulkDeleting(false);
        }
    };

    const renderHeader = (column) => {
        if (typeof column.header === "function") {
            return column.header({});
        }

        return column.header || column.id || column.accessorKey || "";
    };

    const renderCell = (column, row, index) => {
        const value = getValue(row, column);

        if (typeof column.cell === "function") {
            return column.cell({
                row: {
                    original: row,
                    index,
                    id: getRowId(row, index),
                },
                getValue: () => value,
                renderValue: () => value,
                value,
            });
        }

        if (column.cell !== undefined) {
            return column.cell;
        }

        return value ?? "—";
    };

    const paginationButtons = [
        {
            icon: IconChevronsLeft,
            label: "First page",
            action: () => setPageIndex(0),
            disabled: currentPageIndex === 0,
        },
        {
            icon: IconChevronLeft,
            label: "Previous page",
            action: () =>
                setPageIndex((page) => Math.max(page - 1, 0)),
            disabled: currentPageIndex === 0,
        },
        {
            icon: IconChevronRight,
            label: "Next page",
            action: () =>
                setPageIndex(Math.min(currentPageIndex + 1, pageCount - 1)),
            disabled: currentPageIndex >= pageCount - 1,
        },
        {
            icon: IconChevronsRight,
            label: "Last page",
            action: () => setPageIndex(pageCount - 1),
            disabled: currentPageIndex >= pageCount - 1,
        },
    ];

    return (
        <section className="overflow-hidden rounded-xl border border-[#E9E1D7] bg-white shadow-[0_4px_20px_rgba(35,27,15,0.045)]">

            {/* Header */}
            <div className="flex flex-col gap-3 border-b border-[#F0E8DF] bg-white px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">

                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0E3] text-[#F36B0B]">
                        <IconDatabase size={19} stroke={1.9} />
                    </div>

                    <div>
                        <h2 className="text-[14px] font-extrabold tracking-tight text-[#25211D]">
                            {title}
                        </h2>

                        <p className="mt-0.5 text-[10px] font-medium text-[#91877B]">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">

                    {onRefresh && (
                        <button
                            type="button"
                            onClick={onRefresh}
                            disabled={loading}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F0DCCB] bg-[#FFF9F4] px-3 text-[10px] font-bold text-[#62584D] transition hover:border-[#FF7200]/50 hover:bg-[#FFF0E4] hover:text-[#E96500] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <IconRefresh
                                size={14}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    )}

                    {toolbarActions}

                    {/* Excel Export */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() =>
                                setExportMenuOpen((value) => !value)
                            }
                            disabled={!data.length || loading}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#FFD7BC] bg-[#FFF5ED] px-3 text-[10px] font-bold text-[#E96500] transition hover:border-[#FF7200] hover:bg-[#FFEBDD] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <IconDownload size={14} />
                            Export Excel
                            <IconChevronDown size={12} />
                        </button>

                        {exportMenuOpen && (
                            <>
                                <button
                                    type="button"
                                    aria-label="Close export menu"
                                    className="fixed inset-0 z-10 cursor-default"
                                    onClick={() => setExportMenuOpen(false)}
                                />

                                <div className="absolute right-0 top-10 z-20 w-48 overflow-hidden rounded-xl border border-[#EAE3DA] bg-white p-1.5 shadow-xl">
                                    <button
                                        type="button"
                                        onClick={handleExcelExport}
                                        className="flex w-full items-center gap-2.5 rounded-lg bg-white px-3 py-2.5 text-left text-[10px] font-bold text-[#51483E] transition hover:bg-[#FFF2E8] hover:text-[#E96500]"
                                    >
                                        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#E9F8EF] text-[#198754]">
                                            <IconFileSpreadsheet size={16} />
                                        </span>

                                        <span>
                                            Export as Excel
                                            <span className="mt-0.5 block text-[9px] font-medium text-[#999084]">
                                                Download .xlsx file
                                            </span>
                                        </span>
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col gap-3 border-b border-[#F0E9E1] bg-white px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">

                <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">

                    <div className="relative w-full sm:max-w-[300px]">
                        <IconSearch
                            size={15}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A49A8D]"
                        />

                        <input
                            type="search"
                            value={globalFilter}
                            onChange={(event) => {
                                setGlobalFilter(event.target.value);
                                setPageIndex(0);
                            }}
                            placeholder={searchPlaceholder}
                            className="h-9 w-full rounded-lg border border-[#E9E1D8] bg-white pl-9 pr-3 text-[11px] font-medium text-[#332E27] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200]/70 focus:ring-2 focus:ring-[#FF7200]/10"
                        />
                    </div>

                    {filterOptions.length > 0 && (
                        <div className="relative w-full sm:w-[165px]">
                            <IconFilter
                                size={14}
                                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#E96500]"
                            />

                            <select
                                value={activeFilter}
                                onChange={(event) => {
                                    setActiveFilter(event.target.value);
                                    setPageIndex(0);
                                }}
                                className="h-9 w-full appearance-none rounded-lg border border-[#E9E1D8] bg-white pl-8 pr-8 text-[10px] font-semibold text-[#625B51] outline-none transition focus:border-[#FF7200]/60"
                            >
                                <option value="">All statuses</option>

                                {filterOptions.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <IconChevronDown
                                size={13}
                                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#948B80]"
                            />
                        </div>
                    )}

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex h-8 items-center gap-1 self-start rounded-lg bg-[#FFF7F0] px-2 text-[10px] font-bold text-[#E96500] transition hover:bg-[#FFEBDD] hover:text-[#BD4D00] sm:self-center"
                        >
                            <IconX size={13} />
                            Clear filters
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[10px] font-medium text-[#928A7F]">
                        <span className="font-extrabold text-[#39312A]">
                            {sortedRows.length}
                        </span>{" "}
                        records found
                    </p>

                    {selectedCount > 0 && (
                        <div className="flex items-center gap-2">
                            <span className="rounded-md bg-[#FFF0E5] px-2 py-1 text-[10px] font-extrabold text-[#E96500]">
                                {selectedCount} selected
                            </span>

                            {onBulkDelete && (
                                <button
                                    type="button"
                                    onClick={handleBulkDelete}
                                    disabled={bulkDeleting}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 text-[10px] font-bold text-red-600 transition hover:border-red-300 hover:bg-red-100 disabled:opacity-50"
                                >
                                    {bulkDeleting ? (
                                        <IconLoader2
                                            size={13}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <IconTrash size={13} />
                                    )}
                                    Delete
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="w-full overflow-x-auto bg-white">
                <table className="w-full min-w-[850px] border-collapse bg-white text-left">

                    {/* White Header - Black Heading Text */}
                    <thead className="bg-white">
                        <tr className="border-b border-[#EAEAEA] bg-white">

                            <th className="w-[48px] border-r border-[#EEEEEE] bg-white px-5 py-4">
                                <input
                                    type="checkbox"
                                    aria-label="Select all rows on this page"
                                    checked={allPageSelected}
                                    ref={(element) => {
                                        if (element) {
                                            element.indeterminate = somePageSelected;
                                        }
                                    }}
                                    onChange={handleSelectAll}
                                    className="h-3.5 w-3.5 cursor-pointer rounded accent-[#FF7200]"
                                />
                            </th>

                            {columns.map((column, index) => {
                                const columnId =
                                    column.id || column.accessorKey || String(index);

                                const sortable =
                                    column.enableSorting !== false &&
                                    Boolean(column.id || column.accessorKey);

                                const isSorted = sorting.id === columnId;

                                return (
                                    <th
                                        key={columnId}
                                        style={{
                                            width: column.size
                                                ? `${column.size}px`
                                                : undefined,
                                        }}
                                        className="whitespace-nowrap border-r border-[#EEEEEE] bg-white px-4 py-4 text-[10px] font-extrabold uppercase tracking-[0.1em] text-black last:border-r-0 first:pl-5 last:pr-5"
                                    >
                                        <button
                                            type="button"
                                            disabled={!sortable}
                                            onClick={() => handleSort(column)}
                                            className={`inline-flex items-center gap-1.5 text-black ${
                                                sortable
                                                    ? "cursor-pointer transition hover:text-[#FF7200]"
                                                    : "cursor-default"
                                            }`}
                                        >
                                            {renderHeader(column)}

                                            {sortable && (
                                                <span
                                                    className={
                                                        isSorted
                                                            ? "text-[#FF7200]"
                                                            : "text-[#A3A3A3]"
                                                    }
                                                >
                                                    {isSorted ? (
                                                        sorting.desc ? (
                                                            <IconArrowDown size={13} stroke={2.5} />
                                                        ) : (
                                                            <IconArrowUp size={13} stroke={2.5} />
                                                        )
                                                    ) : (
                                                        <IconArrowsSort size={13} />
                                                    )}
                                                </span>
                                            )}
                                        </button>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>

                    {/* White Table Body */}
                    <tbody className="divide-y divide-[#F0EBE5] bg-white">
                        {loading ? (
                            Array.from({ length: 6 }).map((_, index) => (
                                <tr key={index} className="bg-white">
                                    <td className="border-r border-[#F0EBE5] px-5 py-4">
                                        <div className="h-3 w-3 animate-pulse rounded bg-[#F1ECE6]" />
                                    </td>

                                    {columns.map((column, cellIndex) => (
                                        <td
                                            key={
                                                column.id ||
                                                column.accessorKey ||
                                                cellIndex
                                            }
                                            className="border-r border-[#F0EBE5] px-4 py-4 last:border-r-0"
                                        >
                                            <div className="h-3 w-full max-w-[125px] animate-pulse rounded-md bg-[#F1ECE6]" />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : currentPageRows.length > 0 ? (
                            currentPageRows.map((row, rowIndex) => {
                                const absoluteIndex =
                                    currentPageIndex * pageSize + rowIndex;

                                const rowId = getRowId(row, absoluteIndex);
                                const isSelected = Boolean(rowSelection[rowId]);

                                return (
                                    <tr
                                        key={rowId}
                                        className={`transition-colors duration-150 ${
                                            isSelected
                                                ? "bg-[#FFF8F2]"
                                                : "bg-white hover:bg-[#FFFCF9]"
                                        }`}
                                    >
                                        <td className="border-r border-[#F0EBE5] px-5 py-3.5">
                                            <input
                                                type="checkbox"
                                                aria-label={`Select row ${absoluteIndex + 1}`}
                                                checked={isSelected}
                                                onChange={() =>
                                                    handleSelectRow(row, rowIndex)
                                                }
                                                className="h-3.5 w-3.5 cursor-pointer rounded border-[#D9D2C8] accent-[#FF7200]"
                                            />
                                        </td>

                                        {columns.map((column, cellIndex) => (
                                            <td
                                                key={
                                                    column.id ||
                                                    column.accessorKey ||
                                                    cellIndex
                                                }
                                                className="whitespace-nowrap border-r border-[#F0EBE5] px-4 py-3.5 text-[11px] font-medium text-[#554D43] first:pl-5 last:border-r-0 last:pr-5"
                                            >
                                                {renderCell(
                                                    column,
                                                    row,
                                                    absoluteIndex
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td
                                    colSpan={columns.length + 1}
                                    className="bg-white px-4 py-16 text-center"
                                >
                                    <div className="mx-auto flex max-w-xs flex-col items-center">
                                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF2E8] text-[#E96500]">
                                            <IconDatabase size={23} />
                                        </div>

                                        <p className="text-[13px] font-extrabold text-[#494238]">
                                            {globalFilter || activeFilter
                                                ? "No matching records"
                                                : emptyMessage}
                                        </p>

                                        <p className="mt-1 text-[10px] font-medium text-[#9A9186]">
                                            Try changing your search or filters.
                                        </p>

                                        {hasActiveFilters && (
                                            <button
                                                type="button"
                                                onClick={clearFilters}
                                                className="mt-3 rounded-lg bg-[#FFF5ED] px-3 py-2 text-[10px] font-extrabold text-[#E96500] transition hover:bg-[#FFEBDD]"
                                            >
                                                Clear all filters
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-[#F0EAE3] bg-white px-4 py-3.5 sm:px-5 md:flex-row md:items-center md:justify-between">

                <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium text-[#8E857A]">
                    <span>
                        Showing{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {currentPageRows.length
                                ? currentPageIndex * pageSize + 1
                                : 0}
                        </strong>{" "}
                        to{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {Math.min(
                                (currentPageIndex + 1) * pageSize,
                                sortedRows.length
                            )}
                        </strong>{" "}
                        of{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {sortedRows.length}
                        </strong>{" "}
                        records
                    </span>

                    <span className="hidden text-[#D5CEC4] sm:inline">|</span>

                    <div className="flex items-center gap-1.5">
                        <span>Rows per page</span>

                        <select
                            value={pageSize}
                            onChange={(event) => {
                                setPageSize(Number(event.target.value));
                                setPageIndex(0);
                            }}
                            className="h-8 rounded-lg border border-[#EAE1D7] bg-white px-2 text-[10px] font-bold text-[#554E44] outline-none transition focus:border-[#FF7200]/60"
                        >
                            {pageSizeOptions.map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-1 sm:justify-end">
                    <span className="mr-2 text-[10px] font-medium text-[#928A7F]">
                        Page{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {currentPageIndex + 1}
                        </strong>{" "}
                        of{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {pageCount}
                        </strong>
                    </span>

                    {paginationButtons.map((item) => {
                        const ButtonIcon = item.icon;

                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={item.action}
                                disabled={item.disabled}
                                aria-label={item.label}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0E0D2] bg-[#FFF9F4] text-[#777064] transition hover:border-[#FF7200]/60 hover:bg-[#FFF0E4] hover:text-[#E96500] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                                <ButtonIcon size={15} />
                            </button>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
