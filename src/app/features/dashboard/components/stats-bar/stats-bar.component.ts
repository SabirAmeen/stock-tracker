import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockSignal } from '../../../../core/models/stock-signal.model';

@Component({
  selector: 'app-stats-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mb-8 flex flex-wrap gap-4">
      <div
        class="flex min-w-[140px] flex-1 items-center gap-3.5 rounded-[14px] border border-border-theme bg-card px-6 py-4 transition duration-200 hover:-translate-y-0.5 hover:border-accent-blue"
      >
        <span class="text-[1.6rem] leading-none">📊</span>
        <div class="flex flex-col gap-[0.15rem]">
          <span class="text-2xl leading-none font-bold text-fg">{{ trades.length }}</span>
          <span class="text-[0.72rem] font-medium tracking-[0.05em] text-muted uppercase"
            >Total Signals</span
          >
        </div>
      </div>
      <div
        class="flex min-w-[140px] flex-1 items-center gap-3.5 rounded-[14px] border border-border-theme bg-card px-6 py-4 transition duration-200 hover:-translate-y-0.5 hover:border-accent-blue border-l-3 border-l-accent-green hover:border-l-accent-green"
      >
        <span class="text-[1.6rem] leading-none">🚀</span>
        <div class="flex flex-col gap-[0.15rem]">
          <span class="text-2xl leading-none font-bold text-fg">{{ buySetupCount }}</span>
          <span class="text-[0.72rem] font-medium tracking-[0.05em] text-muted uppercase"
            >BUY Setups</span
          >
        </div>
      </div>
      <div
        class="flex min-w-[140px] flex-1 items-center gap-3.5 rounded-[14px] border border-border-theme bg-card px-6 py-4 transition duration-200 hover:-translate-y-0.5 hover:border-accent-blue border-l-3 border-l-accent-amber hover:border-l-accent-amber"
      >
        <span class="text-[1.6rem] leading-none">⏳</span>
        <div class="flex flex-col gap-[0.15rem]">
          <span class="text-2xl leading-none font-bold text-fg">{{ noSetupCount }}</span>
          <span class="text-[0.72rem] font-medium tracking-[0.05em] text-muted uppercase"
            >No Setup</span
          >
        </div>
      </div>
      <div
        class="flex min-w-[140px] flex-1 items-center gap-3.5 rounded-[14px] border border-border-theme bg-card px-6 py-4 transition duration-200 hover:-translate-y-0.5 hover:border-accent-blue border-l-3 border-l-accent-blue hover:border-l-accent-blue"
      >
        <span class="text-[1.6rem] leading-none">⭐</span>
        <div class="flex flex-col gap-[0.15rem]">
          <span class="text-2xl leading-none font-bold text-fg">{{ avgScore }}</span>
          <span class="text-[0.72rem] font-medium tracking-[0.05em] text-muted uppercase"
            >Avg Score</span
          >
        </div>
      </div>
      <div
        class="flex min-w-[140px] flex-1 items-center gap-3.5 rounded-[14px] border border-border-theme bg-card px-6 py-4 transition duration-200 hover:-translate-y-0.5 hover:border-accent-blue border-l-3 border-l-accent-purple hover:border-l-accent-purple"
      >
        <span class="text-[1.6rem] leading-none">📈</span>
        <div class="flex flex-col gap-[0.15rem]">
          <span class="text-2xl leading-none font-bold text-fg">{{ avgRsi }}</span>
          <span class="text-[0.72rem] font-medium tracking-[0.05em] text-muted uppercase"
            >Avg RSI</span
          >
        </div>
      </div>
    </div>
  `,
})
export class StatsBarComponent {
  @Input() trades: StockSignal[] = [];

  get buySetupCount(): number {
    return this.trades.filter((t) => t.signal === 'BUY').length;
  }

  get noSetupCount(): number {
    return this.trades.filter((t) => t.signal === 'NO_SETUP').length;
  }

  get avgScore(): string {
    if (!this.trades.length) return '—';
    const avg = this.trades.reduce((s, t) => s + (t.setupScore || 0), 0) / this.trades.length;
    return avg.toFixed(1);
  }

  get avgRsi(): string {
    if (!this.trades.length) return '—';
    const avg = this.trades.reduce((s, t) => s + (t.metrics?.rsi || 0), 0) / this.trades.length;
    return avg.toFixed(1);
  }
}
