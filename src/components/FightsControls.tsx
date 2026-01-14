import { ChevronLeft, ChevronRight, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type PickFilter = "ALL" | "KILL_SHOT" | "VALUE_PLAY" | "BETTABLE" | "NO_MARKET";

export interface FightFiltersState {
  weightClass: string;
  pick: PickFilter;
  from: string; // YYYY-MM-DD
  to: string; // YYYY-MM-DD
}

interface FightsControlsProps {
  filters: FightFiltersState;
  onFiltersChange: (next: FightFiltersState) => void;
  weightOptions: string[];
  totalCount: number;
  filteredCount: number;
  navIndex: number;
  navTotal: number;
  onPrev: () => void;
  onNext: () => void;
  className?: string;
}

export function FightsControls({
  filters,
  onFiltersChange,
  weightOptions,
  totalCount,
  filteredCount,
  navIndex,
  navTotal,
  onPrev,
  onNext,
  className,
}: FightsControlsProps) {
  const clear = () =>
    onFiltersChange({
      weightClass: "ALL",
      pick: "ALL",
      from: "",
      to: "",
    });

  const canPrev = navTotal > 0 && navIndex > 0;
  const canNext = navTotal > 0 && navIndex < navTotal - 1;

  return (
    <div className={cn("rounded-lg border border-border bg-muted/10 p-3", className)}>
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <p className="text-sm font-medium">Filtros</p>
            <p className="text-xs text-muted-foreground">
              Mostrando <span className="text-foreground font-medium">{filteredCount}</span> de {totalCount}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onPrev}
              disabled={!canPrev}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onNext}
              disabled={!canNext}
              className="gap-1"
            >
              Siguiente
              <ChevronRight className="w-4 h-4" />
            </Button>
            <div className="px-2 py-1 rounded bg-muted/30 text-xs text-muted-foreground tabular-nums">
              {navTotal === 0 ? "0/0" : `${navIndex + 1}/${navTotal}`}
            </div>
          </div>
        </div>

        <div className="grid gap-2 md:grid-cols-4">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Peso</label>
            <Select
              value={filters.weightClass}
              onValueChange={(value) => onFiltersChange({ ...filters, weightClass: value })}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos</SelectItem>
                {weightOptions.map((w) => (
                  <SelectItem key={w} value={w}>
                    {w}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Pick</label>
            <Select
              value={filters.pick}
              onValueChange={(value) => onFiltersChange({ ...filters, pick: value as PickFilter })}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos</SelectItem>
                <SelectItem value="KILL_SHOT">Kill Shot</SelectItem>
                <SelectItem value="VALUE_PLAY">Value Play</SelectItem>
                <SelectItem value="BETTABLE">Solo bettable</SelectItem>
                <SelectItem value="NO_MARKET">Sin mercado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Desde</label>
            <Input
              className="h-9"
              type="date"
              value={filters.from}
              onChange={(e) => onFiltersChange({ ...filters, from: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Hasta</label>
            <div className="flex gap-2">
              <Input
                className="h-9"
                type="date"
                value={filters.to}
                onChange={(e) => onFiltersChange({ ...filters, to: e.target.value })}
              />
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9"
                onClick={clear}
                title="Limpiar filtros"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
