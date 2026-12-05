import { useEffect, useState, type ReactNode } from "react"
import {
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type ReactTable,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import { SearchIcon } from "lucide-react"
import { Input } from "~/components/ui/input"
import { Skeleton } from "~/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { dataTableFeatures, type DataTableFeatures } from "./data-table-features"
import { DataTablePagination } from "./data-table-pagination"
import { DataTableViewOptions } from "./data-table-view-options"

interface DataTableProps<TData extends RowData, TValue = unknown> {
  columns: Array<ColumnDef<DataTableFeatures, TData, TValue>>
  data: TData[]
  searchColumn?: string
  searchPlaceholder?: string
  columnLabels?: Record<string, string>
  toolbar?: (table: ReactTable<DataTableFeatures, TData>) => ReactNode
  bulkActions?: (table: ReactTable<DataTableFeatures, TData>) => ReactNode
  isLoading?: boolean
  emptyMessage?: string
  pageSizeOptions?: number[]
  initialColumnVisibility?: ColumnVisibilityState
  mobileHiddenColumnIds?: string[]
  initialSorting?: SortingState
  initialPageSize?: number
  getRowId?: (row: TData, index: number) => string
}

export function DataTable<TData extends RowData, TValue = unknown>({
  columns,
  data,
  searchColumn,
  searchPlaceholder = "Pesquisar...",
  columnLabels,
  toolbar,
  bulkActions,
  isLoading = false,
  emptyMessage = "Sem resultados.",
  pageSizeOptions,
  initialColumnVisibility = {},
  mobileHiddenColumnIds = [],
  initialSorting = [],
  initialPageSize = 10,
  getRowId,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>(initialSorting)
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>(initialColumnVisibility)

  const mobileHiddenKey = mobileHiddenColumnIds.join("|")

  useEffect(() => {
    const ids = mobileHiddenKey ? mobileHiddenKey.split("|") : []
    if (ids.length === 0) return
    const media = window.matchMedia("(min-width: 768px)")
    const apply = () => {
      setColumnVisibility((current) => {
        const next = { ...current }
        for (const id of ids) {
          next[id] = media.matches
        }
        return next
      })
    }
    apply()
    media.addEventListener("change", apply)
    return () => media.removeEventListener("change", apply)
  }, [mobileHiddenKey])


  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  })

  const table = useTable<DataTableFeatures, TData>({
    features: dataTableFeatures,
    columns: columns as Array<ColumnDef<DataTableFeatures, TData, unknown>>,
    data,
    getRowId,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
  })

  const searchColumnInstance = searchColumn ? table.getColumn(searchColumn) : undefined
  const selectedCount = table.getSelectedRowIds().length
  const visibleColumnCount = table.getVisibleLeafColumns().length

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          {searchColumnInstance && (
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={(searchColumnInstance.getFilterValue() as string) ?? ""}
                onChange={(event) => searchColumnInstance.setFilterValue(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="pl-9"
              />
            </div>
          )}
          {toolbar?.(table)}
          {selectedCount > 0 && bulkActions ? (
            <div className="flex flex-wrap items-center gap-2">{bulkActions(table)}</div>
          ) : null}
        </div>
        <DataTableViewOptions table={table} labels={columnLabels} />
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} colSpan={header.colSpan}>
                      {header.isPlaceholder ? null : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, rowIndex) => (
                  <TableRow key={`loading-${rowIndex}`}>
                    {Array.from({ length: Math.max(visibleColumnCount, 1) }).map((__, colIndex) => (
                      <TableCell key={`loading-${rowIndex}-${colIndex}`}>
                        <Skeleton className="h-5 w-full max-w-[180px]" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={Math.max(visibleColumnCount, 1)}
                    className="h-28 text-center text-muted-foreground"
                  >
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <DataTablePagination table={table} pageSizeOptions={pageSizeOptions} />
      </div>
    </div>
  )
}
