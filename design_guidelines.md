# Stock Chart Analysis App - Design Guidelines

## Design Approach

**Selected Approach:** Modern, minimalist design inspired by Robinhood

**Justification:** Robinhood represents the modern standard for financial applications with its clean, approachable design that makes complex financial data accessible. Their signature green color conveys growth and prosperity - perfect for a stock analysis tool.

**Key Principles:**
- **Clean and minimal** - Generous white space, uncluttered layouts
- **Bold typography** - Large, confident headings that command attention
- **Vibrant accent color** - Robinhood's signature green for CTAs and positive indicators
- **Modern aesthetics** - Smooth rounded corners, subtle shadows, contemporary feel
- **High contrast** - Clear visual hierarchy with bold colors and strong typography

## Color Philosophy

**Primary Brand Color:** Robinhood Green (#00C805)
- Used for primary buttons, positive indicators (bullish), and key interactive elements
- Conveys growth, success, and forward momentum
- High contrast against both light and dark backgrounds

**Supporting Colors:**
- **Red**: For bearish indicators, destructive actions, warnings
- **Neutral Grays**: For backgrounds, borders, muted content
- **Black/White**: High contrast text for maximum readability

## Typography

**Font Stack:**
- Primary: 'Inter' (Google Fonts) - modern, highly legible, professional
- Monospace: 'JetBrains Mono' (Google Fonts) - for numerical data, price levels, technical values

**Type Scale:**
- Hero/Display: text-3xl to text-4xl, font-bold
- Page Headers: text-2xl, font-semibold  
- Section Titles: text-lg, font-semibold
- Body Text: text-base, font-normal
- Small Text/Meta: text-sm, font-normal
- Micro Text: text-xs

**Type Guidelines:**
- Use bold, large headings to create impact
- Maintain generous line height (leading-relaxed) for readability
- Keep paragraphs concise and scannable

## Layout System

**Spacing Philosophy:**
- Use generous spacing between major sections (py-8, py-12, py-16)
- Moderate spacing within components (p-4, p-6, gap-4)
- Tight spacing for inline elements (gap-2, gap-3)

**Container Widths:**
- Full-width backgrounds for visual impact
- Constrained content for readability: max-w-4xl to max-w-6xl
- Centered layouts with mx-auto

**Rounded Corners:**
- Standard elements: rounded-lg (0.5rem)
- Large cards/containers: rounded-xl (0.75rem)  
- Pills/badges: rounded-full
- Buttons: rounded-lg for modern feel

## Component Styling

### Buttons

**Primary (Green):**
- Background: Robinhood green
- Text: White
- Size: Generous padding (px-6 py-3 or larger)
- Font: font-semibold
- Rounded: rounded-lg
- States: Subtle hover darkening

**Secondary:**
- Background: Muted gray
- Text: Dark gray
- Same sizing as primary

**Ghost/Outline:**
- Border with transparent background
- Hover: Subtle fill

### Cards

**Modern Card Style:**
- Background: Slightly elevated from page background
- Border: Very subtle (1px, low opacity)
- Rounded: rounded-xl for larger cards, rounded-lg for smaller
- Shadow: Minimal to none (Robinhood avoids heavy shadows)
- Padding: Generous (p-6 or p-8)

### Forms & Inputs

**Input Fields:**
- Height: h-12 for comfortable touch targets
- Padding: px-4
- Border: 1px solid, subtle color
- Rounded: rounded-lg
- Focus: Green ring to match brand

**Selects/Dropdowns:**
- Match input styling
- Clear chevron indicator
- Generous padding

### Badges & Pills

**Bullish Badge:**
- Background: Green (matching primary)
- Text: White
- Rounded: rounded-full
- Size: px-3 py-1, text-sm font-medium

**Bearish Badge:**
- Background: Red
- Text: White
- Same styling as bullish

**Neutral Badge:**
- Background: Gray
- Text: White
- Same styling

## Analysis Display

**Document-Style Layout:**
- Max-width: max-w-4xl for optimal reading
- Header in a subtle card at top
- Section headings: Bold text, no boxes
- Separators: Thin horizontal lines between sections
- Clean, flowing typography

**Ticker Header:**
- Large, bold ticker symbol (text-2xl font-bold)
- Inline badge showing bias
- Timeframe info below in muted text

**Section Structure:**
- Bold headings without card backgrounds
- Content flows naturally with proper spacing
- Bullet points and paragraphs rendered with Markdown support
- Horizontal separators for visual breaks

## Dark Mode

**Philosophy:**
- True dark mode with near-black backgrounds
- Maintain green as primary color (slightly brightened for dark backgrounds)
- High contrast white text
- Subtle gray borders and backgrounds

**Key Differences:**
- Background: Very dark gray/black
- Cards: Slightly lighter than background
- Text: White/off-white
- Borders: Subtle white/gray

## Mobile Responsiveness

**Breakpoints:**
- Mobile-first approach
- md: 768px (tablet)
- lg: 1024px (desktop)

**Mobile Adjustments:**
- Stack layouts vertically
- Full-width buttons and inputs
- Reduced padding on containers
- Larger touch targets (min 44px)

## Animation & Motion

**Subtle and Modern:**
- Button hover: Slight background darkening
- Smooth transitions (transition-colors duration-200)
- No excessive animations
- Loading states: Simple spinners or skeleton screens

## Accessibility

- Maintain WCAG AA contrast ratios
- Focus states clearly visible (green ring)
- Touch targets minimum 44x44px
- Semantic HTML structure
