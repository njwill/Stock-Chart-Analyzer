# Stock Chart Analysis Application

## Overview

This is a web-based stock chart analysis tool that leverages AI (Claude/Anthropic) to provide professional technical analysis of stock charts. Users can either **upload chart images** OR **generate charts internally** by entering a ticker symbol. Analysis includes trend identification, chart patterns, indicator analysis, and trading scenarios with probability-weighted projections.

The application is built as a full-stack TypeScript application with a React frontend and Express backend, designed for traders and technical analysts seeking AI-powered insights into stock chart patterns and market structure.

**Domain & Analytics:**
- Deployed at options4l.com
- Google Analytics tracking (G-80F55YPB2F) with cookie domain set to options4l.com

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript
- Vite as build tool and dev server
- Wouter for client-side routing
- TanStack Query for server state management
- Shadcn/ui component library (New York variant) with Radix UI primitives
- Tailwind CSS for styling with custom design tokens

**Design System:**
- Dark-first design inspired by Robinhood's aesthetic
- Pure black (#000000) backgrounds with dark gray (#1F2123) elevated surfaces
- Classic green (#00C805) as signature accent for primary actions and CTAs
- Typography: Inter for UI text, JetBrains Mono for numerical data
- Data visualization: Green (#5AC53A) for gains, Red-Orange (#EB5D2A) for losses
- "Less is More" philosophy: Maximum 3-4 colors per screen, sophisticated and focused
- High contrast white text on black, minimal shadows, modern rounded corners

**Key Components:**
- `AnalysisDisplay`: Clean, document-style analysis display with typography-driven hierarchy
  - Redesigned (Nov 2025) to remove excessive card boxes and improve readability
  - Only ticker/bias header uses Card component
  - Section headings are bold text without borders
  - Separator components provide visual breaks between major sections
  - Max-width container (4xl) for optimal reading
  - **Rendering Order (Nov 2025):** Indicators → Divergences/Trends → Patterns → Scenarios
    - Fixed to match prompt's numbered section order
    - Technical Indicators always displays first (section 1)
  - Maintained all data-testid attributes for testing
- **Tab-based UI (Dec 2025):** Toggle between "Upload Chart" and "Generate Chart" modes
  - Upload Chart: File upload via react-dropzone with image preview and clipboard paste support
  - Generate Chart: Ticker symbol input for server-side chart generation
- Form controls for timeframe selection (7, 14, 30, 45, 90 days, or custom)
- Progress indicators for analysis status with multi-stage tracking
- Toast notifications for user feedback

**State Management:**
- TanStack Query for API calls and caching
- Local React state for form inputs and UI state
- No global state management (Redux/Zustand) - keeping it simple with query cache

### Backend Architecture

**Technology Stack:**
- Node.js with Express
- TypeScript (ESM modules)
- Multer for multipart/form-data file uploads
- Anthropic SDK for AI integration

**API Design:**
- RESTful endpoint: `POST /api/analyze-chart`
  - Accepts multipart form data with chart image and timeframe parameters
  - File size limit: 10MB
  - Image validation (only image MIME types accepted)
  - Memory storage (no disk persistence) for uploaded files
- RESTful endpoint: `POST /api/generate-chart` (Dec 2025)
  - Accepts JSON body: `{ticker: string, timeframe: string}`
  - Returns base64-encoded PNG chart image
  - Server-side chart generation using Yahoo Finance + Chart.js

**Chart Generation (Dec 2025):**
- `server/chartGenerator.ts`: Generates technical analysis charts server-side
- **Data Source:** Yahoo Finance API (yahoo-finance2 package)
  - No API key required (free tier)
  - Fetches OHLCV data based on timeframe
- **Historical Data Strategy (Dec 2025):**
  - Charts show 2-3x more history than the projection period for better context
  - This gives Claude enough trend/pattern data to make meaningful predictions
- **Timeframe Mapping (projection → historical data shown):**
  - 7-day projection → 30 days of daily candles
  - 14-day projection → 45 days of daily candles
  - 30-day projection → 90 days of daily candles
  - 45-day projection → 120 days of daily candles
  - 90-day projection → 180 days of daily candles
- **Technical Indicators Included:**
  - EMA 20 (orange)
  - EMA 50 (blue)
  - VWAP - Volume Weighted Average Price (purple) - added Dec 2025
  - Bollinger Bands (20, 2) with shaded fill
  - RSI (14) - separate panel below main chart
  - MACD (12, 26, 9) with histogram - separate panel below RSI (signal line fix Dec 2025)
  - ATR (14) - Average True Range volatility indicator - added Dec 2025
  - Volume bars (color-coded green/red)
- **Legend with Current Values (Dec 2025):**
  - Top-left: EMA 20, EMA 50, VWAP, Bollinger Bands range with live values
  - Top-right: Current price, ATR value
  - RSI panel: RSI value (color-coded: red >70, green <30)
  - MACD panel: Line and Signal values
- **Chart Styling:** Robinhood-inspired dark theme
  - Pure black (#000000) background
  - Classic green (#00C805) accents
  - ~186KB PNG output at 1200x1300 resolution
  - Generation time: ~1 second

**AI Integration:**
- Uses Claude Sonnet 4.5 (claude-sonnet-4-5-20250929) as default model - upgraded Dec 2025
- **Prompt Loading (Nov 2025):** Inlined as constant in `server/anthropic.ts` for production compatibility
  - Previously loaded from `server/prompts/chart-analysis-prompt.txt` file
  - Now stored as `ANALYSIS_PROMPT` constant to work in published deployments
  - **Prompt Structure:** Explicit numbered sections to ensure consistent output:
    - "1. TECHNICAL INDICATORS" (with indicators as bullet points, not separate headings)
    - "2. DIVERGENCES & TRENDS"
    - "3. CHART PATTERNS"
    - "4. SCENARIOS" (with probabilities adding to ~100%)
  - Includes explicit instruction: "Do NOT create separate headings for each indicator"
  - Format: "Scenario N: [Direction] [Description] (XX% probability)"
- **Chart Patterns Diagram (Nov 2025):** Lazy-loaded with in-memory caching
  - Loaded from `attached_assets/Chart Patterns Diagram_1762709907421.png` on first analysis request
  - Cached in memory (`cachedPatternsBase64`) for all subsequent requests
  - 704KB PNG reference image (960KB base64) for pattern recognition
  - **Performance:** First request loads from disk (~17s), subsequent requests use cache (no disk I/O)
  - **Production note:** Works in development; for production deployment, inline base64 or use Object Storage
- Vision API for chart image analysis with multi-format support (PNG, JPEG, WebP, GIF)
  - Dynamic MIME type detection instead of hardcoded format
  - **Image Order:** Chart image sent FIRST, then patterns diagram (matches message context)
- **Response Parsing (Nov 2025):**
  - Parser recognizes numbered headings ("1. TITLE"), Markdown ("#"), and bold ("**TITLE**")
  - Section mapping includes 'divergence/divergences' → 'trend', 'indicator/technical indicator' → 'indicators'
  - Sections without matches are dropped (logged as null in debug mode)
  - Debug logging tracks section classification for troubleshooting
- **Bias Calculation (Nov 2025):**
  - Overall bias calculated from scenario probabilities, not Claude's statement
  - Parser extracts direction (bullish/bearish/neutral) and probability from each scenario
  - Direction detected from first occurrence in scenario header (first 3 lines)
  - Probabilities aggregated by direction; highest total determines overall bias
  - Ensures badge consistency with scenario probabilities
  - Comprehensive fallback logic for malformed/missing scenario data

**Request/Response Flow:**
1. Client uploads chart image with timeframe selection
2. Server validates file type and size
3. Image converted to base64 for Anthropic API
4. Custom prompt + chart image + reference diagram sent to Claude
5. AI response parsed and structured
6. JSON response returned with analysis text and metadata

### Data Storage

**Current Implementation:**
- In-memory storage via `MemStorage` class
- User management schema defined but minimal usage (appears to be template code)
- No persistent database for chart analyses or user data
- File uploads stored in memory only (not persisted to disk)

**Database Schema (Drizzle ORM):**
- Configured for PostgreSQL via Neon Database
- Schema defined in `shared/schema.ts` with Zod validation
- Database URL from environment variable
- Migrations configured to `./migrations` directory
- **Note:** Database appears provisioned but not actively used for core functionality

**Rationale:**
- Stateless analysis service - each request is independent
- No need to store historical analyses or user sessions
- Simplifies deployment and scaling
- Reduces data privacy concerns (no chart storage)

### External Dependencies

**Third-Party Services:**
1. **Anthropic Claude API**
   - Primary AI service for chart analysis
   - Requires `ANTHROPIC_API_KEY` environment variable
   - Uses vision capabilities for image analysis
   - Current model: claude-sonnet-4-20250514

2. **Yahoo Finance (yahoo-finance2)**
   - Stock market data for chart generation
   - No API key required (public API)
   - Supports multiple data intervals (hourly, daily)

3. **Neon Database (PostgreSQL)**
   - Serverless PostgreSQL via `@neondatabase/serverless`
   - Configured but minimally utilized in current implementation
   - Connection string via `DATABASE_URL` environment variable
   - Ready for future feature expansion (user accounts, analysis history, etc.)

4. **Google Fonts**
   - Inter font family (weights: 400, 500, 600, 700)
   - JetBrains Mono (weights: 400, 500, 600, 700)
   - Loaded via CDN in HTML head

**Development Tools:**
- Replit-specific plugins for dev banner, error overlay, and cartographer
- ESBuild for server bundling in production
- Drizzle Kit for database migrations

**UI Component Libraries:**
- Radix UI primitives (accordion, dialog, dropdown, select, toast, etc.)
- Custom Shadcn/ui components built on Radix
- Lucide React for icons
- class-variance-authority for component variants
- react-dropzone for file uploads

**Validation & Type Safety:**
- Zod schemas for request/response validation
- Shared schema definitions between client and server
- TypeScript strict mode enabled