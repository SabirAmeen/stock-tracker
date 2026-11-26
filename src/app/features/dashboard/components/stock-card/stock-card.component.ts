import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockSignal } from '../../../../core/models/stock-signal.model';

@Component({
  selector: 'app-stock-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stock-card" [class.expanded]="expanded()" (click)="toggleExpand()">
      <!-- Header -->
      <div class="card-header">
        <div class="symbol-block">
          <span class="symbol">{{ trade.symbol }}</span>
          <span class="signal-badge" [ngClass]="signalClass">{{ signalLabel }}</span>
        </div>
        <div class="score-ring">
          <svg viewBox="0 0 36 36" class="ring-svg">
            <circle class="ring-bg" cx="18" cy="18" r="15.9" />
            <circle
              class="ring-fill"
              cx="18" cy="18" r="15.9"
              [attr.stroke-dasharray]="ringDash"
              [style.stroke]="ringColor"
            />
          </svg>
          <span class="score-text">{{ trade.setupScore ?? 0 }}</span>
        </div>
      </div>

      <!-- Price Row -->
      <div class="price-row">
        <div class="price-item">
          <span class="price-label">Entry</span>
          <span class="price-value entry">{{ trade.entryPrice != null ? '₹' + (trade.entryPrice | number:'1.0-2') : '—' }}</span>
        </div>
        <div class="price-item">
          <span class="price-label">Stop Loss</span>
          <span class="price-value stop">{{ trade.stopLoss != null ? '₹' + (trade.stopLoss | number:'1.0-2') : '—' }}</span>
          @if (stopLossPct !== null) {
            <span class="price-pct stop">{{ stopLossPct }}%</span>
          }
        </div>
        <div class="price-item">
          <span class="price-label">Target 1</span>
          <span class="price-value target">{{ trade.target1 != null ? '₹' + (trade.target1 | number:'1.0-2') : '—' }}</span>
          @if (target1Pct !== null) {
            <span class="price-pct target">+{{ target1Pct }}%</span>
          }
        </div>
        <div class="price-item">
          <span class="price-label">Target 2</span>
          <span class="price-value target">{{ trade.target2 != null ? '₹' + (trade.target2 | number:'1.0-2') : '—' }}</span>
          @if (target2Pct !== null) {
            <span class="price-pct target">+{{ target2Pct }}%</span>
          }
        </div>
      </div>

      <!-- Checks Grid -->
      @if (checkItems.length > 0) {
        <div class="checks-grid">
          <div class="check-item" *ngFor="let check of checkItems">
            <span class="check-icon" [class.pass]="check.value" [class.fail]="!check.value">
              {{ check.value ? '✓' : '✗' }}
            </span>
            <span class="check-label">{{ check.label }}</span>
          </div>
        </div>
      }

      <!-- Metrics Strip -->
      @if (metricItems.length > 0) {
        <div class="metrics-strip">
          <div class="metric-pill" *ngFor="let m of metricItems">
            <span class="metric-label">{{ m.label }}</span>
            <span class="metric-value" [ngClass]="m.cls">{{ m.value }}</span>
          </div>
        </div>
      }

      <!-- Expanded: Pattern Tags + full metrics -->
      @if (expanded()) {
        <div class="expanded-section" (click)="$event.stopPropagation()">
          @if (trade.patterns) {
            <div class="pattern-tags">
              <span class="tag-label">Patterns</span>
              @if (trade.patterns.isHammer) {
                <span class="pattern-tag">🔨 Hammer</span>
              }
              @if (trade.patterns.isBullishEngulfing) {
                <span class="pattern-tag">🕯️ Bullish Engulfing</span>
              }
              @if (!trade.patterns.isHammer && !trade.patterns.isBullishEngulfing) {
                <span class="pattern-none">No named patterns</span>
              }
            </div>
          }

          @if (trade.metrics; as m) {
            <div class="extended-metrics">
              <div class="ext-metric">
                <span class="ext-label">Supertrend</span>
                <span class="ext-value">{{ m.supertrend != null ? '₹' + (m.supertrend | number:'1.0-2') : '—' }}</span>
              </div>
              <div class="ext-metric">
                <span class="ext-label">EMA 20</span>
                <span class="ext-value">{{ m.ema20 != null ? '₹' + (m.ema20 | number:'1.0-2') : '—' }}</span>
              </div>
              <div class="ext-metric">
                <span class="ext-label">SMA 50</span>
                <span class="ext-value">{{ m.sma50 != null ? '₹' + (m.sma50 | number:'1.0-2') : '—' }}</span>
              </div>
              <div class="ext-metric">
                <span class="ext-label">SMA 200</span>
                <span class="ext-value">{{ m.sma200 != null ? '₹' + (m.sma200 | number:'1.0-2') : '—' }}</span>
              </div>
              <div class="ext-metric">
                <span class="ext-label">Vol Multiple</span>
                <span class="ext-value" [class.surge]="trade.checks?.isVolumeSurge">
                  {{ m.volumeMultiple != null ? (m.volumeMultiple | number:'1.2-2') + 'x' : '—' }}
                </span>
              </div>
              <div class="ext-metric">
                <span class="ext-label">Pivot PP</span>
                <span class="ext-value">{{ m.pivot_PP != null ? '₹' + (m.pivot_PP | number:'1.0-2') : '—' }}</span>
              </div>
              <div class="ext-metric">
                <span class="ext-label">Pivot S1</span>
                <span class="ext-value">{{ m.pivot_S1 != null ? '₹' + (m.pivot_S1 | number:'1.0-2') : '—' }}</span>
              </div>
              <div class="ext-metric">
                <span class="ext-label">Pivot R1</span>
                <span class="ext-value">{{ m.pivot_R1 != null ? '₹' + (m.pivot_R1 | number:'1.0-2') : '—' }}</span>
              </div>
            </div>
          }

          @if (!trade.patterns && !trade.metrics) {
            <span class="pattern-none">No extended details available</span>
          }
        </div>
      }

      <div class="expand-hint">{{ expanded() ? '▲ Less' : '▼ More' }}</div>
    </div>
  `,
  styleUrls: ['./stock-card.component.css'],
})
export class StockCardComponent {
  @Input() trade!: StockSignal;

  expanded = signal(false);

  toggleExpand() {
    this.expanded.update((v) => !v);
  }

  get signalClass(): string {
    return this.trade.signal === 'BUY' ? 'badge-buy' : 'badge-neutral';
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
      { label: 'Price', value: m.price != null ? `₹${m.price.toFixed(0)}` : '—', cls: '' },
      {
        label: 'Vol ×',
        value: m.volumeMultiple != null ? m.volumeMultiple.toFixed(2) : '—',
        cls: m.volumeMultiple != null && m.volumeMultiple >= 1.5 ? 'metric-surge' : '',
      },
    ];
  }

  private rsiClass(rsi?: number | null): string {
    if (rsi == null) return '';
    if (rsi > 70) return 'metric-overbought';
    if (rsi < 40) return 'metric-oversold';
    return 'metric-normal';
  }
}
