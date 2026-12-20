import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StockSignal } from '../models/stock-signal.model';

const metrics = (rsi: number) => ({
  price: 100,
  supertrend: 95,
  volumeMultiple: 1.5,
  rsi,
  ema20: 98,
  sma50: 96,
  sma200: 90,
  pivot_PP: 99,
  pivot_S1: 94,
  pivot_R1: 105,
});

/**
 * Fixture-backed replacement for stock.service.ts, swapped in by the `e2e` build
 * configuration (angular.json fileReplacements). Never part of the production bundle.
 */
const E2E_TRADES: StockSignal[] = [
  {
    id: 'alpha',
    symbol: 'ALPHA',
    signal: 'BUY',
    setupScore: 90,
    entryPrice: 100,
    stopLoss: 95,
    target1: 110,
    target2: 120,
    checks: null,
    metrics: metrics(60),
  },
  {
    id: 'beta',
    symbol: 'BETA',
    signal: 'BUY',
    setupScore: 60,
    entryPrice: 200,
    stopLoss: 190,
    target1: 220,
    target2: 240,
    checks: null,
    metrics: metrics(50),
  },
  {
    id: 'gamma',
    symbol: 'GAMMA',
    signal: 'NO_SETUP',
    setupScore: 30,
    entryPrice: null,
    stopLoss: null,
    target1: null,
    target2: null,
    checks: null,
    metrics: metrics(40),
  },
  {
    id: 'delta',
    symbol: 'DELTA',
    signal: 'NO_SETUP',
    setupScore: null,
    entryPrice: null,
    stopLoss: null,
    target1: null,
    target2: null,
    checks: null,
    metrics: null,
  },
];

@Injectable({ providedIn: 'root' })
export class StockService {
  getSwingTrades(): Observable<StockSignal[]> {
    return of(E2E_TRADES);
  }
}
