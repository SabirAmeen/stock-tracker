import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockSignal } from '../../../../core/models/stock-signal.model';

@Component({
  selector: 'app-stock-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      data-testid="stock-card"
      class="group relative cursor-pointer overflow-hidden rounded-2xl border bg-card p-5 transition duration-[220ms] before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-linear-to-r before:from-transparent before:via-accent-blue before:to-transparent before:opacity-0 before:transition-opacity before:duration-[220ms] hover:-translate-y-1 hover:border-accent-blue/40 hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:before:opacity-100"
      [ngClass]="expanded() ? 'border-accent-blue/50' : 'border-border-theme'"
      (click)="toggleExpand()"
    >
      <!-- Header -->
      <div class="mb-4 flex items-center justify-between">
        <div class="flex flex-col gap-[0.4rem]">
          <span class="text-xl font-extrabold tracking-[0.02em] text-fg">{{ trade.symbol }}</span>
          <span
            class="inline-block w-fit rounded-full border px-[0.7rem] py-[0.2rem] text-[0.68rem] font-bold tracking-[0.08em] uppercase"
            [ngClass]="signalClass"
            >{{ signalLabel }}</span
          >
        </div>
        <div class="relative size-[52px]">
          <svg viewBox="0 0 36 36" class="size-full -rotate-90">
            <circle class="fill-none stroke-border-theme stroke-3" cx="18" cy="18" r="15.9" />
            <circle
              class="fill-none stroke-3 transition-[stroke-dasharray] duration-500 [stroke-linecap:round]"
              cx="18"
              cy="18"
              r="15.9"
              [attr.stroke-dasharray]="ringDash"
              [style.stroke]="ringColor"
            />
          </svg>
          <span
            class="absolute inset-0 flex items-center justify-center text-[0.82rem] font-bold text-fg"
            >{{ trade.setupScore ?? 0 }}</span
          >
        </div>
      </div>

      <!-- Price Row -->
      <div class="mb-4 grid grid-cols-4 gap-2 rounded-[10px] bg-white/3 p-3">
        <div class="flex flex-col gap-[0.15rem]">
          <span class="text-[0.65rem] font-semibold tracking-[0.04em] text-muted uppercase"
            >Entry</span
          >
          <span class="text-[0.88rem] font-bold text-accent-blue">{{
            trade.entryPrice != null ? '₹' + (trade.entryPrice | number: '1.0-2') : '—'
          }}</span>
        </div>
        <div class="flex flex-col gap-[0.15rem]">
          <span class="text-[0.65rem] font-semibold tracking-[0.04em] text-muted uppercase"
            >Stop Loss</span
          >
          <span class="text-[0.88rem] font-bold text-accent-red">{{
            trade.stopLoss != null ? '₹' + (trade.stopLoss | number: '1.0-2') : '—'
          }}</span>
          @if (stopLossPct !== null) {
            <span class="text-[0.7rem] font-semibold text-accent-red">{{ stopLossPct }}%</span>
          }
        </div>
        <div class="flex flex-col gap-[0.15rem]">
          <span class="text-[0.65rem] font-semibold tracking-[0.04em] text-muted uppercase"
            >Target 1</span
          >
          <span class="text-[0.88rem] font-bold text-accent-green">{{
            trade.target1 != null ? '₹' + (trade.target1 | number: '1.0-2') : '—'
          }}</span>
          @if (target1Pct !== null) {
            <span class="text-[0.7rem] font-semibold text-accent-green">+{{ target1Pct }}%</span>
          }
        </div>
        <div class="flex flex-col gap-[0.15rem]">
          <span class="text-[0.65rem] font-semibold tracking-[0.04em] text-muted uppercase"
            >Target 2</span
          >
          <span class="text-[0.88rem] font-bold text-accent-green">{{
            trade.target2 != null ? '₹' + (trade.target2 | number: '1.0-2') : '—'
          }}</span>
          @if (target2Pct !== null) {
            <span class="text-[0.7rem] font-semibold text-accent-green">+{{ target2Pct }}%</span>
          }
        </div>
      </div>

      <!-- Checks Grid -->
      @if (checkItems.length > 0) {
        <div data-testid="checks-grid" class="mb-3.5 grid grid-cols-4 gap-[0.4rem]">
          <div class="flex items-center gap-[0.3rem]" *ngFor="let check of checkItems">
            <span
              class="flex size-4 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-bold"
              [ngClass]="
                check.value
                  ? 'bg-accent-green/20 text-accent-green'
                  : 'bg-accent-red/15 text-accent-red'
              "
            >
              {{ check.value ? '✓' : '✗' }}
            </span>
            <span class="text-[0.65rem] leading-tight text-muted">{{ check.label }}</span>
          </div>
        </div>
      }

      <!-- Metrics Strip -->
      @if (metricItems.length > 0) {
        <div data-testid="metrics-strip" class="flex flex-wrap gap-2">
          <div
            class="flex items-center gap-[0.3rem] rounded-md border border-border-theme bg-white/4 px-[0.6rem] py-1"
            *ngFor="let m of metricItems"
          >
            <span class="text-[0.65rem] font-medium text-muted">{{ m.label }}</span>
            <span class="text-xs font-bold" [ngClass]="m.cls">{{ m.value }}</span>
          </div>
        </div>
      }

      <!-- Expanded: Pattern Tags + full metrics -->
      @if (expanded()) {
        <div
          class="mt-4 animate-fade-in border-t border-border-theme pt-4"
          (click)="$event.stopPropagation()"
        >
          @if (trade.patterns) {
            <div class="mb-3.5 flex flex-wrap items-center gap-2">
              <span class="text-[0.65rem] font-semibold tracking-[0.04em] text-muted uppercase"
                >Patterns</span
              >
              @if (trade.patterns.isHammer) {
                <span
                  class="rounded-md border border-accent-purple/35 bg-accent-purple/15 px-[0.6rem] py-[0.2rem] text-[0.72rem] font-semibold text-accent-purple"
                  >🔨 Hammer</span
                >
              }
              @if (trade.patterns.isBullishEngulfing) {
                <span
                  class="rounded-md border border-accent-purple/35 bg-accent-purple/15 px-[0.6rem] py-[0.2rem] text-[0.72rem] font-semibold text-accent-purple"
                  >🕯️ Bullish Engulfing</span
                >
              }
              @if (!trade.patterns.isHammer && !trade.patterns.isBullishEngulfing) {
                <span class="text-[0.72rem] text-muted italic">No named patterns</span>
              }
            </div>
          }

          @if (trade.metrics; as m) {
            <div class="grid grid-cols-4 gap-2">
              <div class="flex flex-col gap-[0.1rem] rounded-lg bg-white/3 px-[0.6rem] py-2">
                <span class="text-[0.62rem] font-semibold tracking-[0.04em] text-muted uppercase"
                  >Supertrend</span
                >
                <span class="text-[0.82rem] font-bold text-fg">{{
                  m.supertrend != null ? '₹' + (m.supertrend | number: '1.0-2') : '—'
                }}</span>
              </div>
              <div class="flex flex-col gap-[0.1rem] rounded-lg bg-white/3 px-[0.6rem] py-2">
                <span class="text-[0.62rem] font-semibold tracking-[0.04em] text-muted uppercase"
                  >EMA 20</span
                >
                <span class="text-[0.82rem] font-bold text-fg">{{
                  m.ema20 != null ? '₹' + (m.ema20 | number: '1.0-2') : '—'
                }}</span>
              </div>
              <div class="flex flex-col gap-[0.1rem] rounded-lg bg-white/3 px-[0.6rem] py-2">
                <span class="text-[0.62rem] font-semibold tracking-[0.04em] text-muted uppercase"
                  >SMA 50</span
                >
                <span class="text-[0.82rem] font-bold text-fg">{{
                  m.sma50 != null ? '₹' + (m.sma50 | number: '1.0-2') : '—'
                }}</span>
              </div>
              <div class="flex flex-col gap-[0.1rem] rounded-lg bg-white/3 px-[0.6rem] py-2">
                <span class="text-[0.62rem] font-semibold tracking-[0.04em] text-muted uppercase"
                  >SMA 200</span
                >
                <span class="text-[0.82rem] font-bold text-fg">{{
                  m.sma200 != null ? '₹' + (m.sma200 | number: '1.0-2') : '—'
                }}</span>
              </div>
              <div class="flex flex-col gap-[0.1rem] rounded-lg bg-white/3 px-[0.6rem] py-2">
                <span class="text-[0.62rem] font-semibold tracking-[0.04em] text-muted uppercase"
                  >Vol Multiple</span
                >
                <span
                  class="text-[0.82rem] font-bold text-fg"
                  [class.text-accent-green]="trade.checks?.isVolumeSurge"
                  >{{
                    m.volumeMultiple != null ? (m.volumeMultiple | number: '1.2-2') + 'x' : '—'
                  }}</span
                >
              </div>
              <div class="flex flex-col gap-[0.1rem] rounded-lg bg-white/3 px-[0.6rem] py-2">
                <span class="text-[0.62rem] font-semibold tracking-[0.04em] text-muted uppercase"
                  >Pivot PP</span
                >
                <span class="text-[0.82rem] font-bold text-fg">{{
                  m.pivot_PP != null ? '₹' + (m.pivot_PP | number: '1.0-2') : '—'
                }}</span>
              </div>
              <div class="flex flex-col gap-[0.1rem] rounded-lg bg-white/3 px-[0.6rem] py-2">
                <span class="text-[0.62rem] font-semibold tracking-[0.04em] text-muted uppercase"
                  >Pivot S1</span
                >
                <span class="text-[0.82rem] font-bold text-fg">{{
                  m.pivot_S1 != null ? '₹' + (m.pivot_S1 | number: '1.0-2') : '—'
                }}</span>
              </div>
              <div class="flex flex-col gap-[0.1rem] rounded-lg bg-white/3 px-[0.6rem] py-2">
                <span class="text-[0.62rem] font-semibold tracking-[0.04em] text-muted uppercase"
                  >Pivot R1</span
                >
                <span class="text-[0.82rem] font-bold text-fg">{{
                  m.pivot_R1 != null ? '₹' + (m.pivot_R1 | number: '1.0-2') : '—'
                }}</span>
              </div>
            </div>
          }

          @if (!trade.patterns && !trade.metrics) {
            <span class="text-[0.72rem] text-muted italic">No extended details available</span>
          }
        </div>
      }

      <div class="mt-3 text-center text-[0.65rem] tracking-[0.05em] text-muted">
        {{ expanded() ? '▲ Less' : '▼ More' }}
      </div>
    </div>
  `,
})
export class StockCardComponent {
  @Input() trade!: StockSignal;

  expanded = signal(false);

  toggleExpand() {
    this.expanded.update((v) => !v);
  }

  get signalClass(): string {
    return this.trade.signal === 'BUY'
      ? 'border-accent-green/40 bg-accent-green/18 text-accent-green'
      : 'border-accent-amber/35 bg-accent-amber/15 text-accent-amber';
  }

  get signalLabel(): string {
    return this.trade.signal === 'BUY' ? 'BUY SETUP' : 'NO SETUP';
  }

  get ringDash(): string {
    const pct = Math.min(100, Math.max(0, this.trade.setupScore ?? 0));
    const circumference = 100;
    return `${pct} ${circumference - pct}`;
  }

  get ringColor(): string {
    const s = this.trade.setupScore ?? 0;
    if (s >= 75) return 'var(--accent-green)';
    if (s >= 50) return 'var(--accent-blue)';
    if (s >= 25) return 'var(--accent-amber)';
    return 'var(--accent-red)';
  }

  get stopLossPct(): string | null {
    return this.calcPct(this.trade.stopLoss);
  }

  get target1Pct(): string | null {
    return this.calcPct(this.trade.target1);
  }

  get target2Pct(): string | null {
    return this.calcPct(this.trade.target2);
  }

  private calcPct(target: number | null | undefined): string | null {
    const entry = this.trade.entryPrice;
    if (entry == null || entry === 0 || target == null) return null;
    return (((target - entry) / entry) * 100).toFixed(1);
  }

  get checkItems() {
    const c = this.trade.checks;
    if (!c) return [];
    return [
      { label: 'Liquid', value: Boolean(c.isLiquid) },
      { label: 'Healthy Trend', value: Boolean(c.isHealthyTrend) },
      { label: 'EMA Rising', value: Boolean(c.isEmaRising) },
      { label: 'Uptrend', value: Boolean(c.isUptrend) },
      { label: 'Valid Pullback', value: Boolean(c.isValidPullback) },
      { label: 'Breaks Prev High', value: Boolean(c.breaksPrevHigh) },
      { label: 'Adequate Volume', value: Boolean(c.hasAdequateVolume) },
      { label: 'Low Vol Pullback', value: Boolean(c.wasPullbackLowVolume) },
      { label: 'Overhead Room', value: Boolean(c.hasOverheadRoom) },
      { label: 'Volume Surge', value: Boolean(c.isVolumeSurge) },
      { label: 'MACD Bullish', value: Boolean(c.isMacdBullish) },
      { label: 'RSI Hooked Up', value: Boolean(c.rsiHookedUp) },
      { label: 'Pivot Confluence', value: Boolean(c.hasPivotConfluence) },
    ];
  }

  get metricItems() {
    const m = this.trade.metrics;
    if (!m) return [];
    return [
      { label: 'RSI', value: m.rsi != null ? m.rsi.toFixed(1) : '—', cls: this.rsiClass(m.rsi) },
      { label: 'Price', value: m.price != null ? `₹${m.price.toFixed(0)}` : '—', cls: 'text-fg' },
      {
        label: 'Vol ×',
        value: m.volumeMultiple != null ? m.volumeMultiple.toFixed(2) : '—',
        cls: m.volumeMultiple != null && m.volumeMultiple >= 1.5 ? 'text-accent-green' : 'text-fg',
      },
    ];
  }

  private rsiClass(rsi?: number | null): string {
    if (rsi == null) return 'text-fg';
    if (rsi > 70) return 'text-accent-red';
    if (rsi < 40) return 'text-accent-amber';
    return 'text-accent-blue';
  }
}
