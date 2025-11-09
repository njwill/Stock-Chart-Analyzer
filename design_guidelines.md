# Stock Chart Analysis App - Design Guidelines

## Design Approach

**Selected Approach:** Design System - Material Design adapted for financial/trading applications

**Justification:** This is a utility-focused, information-dense application where accuracy, clarity, and professional presentation are paramount. Drawing inspiration from Bloomberg Terminal, TradingView, and Robinhood's clean data presentation.

**Key Principles:**
- Data clarity above all - every element serves analytical purpose
- Professional credibility through restrained, purposeful design
- Efficient information hierarchy for quick decision-making
- Trust-building through clean, organized layouts

## Typography

**Font Stack:**
- Primary: 'Inter' (Google Fonts) - clean, highly legible for data
- Monospace: 'JetBrains Mono' (Google Fonts) - for numerical data, levels, prices

**Type Scale:**
- Headers: text-2xl to text-3xl, font-semibold
- Section Titles: text-lg, font-semibold
- Body Text: text-base, font-normal
- Data Labels: text-sm, font-medium
- Numerical Data: text-base, font-mono
- Small Print/Meta: text-xs

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Tight spacing: gap-2, p-2 (within cards, between inline elements)
- Standard spacing: gap-4, p-4, mb-6 (between related elements)
- Section spacing: py-8, py-12 (between major sections)
- Container padding: px-4 md:px-6 lg:px-8

**Grid Structure:**
- Main container: max-w-7xl mx-auto
- Single-column layout for analysis flow
- Two-column split for upload/results when both visible

## Component Library

### Core Navigation
**Header:**
- Fixed top navigation, h-16
- Left: App logo/title (text-xl font-semibold)
- Right: Upload new analysis button (if applicable to context)
- Border bottom for separation
- px-4 md:px-8

### Upload Zone
**File Upload Area:**
- Large drag-and-drop zone: min-h-64
- Dashed border (border-2 border-dashed)
- Centered content with upload icon (from Heroicons - cloud-arrow-up)
- "Drop chart image here or click to browse" text
- Supported formats note (text-xs)
- Rounded corners: rounded-lg

**Timeframe Selector:**
- Placed directly below upload zone
- Label: "Analysis Timeframe" (text-sm font-medium, mb-2)
- Dropdown/select: Full width on mobile, max-w-xs on desktop
- Options: 7 days, 14 days, 30 days, 45 days, 90 days, Custom
- Padding: px-4 py-2.5

**Analyze Button:**
- Primary CTA: "Analyze Chart"
- Full width on mobile, max-w-xs centered on desktop
- Height: h-12
- Font: text-base font-semibold
- Rounded: rounded-lg
- mt-6 spacing from selector

### Analysis Results Display

**Preview Card:**
- Uploaded chart thumbnail
- Compact display: max-h-48 on mobile, max-h-64 on desktop
- Rounded: rounded-lg
- mb-8 from analysis content

**Analysis Structure:**
Vertical flow with clear section breaks:

1. **Header Summary** (mb-8)
   - Ticker/Timeframe identified (text-xl font-semibold)
   - Overall bias badge (inline, px-3 py-1, rounded-full, text-sm font-medium)
   - Date range noted (text-sm)

2. **Context Section** (mb-8)
   - Section title: "Chart Context" (text-lg font-semibold mb-4)
   - Bulleted limitations/observations
   - Each point: mb-2

3. **Trend Analysis** (mb-8)
   - Section title: "Trend & Market Structure"
   - Sub-sections for each timeframe with clear labels
   - Key levels highlighted in monospace font
   - Support/resistance levels in simple list format

4. **Chart Patterns** (mb-8)
   - Section title: "Identified Patterns"
   - Each pattern: Card format (p-4, rounded-lg, mb-4)
     - Pattern name (font-semibold)
     - Formation status (text-sm)
     - Implication (bullish/bearish indicator)

5. **Indicator Analysis** (mb-8)
   - Section title: "Technical Indicators"
   - Grid layout on desktop: grid grid-cols-1 md:grid-cols-2 gap-4
   - Each indicator card: p-4, rounded-lg
     - Indicator name (font-semibold, mb-2)
     - Current reading (font-mono, text-lg)
     - Interpretation (text-sm)

6. **Bias Summary** (mb-8)
   - Section title: "Bullish vs Bearish Assessment"
   - Clear statement per timeframe
   - Backing evidence in bullet points

7. **Scenarios** (mb-8)
   - Section title: "Potential Scenarios"
   - Each scenario: Card (p-6, rounded-lg, mb-4)
     - Scenario name (text-lg font-semibold)
     - Trigger levels (font-mono)
     - Invalidation levels (font-mono)
     - Confidence indicator

8. **Disclaimer** (text-xs, p-4, rounded-lg, mt-8)

### Data Presentation Elements

**Key Level Displays:**
- Monospace font for all price levels
- Format: "Support: $123.45" with spacing
- Use dl/dt/dd structure for semantic markup

**Bias Indicators:**
- Bullish/Bearish/Neutral badges
- Inline badges: px-3 py-1, rounded-full, text-sm font-semibold
- Icons from Heroicons: arrow-trending-up, arrow-trending-down, minus

**Loading State:**
- Centered spinner during analysis
- "Analyzing chart..." text (text-lg)
- Subtle pulse animation

### Icons
**Library:** Heroicons (via CDN)
**Key Icons:**
- cloud-arrow-up (upload)
- arrow-trending-up/down (bias indicators)
- chart-bar (analysis sections)
- exclamation-triangle (warnings/limitations)
- check-circle (confirmations)

## Forms & Interactions

**Input Fields:**
- Height: h-10 for text inputs
- Padding: px-4
- Rounded: rounded-lg
- Border width: border
- Focus states: Clear focus ring (ring-2)

**Buttons:**
- Primary: h-10 md:h-12, px-6, rounded-lg, font-semibold
- Secondary: Similar sizing, lighter treatment
- Icon buttons: Square (w-10 h-10), rounded-lg

## Responsive Behavior

**Breakpoints:**
- Mobile-first approach
- md: 768px (tablet)
- lg: 1024px (desktop)

**Mobile Adjustments:**
- Single column throughout
- Full-width buttons
- Reduced padding (px-4 vs px-8)
- Stacked indicator cards
- Compact spacing (py-6 vs py-12)

## Animation Guidelines

**Minimal, Purpose-Driven:**
- Upload zone: Subtle border pulse on drag-over
- Analysis loading: Smooth spinner rotation
- No scroll animations
- No decorative transitions

## Images

**No hero image** - This is a utility application focused on function over form.

**Training Reference Image:**
- Chart Patterns Diagram stored in backend, not displayed in UI
- Used programmatically for Claude analysis context

**User-Uploaded Charts:**
- Display as compact preview thumbnail after upload
- Maintain aspect ratio
- Max height constraints for consistent layout