import YahooFinance from 'yahoo-finance2';
import { ChartJSNodeCanvas } from 'chartjs-node-canvas';
import type { ChartConfiguration } from 'chart.js';

const yahooFinance = new YahooFinance();

const CHART_WIDTH = 1200;
const CHART_HEIGHT = 900;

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
    if (macdLine[i] !== undefined && signalLine[signalIdx] !== undefined) {
      fullSignal[i] = signalLine[signalIdx];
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

function formatDate(date: Date, interval: string): string {
  if (interval === '15m' || interval === '1h') {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getDateRangeForTimeframe(timeframeDays: number): { period: string; interval: string } {
  if (timeframeDays <= 7) {
    return { period: '1mo', interval: '1h' };
  } else if (timeframeDays <= 14) {
    return { period: '2mo', interval: '1h' };
  } else if (timeframeDays <= 45) {
    return { period: '6mo', interval: '1d' };
  } else {
    return { period: '1y', interval: '1d' };
  }
}

export async function generateStockChart(ticker: string, timeframeDays: number): Promise<string> {
  const { period, interval } = getDateRangeForTimeframe(timeframeDays);
  
  console.log(`[ChartGen] Fetching ${ticker} data: period=${period}, interval=${interval}`);
  
  const queryOptions: any = {
    period1: new Date(Date.now() - (timeframeDays <= 45 ? 180 : 365) * 24 * 60 * 60 * 1000),
    period2: new Date(),
    interval: interval,
  };

  const result: any = await yahooFinance.chart(ticker, queryOptions);
  
  if (!result.quotes || result.quotes.length === 0) {
    throw new Error(`No data found for ticker ${ticker}`);
  }

  const stockData: StockData[] = result.quotes
    .filter((q: any) => q.close !== null && q.open !== null && q.high !== null && q.low !== null)
    .map((q: any) => ({
      date: new Date(q.date),
      open: q.open!,
      high: q.high!,
      low: q.low!,
      close: q.close!,
      volume: q.volume || 0,
    }));

  if (stockData.length < 30) {
    throw new Error(`Insufficient data for ${ticker}. Need at least 30 data points.`);
  }

  console.log(`[ChartGen] Got ${stockData.length} data points for ${ticker}`);

  const closes = stockData.map(d => d.close);
  const labels = stockData.map(d => formatDate(d.date, interval));

  const ema20 = calculateEMA(closes, 20);
  const ema50 = calculateEMA(closes, 50);
  const { macd, signal, histogram } = calculateMACD(closes);
  const rsi = calculateRSI(closes, 14);
  const bollinger = calculateBollingerBands(closes, 20, 2);

  const chartJSNodeCanvas = new ChartJSNodeCanvas({ 
    width: CHART_WIDTH, 
    height: CHART_HEIGHT,
    backgroundColour: THEME.background,
  });

  const priceMin = Math.min(...stockData.map(d => d.low)) * 0.98;
  const priceMax = Math.max(...stockData.map(d => d.high)) * 1.02;
  const volumeMax = Math.max(...stockData.map(d => d.volume)) * 1.5;

  const candleColors = stockData.map(d => d.close >= d.open ? THEME.green : THEME.red);

  const configuration: ChartConfiguration = {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Price',
          data: closes,
          borderColor: THEME.text,
          borderWidth: 2,
          pointRadius: 0,
          fill: false,
          yAxisID: 'y',
          order: 1,
        },
        {
          label: 'EMA 20',
          data: ema20,
          borderColor: THEME.ema20,
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false,
          yAxisID: 'y',
          order: 2,
        },
        {
          label: 'EMA 50',
          data: ema50,
          borderColor: THEME.ema50,
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false,
          yAxisID: 'y',
          order: 3,
        },
        {
          label: 'BB Upper',
          data: bollinger.upper,
          borderColor: THEME.bollingerLine,
          borderWidth: 1,
          pointRadius: 0,
          fill: false,
          yAxisID: 'y',
          order: 4,
        },
        {
          label: 'BB Lower',
          data: bollinger.lower,
          borderColor: THEME.bollingerLine,
          borderWidth: 1,
          pointRadius: 0,
          fill: '-1',
          backgroundColor: THEME.bollingerBand,
          yAxisID: 'y',
          order: 5,
        },
        {
          label: 'Volume',
          data: stockData.map(d => d.volume),
          type: 'bar',
          backgroundColor: candleColors.map(c => c + '80'),
          yAxisID: 'volume',
          order: 10,
        },
      ],
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      layout: {
        padding: {
          top: 20,
          right: 20,
          bottom: 20,
          left: 20,
        },
      },
      plugins: {
        title: {
          display: true,
          text: `${ticker.toUpperCase()} Technical Analysis`,
          color: THEME.text,
          font: {
            size: 24,
            weight: 'bold',
          },
          padding: { bottom: 20 },
        },
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: THEME.textMuted,
            usePointStyle: true,
            padding: 15,
          },
        },
        tooltip: {
          enabled: false,
        },
      },
      scales: {
        x: {
          type: 'category',
          grid: {
            color: THEME.border + '40',
          },
          ticks: {
            color: THEME.textMuted,
            maxRotation: 45,
            autoSkip: true,
            maxTicksLimit: 12,
          },
        },
        y: {
          type: 'linear',
          position: 'right',
          min: priceMin,
          max: priceMax,
          grid: {
            color: THEME.border + '40',
          },
          ticks: {
            color: THEME.textMuted,
            callback: function(value: any) { return '$' + Number(value).toFixed(2); },
          },
        },
        volume: {
          type: 'linear',
          position: 'left',
          min: 0,
          max: volumeMax,
          grid: {
            display: false,
          },
          ticks: {
            color: THEME.textMuted,
            callback: function(value: any) {
              const num = Number(value);
              if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
              if (num >= 1000) return (num / 1000).toFixed(0) + 'K';
              return num.toString();
            },
          },
        },
      },
    },
  };

  const mainChartBuffer = await chartJSNodeCanvas.renderToBuffer(configuration);

  const rsiCanvas = new ChartJSNodeCanvas({ 
    width: CHART_WIDTH, 
    height: 200,
    backgroundColour: THEME.background,
  });

  const rsiConfig: ChartConfiguration = {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'RSI (14)',
          data: rsi,
          borderColor: THEME.rsiLine,
          borderWidth: 2,
          pointRadius: 0,
          fill: false,
        },
      ],
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: 'RSI (14)',
          color: THEME.text,
          font: { size: 14, weight: 'bold' },
          align: 'start',
        },
        legend: { display: false },
      },
      scales: {
        x: {
          type: 'category',
          display: false,
        },
        y: {
          min: 0,
          max: 100,
          grid: { color: THEME.border + '40' },
          ticks: { color: THEME.textMuted },
        },
      },
    },
  };

  const rsiBuffer = await rsiCanvas.renderToBuffer(rsiConfig);

  const macdCanvas = new ChartJSNodeCanvas({ 
    width: CHART_WIDTH, 
    height: 200,
    backgroundColour: THEME.background,
  });

  const validHistogram = histogram.filter(v => v !== undefined);
  const macdMin = validHistogram.length > 0 ? Math.min(...validHistogram) * 1.2 : -1;
  const macdMax = validHistogram.length > 0 ? Math.max(...validHistogram) * 1.2 : 1;

  const macdConfig: ChartConfiguration = {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'MACD Histogram',
          data: histogram,
          backgroundColor: histogram.map(v => v !== undefined ? (v >= 0 ? THEME.green + '80' : THEME.red + '80') : 'transparent'),
          borderWidth: 0,
        },
        {
          label: 'MACD Line',
          data: macd,
          type: 'line',
          borderColor: THEME.macdLine,
          borderWidth: 2,
          pointRadius: 0,
          fill: false,
        },
        {
          label: 'Signal Line',
          data: signal,
          type: 'line',
          borderColor: THEME.signalLine,
          borderWidth: 2,
          pointRadius: 0,
          fill: false,
        },
      ],
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: 'MACD (12, 26, 9)',
          color: THEME.text,
          font: { size: 14, weight: 'bold' },
          align: 'start',
        },
        legend: { display: false },
      },
      scales: {
        x: {
          type: 'category',
          display: false,
        },
        y: {
          min: macdMin,
          max: macdMax,
          grid: { color: THEME.border + '40' },
          ticks: { color: THEME.textMuted },
        },
      },
    },
  };

  const macdBuffer = await macdCanvas.renderToBuffer(macdConfig);

  const { createCanvas, loadImage } = await import('canvas');
  
  const finalCanvas = createCanvas(CHART_WIDTH, CHART_HEIGHT + 400);
  const ctx = finalCanvas.getContext('2d');
  
  ctx.fillStyle = THEME.background;
  ctx.fillRect(0, 0, CHART_WIDTH, CHART_HEIGHT + 400);

  const mainImg = await loadImage(mainChartBuffer);
  ctx.drawImage(mainImg, 0, 0);

  const rsiImg = await loadImage(rsiBuffer);
  ctx.drawImage(rsiImg, 0, CHART_HEIGHT);

  const macdImg = await loadImage(macdBuffer);
  ctx.drawImage(macdImg, 0, CHART_HEIGHT + 200);

  ctx.fillStyle = THEME.textMuted;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  const indicators = `Indicators: EMA(20), EMA(50), Bollinger Bands(20,2), RSI(14), MACD(12,26,9), Volume`;
  ctx.fillText(indicators, 20, CHART_HEIGHT + 390);

  ctx.textAlign = 'right';
  const dateStr = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  ctx.fillText(`Generated: ${dateStr}`, CHART_WIDTH - 20, CHART_HEIGHT + 390);

  const buffer = finalCanvas.toBuffer('image/png');
  const base64 = buffer.toString('base64');

  console.log(`[ChartGen] Generated chart for ${ticker}: ${(buffer.length / 1024).toFixed(0)}KB`);

  return base64;
}
