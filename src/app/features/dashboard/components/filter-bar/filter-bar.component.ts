import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface FilterState {
  signal: 'ALL' | 'BUY' | 'NO_SETUP';
  minScore: number;
  stock: string;
}

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      class="mb-8 flex flex-wrap items-center gap-8 rounded-[14px] border border-border-theme bg-card px-6 py-4"
    >
      <div class="flex flex-col gap-2">
        <label
          for="stock-select"
          class="text-[0.72rem] font-semibold tracking-[0.05em] text-muted uppercase"
          >Stock</label
        >
        <div class="relative inline-flex">
          <select
            id="stock-select"
            class="min-w-[140px] cursor-pointer appearance-none rounded-full border border-border-theme bg-primary bg-chevron-down bg-[position:right_0.75rem_center] bg-no-repeat py-[0.35rem] pr-8 pl-[0.85rem] text-[0.8rem] font-medium text-fg transition duration-[180ms] outline-none hover:border-muted focus:border-accent-blue focus:shadow-[0_0_0_3px_rgba(88,166,255,0.2)]"
            [(ngModel)]="filters.stock"
            (ngModelChange)="emit()"
          >
            <option value="ALL" class="bg-card text-fg">All Stocks</option>
            <option *ngFor="let s of stocks" [value]="s" class="bg-card text-fg">{{ s }}</option>
          </select>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <span class="text-[0.72rem] font-semibold tracking-[0.05em] text-muted uppercase"
          >Signal</span
        >
        <div class="flex gap-2">
          <button
            *ngFor="let opt of signalOptions"
            type="button"
            [ngClass]="chipClass(opt)"
            (click)="setSignal(opt.value)"
            [id]="'filter-' + opt.value.toLowerCase()"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <span class="text-[0.72rem] font-semibold tracking-[0.05em] text-muted uppercase"
          >Min Score:
          <strong class="text-[0.85rem] text-accent-blue">{{ filters.minScore }}</strong></span
        >
        <div class="flex flex-col gap-1">
          <input
            id="min-score-slider"
            type="range"
            min="0"
            max="100"
            step="5"
            [(ngModel)]="filters.minScore"
            (ngModelChange)="emit()"
            class="h-1 w-[200px] cursor-pointer appearance-none rounded-xs bg-border-theme outline-none [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-blue [&::-webkit-slider-thumb]:shadow-[0_0_0_3px_rgba(88,166,255,0.2)] [&::-webkit-slider-thumb]:transition-shadow [&::-webkit-slider-thumb]:duration-200 hover:[&::-webkit-slider-thumb]:shadow-[0_0_0_5px_rgba(88,166,255,0.3)]"
          />
          <div class="flex w-[200px] justify-between text-[0.65rem] text-muted">
            <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
          </div>
        </div>
      </div>

      <button
        class="ml-auto cursor-pointer rounded-lg border border-border-theme bg-transparent px-4 py-[0.4rem] text-[0.8rem] text-muted transition duration-[180ms] hover:border-accent-red hover:text-accent-red"
        (click)="reset()"
        id="filter-reset"
      >
        ↺ Reset
      </button>
    </div>
  `,
})
export class FilterBarComponent {
  @Input() stocks: string[] = [];
  @Output() filterChange = new EventEmitter<FilterState>();

  filters: FilterState = { signal: 'ALL', minScore: 0, stock: 'ALL' };

  private readonly chipBase =
    'cursor-pointer rounded-full border px-4 py-[0.35rem] text-[0.8rem] font-medium transition duration-[180ms]';
  private readonly chipInactive =
    'border-border-theme bg-transparent text-muted hover:border-muted hover:text-fg';

  signalOptions = [
    {
      value: 'ALL' as const,
      label: 'All',
      activeCls: 'border-accent-blue bg-accent-blue/15 text-accent-blue',
    },
    {
      value: 'BUY' as const,
      label: '🚀 BUY Setup',
      activeCls: 'border-accent-green bg-accent-green/15 text-accent-green',
    },
    {
      value: 'NO_SETUP' as const,
      label: '⏳ No Setup',
      activeCls: 'border-accent-amber bg-accent-amber/15 text-accent-amber',
    },
  ];

  chipClass(opt: { value: FilterState['signal']; activeCls: string }): string {
    return `${this.chipBase} ${this.filters.signal === opt.value ? opt.activeCls : this.chipInactive}`;
  }

  setSignal(val: FilterState['signal']) {
    this.filters.signal = val;
    this.emit();
  }

  setStock(stock: string) {
    this.filters.stock = stock;
    this.emit();
  }

  reset() {
    this.filters = { signal: 'ALL', minScore: 0, stock: 'ALL' };
    this.emit();
  }

  emit() {
    this.filterChange.emit({ ...this.filters });
  }
}
