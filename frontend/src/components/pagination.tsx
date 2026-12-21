import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Pagination({ page, lastPage, total, onPageChange }: { page: number; lastPage: number; total: number; onPageChange: (page: number) => void }) {
  return (
    <div className="flex flex-col gap-3 border-t border-rule px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-muted">{total} {total === 1 ? "record" : "records"}</p>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft className="size-4" />Previous</Button>
        <span className="min-w-20 text-center text-xs text-muted">Page {page} of {Math.max(lastPage, 1)}</span>
        <Button variant="secondary" size="sm" disabled={page >= lastPage} onClick={() => onPageChange(page + 1)}>Next<ChevronRight className="size-4" /></Button>
      </div>
    </div>
  );
}
