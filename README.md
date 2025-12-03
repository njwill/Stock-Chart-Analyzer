# Stock Chart Analysis with AI

An AI-powered stock chart analysis tool that uses Claude Sonnet 4.5 vision to provide professional technical analysis. Upload your own chart images or generate charts by entering a ticker symbol - get detailed analysis including trend identification, chart patterns, indicator readings, and probability-weighted trading scenarios.

**Live Demo:** [options4l.com](https://options4l.com)

## Features

### Two Ways to Analyze Charts

1. **Upload Your Own Chart** - Drag & drop, click to upload, or paste from clipboard (Ctrl/Cmd+V)
2. **Generate Chart by Ticker** - Enter any stock symbol to auto-generate a professional chart with all indicators

### AI-Powered Analysis

- **Technical Indicators** - Detailed readings for RSI, MACD, EMA crossovers, Bollinger Bands, VWAP, ATR
- **Divergence Detection** - Identifies divergences between price and indicators
- **Chart Pattern Recognition** - Detects classic patterns (head & shoulders, wedges, flags, etc.)
- **Trading Scenarios** - 2-3 probability-weighted scenarios with specific triggers and targets
- **Overall Bias** - Bullish/Bearish/Neutral assessment calculated from scenario probabilities

### Generated Charts Include

- OHLC Candlesticks
- EMA 20 (Yellow) & EMA 50 (Pink)
- VWAP (Purple)
- Bollinger Bands (20, 2) with shaded fill
- RSI (14) with overbought/oversold zones
- MACD (12, 26, 9) with histogram
- ATR (14) for volatility
- Volume bars (color-coded green/red)
- Live indicator values in legend

### Projection Timeframes

- 7, 14, 30, 45, or 90 days
- Custom timeframe support

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, Shadcn/ui |
| Backend | Node.js, Express |
| AI | Claude Sonnet 4.5 (Anthropic Vision API) |
| Data | Yahoo Finance API |
| Charts | Chart.js with chartjs-node-canvas |

## Getting Started

### Prerequisites

- Node.js 20+
- Anthropic API key ([get one here](https://console.anthropic.com/))

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/stock-chart-analysis.git
cd stock-chart-analysis

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### Environment Variables

Create a `.env` file in the root directory:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

If running on Replit, you can also use the managed API key:
```env
AI_INTEGRATIONS_ANTHROPIC_API_KEY=your_replit_managed_key
```

### Running the App

```bash
# Development mode
npm run dev

# The app will be available at http://localhost:5000
```

## How It Works

### Chart Generation Flow

1. User enters a ticker symbol (e.g., AAPL, TSLA)
2. Server fetches OHLCV data from Yahoo Finance
3. Technical indicators are calculated server-side
4. Chart.js renders a professional candlestick chart as PNG
5. Chart is sent to Claude for analysis

### Historical Data Strategy

Charts show 2-3x more history than the projection period for better context:

| Projection | Historical Data Shown |
|------------|----------------------|
| 7 days | 30 days |
| 14 days | 45 days |
| 30 days | 90 days |
| 45 days | 120 days |
| 90 days | 180 days |

### AI Analysis Flow

1. Chart image is converted to base64
2. A reference "Chart Patterns Diagram" is included for pattern recognition
3. Custom prompt instructs Claude on output format
4. Response is parsed into structured sections
5. Overall bias is calculated from scenario probabilities

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Page components
│   │   └── lib/            # Utilities
├── server/                 # Express backend
│   ├── anthropic.ts        # Claude API integration
│   ├── chartGenerator.ts   # Chart generation logic
│   ├── routes.ts           # API endpoints
│   └── index.ts            # Server entry point
├── shared/                 # Shared types/schemas
│   └── schema.ts           # Zod schemas
└── attached_assets/        # Reference images
```

## API Endpoints

### POST /api/analyze-chart

Analyze an uploaded chart image.

**Request:** `multipart/form-data`
- `chart` - Image file (PNG, JPEG, WebP)
- `timeframe` - "7", "14", "30", "45", "90", or "custom"
- `customTimeframe` - Number (if timeframe is "custom")

**Response:**
```json
{
  "analysis": "Full analysis text...",
  "ticker": "AAPL",
  "timeframe": "30 days",
  "overallBias": "bullish"
}
```

### POST /api/generate-chart

Generate a chart for a ticker symbol.

**Request:** `application/json`
```json
{
  "ticker": "AAPL",
  "timeframe": "30"
}
```

**Response:**
```json
{
  "image": "base64_encoded_png...",
  "ticker": "AAPL"
}
```

## Design

The UI follows a Robinhood-inspired dark theme:

- **Background:** Pure black (#000000)
- **Surfaces:** Dark gray (#1F2123)
- **Primary Accent:** Classic green (#00C805)
- **Gains:** Green (#5AC53A)
- **Losses:** Red-Orange (#EB5D2A)
- **Typography:** Inter (UI) + JetBrains Mono (numbers)

## Disclaimer

This tool is for educational and informational purposes only. The analysis provided is not financial advice. Always do your own research and consult with a qualified financial advisor before making investment decisions.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Acknowledgments

- [Anthropic](https://anthropic.com) for Claude AI
- [Yahoo Finance](https://finance.yahoo.com) for market data
- [Shadcn/ui](https://ui.shadcn.com) for beautiful components
- [Chart.js](https://www.chartjs.org) for chart rendering
