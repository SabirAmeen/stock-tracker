import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { StockService } from '../../core/services/stock.service';
import { StockSignal } from '../../core/models/stock-signal.model';
import { StatsBarComponent } from './components/stats-bar/stats-bar.component';
import { FilterBarComponent, FilterState } from './components/filter-bar/filter-bar.component';
import { StockCardComponent } from './components/stock-card/stock-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, StatsBarComponent, FilterBarComponent, StockCardComponent],
  template: `
    <div class="mx-auto max-w-[1400px] p-4 sm:px-6 sm:py-8">
      <!-- Header -->
      <header class="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div class="flex flex-col gap-1">
          <div class="flex items-center gap-2">
            <span class="text-[1.6rem]">📡</span>
            <span
              class="bg-linear-[135deg] from-accent-blue to-accent-purple bg-clip-text text-[1.6rem] font-extrabold tracking-[-0.02em] text-transparent"
              >SwingTracker</span
            >
          </div>
          <p class="text-[0.8rem] text-muted">Live swing trade recommendations from Firestore</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="size-2 animate-live-pulse rounded-full bg-accent-green"></span>
          <span class="text-[0.7rem] font-bold tracking-[0.12em] text-accent-green">LIVE</span>
          <span class="text-[0.72rem] text-muted">{{ allTrades().length }} signals loaded</span>
        </div>
      </header>

      <!-- Stats -->
      <app-stats-bar [trades]="filteredTrades()"></app-stats-bar>

      <!-- Filters -->
      <app-filter-bar
        [stocks]="availableStocks()"
        (filterChange)="onFilterChange($event)"
      ></app-filter-bar>

      <!-- Loading State -->
      @if (loading()) {
        <div class="flex flex-col items-center gap-4 p-16 text-[0.9rem] text-muted">
          <div
            class="size-10 animate-spin rounded-full border-[3px] border-border-theme border-t-accent-blue"
          ></div>
          <span>Fetching swing trades…</span>
        </div>
      }

      <!-- Error State -->
      @if (error()) {
        <div
          class="flex items-center justify-center gap-3 rounded-xl border border-accent-red/30 bg-accent-red/10 p-8 text-[0.9rem] text-accent-red"
        >
          <span>⚠️</span>
          <span>{{ error() }}</span>
        </div>
      }

      <!-- Empty State -->
      @if (!loading() && !error() && filteredTrades().length === 0) {
        <div class="flex flex-col items-center gap-2 p-16 text-center text-muted">
          <span class="text-[2.5rem]">🔍</span>
          <p class="text-[0.9rem]">No trades match your current filters.</p>
          <p class="text-[0.78rem] opacity-60">
            Try adjusting the signal type, stock selection, or lowering the min score.
          </p>
        </div>
      }

      <!-- Cards Grid -->
      @if (!loading() && filteredTrades().length > 0) {
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]">
          @for (trade of filteredTrades(); track trade.id) {
            <app-stock-card [trade]="trade"></app-stock-card>
          }
        </div>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Signals — updates from out-of-zone Firestore callbacks are picked up automatically
  allTrades = signal<StockSignal[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  private activeFilters = signal<FilterState>({ signal: 'ALL', minScore: 0, stock: 'ALL' });

  availableStocks = computed(() => {
    const symbols = this.allTrades()
      .map((t) => t.symbol)
      .filter((s): s is string => Boolean(s));
    return Array.from(new Set(symbols)).sort((a, b) => a.localeCompare(b));
  });

  filteredTrades = computed(() => {
    const filters = this.activeFilters();
    return this.allTrades()
      .filter((t) => {
        const stockOk = filters.stock === 'ALL' || t.symbol === filters.stock;
        const signalOk = filters.signal === 'ALL' || t.signal === filters.signal;
        const scoreOk = (t.setupScore ?? 0) >= filters.minScore;
        return stockOk && signalOk && scoreOk;
      })
      .sort((a, b) => {
        if (a.signal === 'BUY' && b.signal !== 'BUY') return -1;
        if (a.signal !== 'BUY' && b.signal === 'BUY') return 1;
        return 0;
      });
  });

  private sub!: Subscription;

  constructor(private stockService: StockService) {}

  ngOnInit() {
    this.sub = this.stockService.getSwingTrades().subscribe({
      next: (trades) => {
        this.allTrades.set(trades);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load trades. Check your Firebase configuration.');
        this.loading.set(false);
        console.error(err);
      },
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  onFilterChange(filters: FilterState) {
    this.activeFilters.set(filters);
  }
}
