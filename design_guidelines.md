# Stock Chart Analysis App - Design Guidelines

## Design Approach

**Selected Approach:** Robinhood Dark Theme (2024-2025 Visual Identity)

**Justification:** Inspired by Robinhood's dark-first aesthetic with classic vibrant green as the signature accent. This represents the modern standard for financial applications - focused, minimal, and built for clarity without visual clutter. The bold green creates strong visual hierarchy and immediate association with financial growth.

**Key Principles:**
- **Dark-first design** - Pure black (#000000) backgrounds for sophistication and focus
- **"Less is More"** - Maximum 3-4 colors per screen, avoiding visual noise
- **Bold green accent** - Classic green (#00C805) for strategic CTAs and primary actions
- **Modern minimalism** - Smooth rounded corners, subtle shadows, clean interfaces
- **High contrast** - White text on black backgrounds for maximum clarity

## Color Philosophy

**Primary Accent:** Classic Green (#00C805)
- Vibrant, confident green for primary buttons, focus states, and key interactive elements
- High visibility and strong association with financial growth and success
- Works beautifully against both light and dark backgrounds
- Creates clear visual hierarchy and calls-to-action

**Data Visualization:**
- **Positive/Gains:** Green (#5AC53A) for bullish indicators and upward trends
- **Negative/Losses:** Red-Orange (#EB5D2A) - intentionally not pure red to reduce alarm
- **Gold:** (#F6C86A) for premium features

**Core Palette:**
- **Black:** (#000000) - Primary background for dark theme
- **White:** (#FFFFFF) - Primary text and UI elements
- **Dark Gray:** (#1F2123) - Secondary backgrounds, cards, elevated surfaces
- **Mid Grays:** For subtle borders, dividers, and muted UI elements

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

**Primary (Classic Green):**
- Background: Classic Green (#00C805)
- Text: White (for contrast against vibrant green)
- Size: Generous padding (px-6 py-3 or larger)
- Font: font-semibold
- Rounded: rounded-lg
- States: Subtle hover darkening
- Use for main calls-to-action

**Secondary:**
- Background: Dark gray (#1F2123)
- Text: White
- Same sizing as primary
- More frequent use than primary

**Ghost/Outline:**
- Border with transparent background (white/gray border)
- Hover: Subtle fill with dark gray
- Text: White

### Cards

**Dark Theme Card Style:**
- Background: Dark gray (#1F2123) - elevated from black background
- Border: Very subtle (rgba(255, 255, 255, 0.1))
- Rounded: rounded-xl for larger cards, rounded-lg for smaller
- Shadow: Minimal (Robinhood favors clean separation over heavy shadows)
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
- Background: Green (#5AC53A)
- Text: White or Black (depending on contrast)
- Rounded: rounded-full
- Size: px-3 py-1, text-sm font-medium

**Bearish Badge:**
- Background: Red-Orange (#EB5D2A)
- Text: White
- Same styling as bullish

**Neutral Badge:**
- Background: Dark gray
- Text: White
- Same styling

## Analysis Display

**Document-Style Layout:**
- Max-width: max-w-4xl for optimal reading
- Background: Black with dark gray card sections
- Section headings: Bold white text, no boxes
- Separators: Subtle white/gray horizontal lines between sections
- Clean, flowing typography optimized for dark backgrounds

**Ticker Header:**
- Large, bold ticker symbol in white (text-2xl font-bold)
- Inline badge showing bias with appropriate color
- Timeframe info below in muted gray text
- Dark gray card background for elevation

**Section Structure:**
- Bold white headings without card backgrounds
- White text with good contrast
- Bullet points and paragraphs rendered with Markdown support
- Subtle horizontal separators for visual breaks

## Dark Theme (Primary)

**Philosophy:**
- Pure black (#000000) background as foundation
- Dark gray (#1F2123) for elevated surfaces and cards
- Robin Neon (#D5FD51) used strategically for accents
- Maximum contrast with white text
- Sophisticated, focused, mature aesthetic

**Implementation:**
- Background: Pure black (#000000)
- Cards/Elevated: Dark gray (#1F2123)
- Text Primary: White (#FFFFFF)
- Text Secondary: rgba(255, 255, 255, 0.6)
- Borders: rgba(255, 255, 255, 0.1)
- Accent: Robin Neon (#D5FD51)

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
