import YahooFinance from 'yahoo-finance2';
import { ChartJSNodeCanvas } from 'chartjs-node-canvas';
import type { ChartConfiguration } from 'chart.js';

const yahooFinance = new YahooFinance();

const CHART_WIDTH = 1600;
const CHART_HEIGHT = 1800;

const THEME = {
  background: '#000000',
  cardBackground: '#1F2123',
  primary: '#00C805',
  green: '#5AC53A',
  red: '#EB5D2A',
  text: '#FFFFFF',
  textMuted: '#9CA3AF',
  border: '#374151',
  ema20: '#F59E0B',
  ema50: '#3B82F6',
  ema200: '#8B5CF6',
  vwap: '#A855F7', // Purple for VWAP
  macdLine: '#00C805',
  signalLine: '#EF4444',
  rsiLine: '#00C805',
  bollingerBand: 'rgba(59, 130, 246, 0.3)',
  bollingerLine: '#3B82F6',
};

interface StockData {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

function calculateEMA(data: number[], period: number): number[] {
  const ema: number[] = [];
  const multiplier = 2 / (period + 1);
  
  let sum = 0;
  for (let i = 0; i < period && i < data.length; i++) {
    sum += data[i];
  }
  ema[period - 1] = sum / period;
  
  for (let i = period; i < data.length; i++) {
    ema[i] = (data[i] - (ema[i - 1] ?? 0)) * multiplier + (ema[i - 1] ?? 0);
  }
  
  return ema;
}

function calculateMACD(closes: number[]): { macd: number[]; signal: number[]; histogram: number[] } {
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  
  const macdLine: number[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (ema12[i] !== undefined && ema26[i] !== undefined) {
      macdLine[i] = ema12[i] - ema26[i];
    }
  }
  
  const validMacd = macdLine.filter(v => v !== undefined);
  const signalLine = calculateEMA(validMacd, 9);
  
  const histogram: number[] = [];
  let signalIdx = 0;
  for (let i = 0; i < macdLine.length; i++) {
    if (macdLine[i] !== undefined) {
      if (signalLine[signalIdx] !== undefined) {
        histogram[i] = macdLine[i] - signalLine[signalIdx];
      }
      signalIdx++;
    }
  }
  
  const fullSignal: number[] = [];
  signalIdx = 0;
  for (let i = 0; i < macdLine.length; i++) {
    if (macdLine[i] !== undefined) {
      if (signalLine[signalIdx] !== undefined) {
        fullSignal[i] = signalLine[signalIdx];
      }
      signalIdx++;
    }
  }
  
  return { macd: macdLine, signal: fullSignal, histogram };
}

function calculateRSI(closes: number[], period: number = 14): number[] {
  const rsi: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];
  
  for (let i = 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    gains[i] = change > 0 ? change : 0;
    losses[i] = change < 0 ? -change : 0;
  }
  
  let avgGain = 0;
  let avgLoss = 0;
  
  for (let i = 1; i <= period; i++) {
    avgGain += gains[i] || 0;
    avgLoss += losses[i] || 0;
  }
  avgGain /= period;
  avgLoss /= period;
  
  rsi[period] = avgLoss === 0 ? 100 : 100 - (100 / (1 + avgGain / avgLoss));
  
  for (let i = period + 1; i < closes.length; i++) {
    avgGain = (avgGain * (period - 1) + (gains[i] || 0)) / period;
    avgLoss = (avgLoss * (period - 1) + (losses[i] || 0)) / period;
    rsi[i] = avgLoss === 0 ? 100 : 100 - (100 / (1 + avgGain / avgLoss));
  }
  
  return rsi;
}

function calculateBollingerBands(closes: number[], period: number = 20, stdDev: number = 2): { upper: number[]; middle: number[]; lower: number[] } {
  const upper: number[] = [];
  const middle: number[] = [];
  const lower: number[] = [];
  
  for (let i = period - 1; i < closes.length; i++) {
    const slice = closes.slice(i - period + 1, i + 1);
    const avg = slice.reduce((a, b) => a + b, 0) / period;
    const variance = slice.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / period;
    const std = Math.sqrt(variance);
    
    middle[i] = avg;
    upper[i] = avg + stdDev * std;
    lower[i] = avg - stdDev * std;
  }
  
  return { upper, middle, lower };
}

function calculateVWAP(data: StockData[]): number[] {
  const vwap: number[] = [];
  let cumulativeTPV = 0; // Cumulative typical price * volume
  let cumulativeVolume = 0;
  
  for (let i = 0; i < data.length; i++) {
    const typicalPrice = (data[i].high + data[i].low + data[i].close) / 3;
    cumulativeTPV += typicalPrice * data[i].volume;
    cumulativeVolume += data[i].volume;
    
    if (cumulativeVolume > 0) {
      vwap[i] = cumulativeTPV / cumulativeVolume;
    }
  }
  
  return vwap;
}

function calculateATR(data: StockData[], period: number = 14): number[] {
  const atr: number[] = [];
  const trueRanges: number[] = [];
  
  for (let i = 0; i < data.length; i++) {
    if (i === 0) {
      trueRanges[i] = data[i].high - data[i].low;
    } else {
      const tr1 = data[i].high - data[i].low;
      const tr2 = Math.abs(data[i].high - data[i - 1].close);
      const tr3 = Math.abs(data[i].low - data[i - 1].close);
      trueRanges[i] = Math.max(tr1, tr2, tr3);
    }
  }
  
  // First ATR is simple average of first 'period' true ranges
  let sum = 0;
  for (let i = 0; i < period && i < trueRanges.length; i++) {
    sum += trueRanges[i];
  }
  atr[period - 1] = sum / period;
  
  // Subsequent ATRs use smoothing formula
  for (let i = period; i < data.length; i++) {
    atr[i] = (atr[i - 1] * (period - 1) + trueRanges[i]) / period;
  }
  
  return atr;
}

function formatDate(date: Date, interval: string): string {
  if (interval === '15m' || interval === '1h') {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + 
           date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getDataConfig(timeframeDays: number): { period: string; interval: string; dataPoints: number; warmupPoints: number } {
  // warmupPoints: extra data needed for indicator calculations (EMA50 needs 50, MACD needs ~35, etc.)
  const warmupPoints = 60;
  
  // Show 2-3x historical data for better context when projecting future price action
  // This gives Claude enough trend/pattern data to make meaningful predictions
  if (timeframeDays <= 7) {
    // 7-day projection → show 30 days of daily candles
    return { period: '6mo', interval: '1d', dataPoints: 30, warmupPoints };
  } else if (timeframeDays <= 14) {
    // 14-day projection → show 45 days of daily candles
    return { period: '6mo', interval: '1d', dataPoints: 45, warmupPoints };
  } else if (timeframeDays <= 30) {
    // 30-day projection → show 90 days of daily candles
    return { period: '1y', interval: '1d', dataPoints: 90, warmupPoints };
  } else if (timeframeDays <= 45) {
    // 45-day projection → show 120 days of daily candles
    return { period: '1y', interval: '1d', dataPoints: 120, warmupPoints };
  } else {
    // 90-day projection → show 180 days of daily candles
    return { period: '2y', interval: '1d', dataPoints: 180, warmupPoints };
  }
}

export async function generateStockChart(ticker: string, timeframeDays: number): Promise<string> {
  const { period, interval, dataPoints, warmupPoints } = getDataConfig(timeframeDays);
  
  console.log(`[ChartGen] Fetching ${ticker} data: period=${period}, interval=${interval}, target=${dataPoints} display points + ${warmupPoints} warmup`);
  
  // Fetch enough historical data for the display period + warmup
  // Use the period from config which already accounts for needed history
  const queryOptions: any = {
    period1: new Date(Date.now() - (period === '6mo' ? 180 : period === '1y' ? 365 : 730) * 24 * 60 * 60 * 1000),
    period2: new Date(),
    interval: interval,
  };

  const result: any = await yahooFinance.chart(ticker, queryOptions);
  
  if (!result.quotes || result.quotes.length === 0) {
    throw new Error(`No data found for ticker ${ticker}`);
  }

  let fullData: StockData[] = result.quotes
    .filter((q: any) => q.close !== null && q.open !== null && q.high !== null && q.low !== null)
    .map((q: any) => ({
      date: new Date(q.date),
      open: q.open!,
      high: q.high!,
      low: q.low!,
      close: q.close!,
      volume: q.volume || 0,
    }));

  // We need dataPoints for display + warmupPoints for indicator calculation
  const totalNeeded = dataPoints + warmupPoints;
  if (fullData.length > totalNeeded) {
    fullData = fullData.slice(-totalNeeded);
  }

  if (fullData.length < warmupPoints + 10) {
    throw new Error(`Insufficient data for ${ticker}. Need at least ${warmupPoints + 10} data points.`);
  }

  console.log(`[ChartGen] Fetched ${fullData.length} total points for ${ticker}`);

  // Calculate ALL indicators on the FULL dataset first (before slicing)
  const fullCloses = fullData.map(d => d.close);
  const fullEma20 = calculateEMA(fullCloses, 20);
  const fullEma50 = calculateEMA(fullCloses, 50);
  const fullMacdData = calculateMACD(fullCloses);
  const fullRsi = calculateRSI(fullCloses, 14);
  const fullBollinger = calculateBollingerBands(fullCloses, 20, 2);
  const fullVwap = calculateVWAP(fullData);
  const fullAtr = calculateATR(fullData, 14);

  // Now slice to get only the DISPLAY portion (last dataPoints entries)
  // The indicators are already "warmed up" by this point
  const displayStart = Math.max(0, fullData.length - dataPoints);
  const stockData = fullData.slice(displayStart);
  const ema20 = fullEma20.slice(displayStart);
  const ema50 = fullEma50.slice(displayStart);
  const macd = fullMacdData.macd.slice(displayStart);
  const signal = fullMacdData.signal.slice(displayStart);
  const histogram = fullMacdData.histogram.slice(displayStart);
  const rsi = fullRsi.slice(displayStart);
  const bollinger = {
    upper: fullBollinger.upper.slice(displayStart),
    middle: fullBollinger.middle.slice(displayStart),
    lower: fullBollinger.lower.slice(displayStart),
  };
  const vwap = fullVwap.slice(displayStart);
  const atr = fullAtr.slice(displayStart);
  
  const labels = stockData.map(d => formatDate(d.date, interval));

  console.log(`[ChartGen] Displaying ${stockData.length} data points for ${ticker} (indicators pre-calculated on ${fullData.length} points)`);

  const { createCanvas, loadImage } = await import('canvas');

  const finalCanvas = createCanvas(CHART_WIDTH, CHART_HEIGHT);
  const ctx = finalCanvas.getContext('2d');
  
  ctx.fillStyle = THEME.background;
  ctx.fillRect(0, 0, CHART_WIDTH, CHART_HEIGHT);

  ctx.fillStyle = THEME.text;
  ctx.font = 'bold 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${ticker.toUpperCase()} Technical Analysis`, CHART_WIDTH / 2, 45);

  const priceMin = Math.min(...stockData.map(d => d.low)) * 0.98;
  const priceMax = Math.max(...stockData.map(d => d.high)) * 1.02;
  const volumeMax = Math.max(...stockData.map(d => d.volume));

  const mainChartTop = 80;
  const mainChartHeight = 650;
  const mainChartBottom = mainChartTop + mainChartHeight;
  const chartLeft = 100;
  const chartRight = CHART_WIDTH - 100;
  const chartWidth = chartRight - chartLeft;

  const volumeTop = mainChartBottom + 30;
  const volumeHeight = 180;
  const volumeBottom = volumeTop + volumeHeight;

  const rsiTop = volumeBottom + 40;
  const rsiHeight = 200;
  const rsiBottom = rsiTop + rsiHeight;

  const macdTop = rsiBottom + 40;
  const macdHeight = 200;
  const macdBottom = macdTop + macdHeight;

  ctx.strokeStyle = THEME.border + '60';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = mainChartTop + (mainChartHeight / 4) * i;
    ctx.beginPath();
    ctx.moveTo(chartLeft, y);
    ctx.lineTo(chartRight, y);
    ctx.stroke();
    
    const price = priceMax - ((priceMax - priceMin) / 4) * i;
    ctx.fillStyle = THEME.textMuted;
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('$' + price.toFixed(2), chartLeft - 12, y + 5);
  }

  const candleGap = chartWidth / stockData.length;
  const candleWidth = Math.max(3, candleGap * 0.7);
  const volumeBarWidth = Math.max(3, candleGap * 0.85); // Wider bars for volume to reduce gaps

  if (bollinger.upper.some(v => v !== undefined)) {
    ctx.beginPath();
    ctx.strokeStyle = THEME.bollingerLine;
    ctx.lineWidth = 1;
    let started = false;
    for (let i = 0; i < stockData.length; i++) {
      if (bollinger.upper[i] !== undefined) {
        const x = chartLeft + i * candleGap + candleGap / 2;
        const y = mainChartTop + ((priceMax - bollinger.upper[i]) / (priceMax - priceMin)) * mainChartHeight;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
    }
    ctx.stroke();

    ctx.beginPath();
    started = false;
    for (let i = 0; i < stockData.length; i++) {
      if (bollinger.lower[i] !== undefined) {
        const x = chartLeft + i * candleGap + candleGap / 2;
        const y = mainChartTop + ((priceMax - bollinger.lower[i]) / (priceMax - priceMin)) * mainChartHeight;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
    }
    ctx.stroke();

    ctx.fillStyle = THEME.bollingerBand;
    ctx.beginPath();
    let firstValidIdx = -1;
    for (let i = 0; i < stockData.length; i++) {
      if (bollinger.upper[i] !== undefined) {
        const x = chartLeft + i * candleGap + candleGap / 2;
        const y = mainChartTop + ((priceMax - bollinger.upper[i]) / (priceMax - priceMin)) * mainChartHeight;
        if (firstValidIdx === -1) {
          ctx.moveTo(x, y);
          firstValidIdx = i;
        } else {
          ctx.lineTo(x, y);
        }
      }
    }
    for (let i = stockData.length - 1; i >= 0; i--) {
      if (bollinger.lower[i] !== undefined) {
        const x = chartLeft + i * candleGap + candleGap / 2;
        const y = mainChartTop + ((priceMax - bollinger.lower[i]) / (priceMax - priceMin)) * mainChartHeight;
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.fill();
  }

  for (let i = 0; i < stockData.length; i++) {
    const d = stockData[i];
    const x = chartLeft + i * candleGap + candleGap / 2;
    const isGreen = d.close >= d.open;
    const color = isGreen ? THEME.green : THEME.red;
    
    const highY = mainChartTop + ((priceMax - d.high) / (priceMax - priceMin)) * mainChartHeight;
    const lowY = mainChartTop + ((priceMax - d.low) / (priceMax - priceMin)) * mainChartHeight;
    const openY = mainChartTop + ((priceMax - d.open) / (priceMax - priceMin)) * mainChartHeight;
    const closeY = mainChartTop + ((priceMax - d.close) / (priceMax - priceMin)) * mainChartHeight;
    
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, highY);
    ctx.lineTo(x, lowY);
    ctx.stroke();
    
    ctx.fillStyle = color;
    const bodyTop = Math.min(openY, closeY);
    const bodyHeight = Math.max(Math.abs(closeY - openY), 1);
    ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);
  }

  function drawEMA(emaData: number[], color: string, label: string, yOffset: number) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    let started = false;
    for (let i = 0; i < stockData.length; i++) {
      if (emaData[i] !== undefined) {
        const x = chartLeft + i * candleGap + candleGap / 2;
        const y = mainChartTop + ((priceMax - emaData[i]) / (priceMax - priceMin)) * mainChartHeight;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
    }
    ctx.stroke();
  }

  drawEMA(ema20, THEME.ema20, 'EMA20', 0);
  drawEMA(ema50, THEME.ema50, 'EMA50', 15);
  drawEMA(vwap, THEME.vwap, 'VWAP', 30);

  ctx.fillStyle = THEME.textMuted;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Volume', chartLeft, volumeTop - 8);

  for (let i = 0; i < stockData.length; i++) {
    const d = stockData[i];
    const x = chartLeft + i * candleGap + candleGap / 2;
    const isGreen = d.close >= d.open;
    const color = isGreen ? THEME.green + '80' : THEME.red + '80';
    
    const barHeight = (d.volume / volumeMax) * volumeHeight;
    ctx.fillStyle = color;
    ctx.fillRect(x - volumeBarWidth / 2, volumeBottom - barHeight, volumeBarWidth, barHeight);
  }

  ctx.fillStyle = THEME.textMuted;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RSI (14)', chartLeft, rsiTop - 8);

  ctx.strokeStyle = THEME.border + '60';
  ctx.lineWidth = 1;
  [30, 50, 70].forEach(level => {
    const y = rsiTop + ((100 - level) / 100) * rsiHeight;
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.moveTo(chartLeft, y);
    ctx.lineTo(chartRight, y);
    ctx.stroke();
    ctx.setLineDash([]);
    
    ctx.fillStyle = THEME.textMuted;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(level.toString(), chartLeft - 8, y + 4);
  });

  ctx.beginPath();
  ctx.strokeStyle = THEME.rsiLine;
  ctx.lineWidth = 2.5;
  let started = false;
  for (let i = 0; i < stockData.length; i++) {
    if (rsi[i] !== undefined) {
      const x = chartLeft + i * candleGap + candleGap / 2;
      const y = rsiTop + ((100 - rsi[i]) / 100) * rsiHeight;
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
  }
  ctx.stroke();

  ctx.fillStyle = THEME.textMuted;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MACD (12, 26, 9)', chartLeft, macdTop - 8);

  const validHistogram = histogram.filter(v => v !== undefined);
  const validMacdLine = macd.filter(v => v !== undefined);
  const validSignal = signal.filter(v => v !== undefined);
  const allMacdValues = [...validHistogram, ...validMacdLine, ...validSignal];
  const macdMin = allMacdValues.length > 0 ? Math.min(...allMacdValues) * 1.1 : -1;
  const macdMax = allMacdValues.length > 0 ? Math.max(...allMacdValues) * 1.1 : 1;
  const macdRange = macdMax - macdMin;
  const macdZeroY = macdTop + ((macdMax - 0) / macdRange) * macdHeight;

  ctx.strokeStyle = THEME.border + '60';
  ctx.beginPath();
  ctx.moveTo(chartLeft, macdZeroY);
  ctx.lineTo(chartRight, macdZeroY);
  ctx.stroke();

  for (let i = 0; i < stockData.length; i++) {
    if (histogram[i] !== undefined) {
      const x = chartLeft + i * candleGap + candleGap / 2;
      const barHeight = (histogram[i] / macdRange) * macdHeight;
      const color = histogram[i] >= 0 ? THEME.green + '80' : THEME.red + '80';
      ctx.fillStyle = color;
      
      if (histogram[i] >= 0) {
        ctx.fillRect(x - volumeBarWidth / 2, macdZeroY - barHeight, volumeBarWidth, barHeight);
      } else {
        ctx.fillRect(x - volumeBarWidth / 2, macdZeroY, volumeBarWidth, -barHeight);
      }
    }
  }

  ctx.beginPath();
  ctx.strokeStyle = THEME.macdLine;
  ctx.lineWidth = 2;
  started = false;
  for (let i = 0; i < stockData.length; i++) {
    if (macd[i] !== undefined) {
      const x = chartLeft + i * candleGap + candleGap / 2;
      const y = macdTop + ((macdMax - macd[i]) / macdRange) * macdHeight;
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
  }
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = THEME.signalLine;
  ctx.lineWidth = 2;
  started = false;
  for (let i = 0; i < stockData.length; i++) {
    if (signal[i] !== undefined) {
      const x = chartLeft + i * candleGap + candleGap / 2;
      const y = macdTop + ((macdMax - signal[i]) / macdRange) * macdHeight;
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
  }
  ctx.stroke();

  const legendY = mainChartTop + 20;
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  
  // Get latest values for each indicator
  const lastIdx = stockData.length - 1;
  const lastClose = stockData[lastIdx].close;
  const lastEma20 = ema20.filter(v => v !== undefined).pop() || 0;
  const lastEma50 = ema50.filter(v => v !== undefined).pop() || 0;
  const lastVwap = vwap.filter(v => v !== undefined).pop() || 0;
  const lastAtr = atr.filter(v => v !== undefined).pop() || 0;
  const lastRsi = rsi.filter(v => v !== undefined).pop() || 0;
  const lastMacd = macd.filter(v => v !== undefined).pop() || 0;
  const lastSignal = signal.filter(v => v !== undefined).pop() || 0;
  const lastVolume = stockData[lastIdx].volume;
  const lastBBUpper = bollinger.upper.filter(v => v !== undefined).pop() || 0;
  const lastBBLower = bollinger.lower.filter(v => v !== undefined).pop() || 0;
  
  // Format volume for display
  const formatVolume = (vol: number): string => {
    if (vol >= 1e9) return (vol / 1e9).toFixed(2) + 'B';
    if (vol >= 1e6) return (vol / 1e6).toFixed(2) + 'M';
    if (vol >= 1e3) return (vol / 1e3).toFixed(1) + 'K';
    return vol.toString();
  };
  
  // Draw legend with current values on main chart
  const legendItems = [
    { color: THEME.ema20, label: 'EMA 20', value: '$' + lastEma20.toFixed(2) },
    { color: THEME.ema50, label: 'EMA 50', value: '$' + lastEma50.toFixed(2) },
    { color: THEME.vwap, label: 'VWAP', value: '$' + lastVwap.toFixed(2) },
    { color: THEME.bollingerLine, label: 'BB', value: '$' + lastBBLower.toFixed(2) + '-$' + lastBBUpper.toFixed(2) },
  ];
  
  let legendX = chartLeft + 15;
  ctx.font = '13px sans-serif';
  legendItems.forEach(item => {
    ctx.fillStyle = item.color;
    ctx.fillRect(legendX, legendY - 10, 14, 3);
    ctx.fillStyle = THEME.textMuted;
    ctx.fillText(item.label, legendX + 18, legendY);
    ctx.fillStyle = item.color;
    ctx.fillText(item.value, legendX + 18, legendY + 14);
    legendX += 125;
  });
  
  // Add ATR value to legend (right side of main chart)
  ctx.textAlign = 'right';
  ctx.font = '13px sans-serif';
  ctx.fillStyle = THEME.textMuted;
  ctx.fillText('ATR (14)', chartRight - 10, mainChartTop + 60);
  ctx.fillStyle = THEME.text;
  ctx.fillText('$' + lastAtr.toFixed(2), chartRight - 10, mainChartTop + 76);
  
  // Add current price on the right side of main chart
  ctx.textAlign = 'right';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = THEME.text;
  ctx.fillText('$' + lastClose.toFixed(2), chartRight - 10, mainChartTop + 25);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = THEME.textMuted;
  ctx.fillText('Current', chartRight - 10, mainChartTop + 42);
  
  // Add Volume value label
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = THEME.textMuted;
  ctx.fillText('Volume', chartLeft + 10, volumeTop + 20);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = THEME.green;
  ctx.fillText(formatVolume(lastVolume), chartLeft + 70, volumeTop + 20);
  
  // Add RSI value label
  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = THEME.textMuted;
  ctx.fillText('RSI (14)', chartLeft + 10, rsiTop + 20);
  const rsiColor = lastRsi > 70 ? THEME.red : lastRsi < 30 ? THEME.green : THEME.text;
  ctx.font = '14px sans-serif';
  ctx.fillStyle = rsiColor;
  ctx.fillText(lastRsi.toFixed(1), chartLeft + 75, rsiTop + 20);
  
  // Add MACD value labels
  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = THEME.textMuted;
  ctx.fillText('MACD', chartLeft + 10, macdTop + 20);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = THEME.macdLine;
  ctx.fillText('Line: ' + lastMacd.toFixed(3), chartLeft + 60, macdTop + 20);
  ctx.fillStyle = THEME.signalLine;
  ctx.fillText('Signal: ' + lastSignal.toFixed(3), chartLeft + 155, macdTop + 20);

  const labelStep = Math.ceil(stockData.length / 12);
  ctx.fillStyle = THEME.textMuted;
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < stockData.length; i += labelStep) {
    const x = chartLeft + i * candleGap + candleGap / 2;
    ctx.save();
    ctx.translate(x, macdBottom + 20);
    ctx.rotate(-Math.PI / 4);
    ctx.fillText(labels[i], 0, 0);
    ctx.restore();
  }

  ctx.fillStyle = THEME.textMuted;
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  const indicators = `Indicators: EMA(20,50), VWAP, BB(20,2), RSI(14), MACD(12,26,9), ATR(14), Volume`;
  ctx.fillText(indicators, 25, CHART_HEIGHT - 25);

  ctx.textAlign = 'right';
  const dateStr = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  ctx.fillText(`Generated: ${dateStr}`, CHART_WIDTH - 25, CHART_HEIGHT - 25);

  const buffer = finalCanvas.toBuffer('image/png');
  const base64 = buffer.toString('base64');

  console.log(`[ChartGen] Generated chart for ${ticker}: ${(buffer.length / 1024).toFixed(0)}KB`);

  return base64;
}
