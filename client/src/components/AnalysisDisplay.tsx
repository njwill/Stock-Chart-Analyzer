import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface AnalysisSection {
  title: string;
  content: string[];
}

interface ParsedAnalysis {
  context?: AnalysisSection;
  trend?: AnalysisSection;
  patterns?: AnalysisSection[];
  indicators?: AnalysisSection[];
  bias?: AnalysisSection;
  scenarios?: AnalysisSection[];
  disclaimer?: string;
}

// Match section title to category with priority ordering
// "scenario" must be checked FIRST to prevent "trend change" from matching "trend"
function matchSectionKey(title: string): keyof ParsedAnalysis | null {
  const lowerTitle = title.toLowerCase();
  
  // Priority 1: Check for "scenario" first - most specific, prevents false matches
  if (lowerTitle.includes('scenario')) {
    return 'scenarios';
  }
  
  // Priority 2: Check other specific patterns in order of specificity
  const priorityMatches: Array<{ patterns: string[], key: keyof ParsedAnalysis }> = [
    // Scenarios (backup patterns)
    { patterns: ['key level', 'scenarios & key levels'], key: 'scenarios' },
    // Indicators
    { patterns: ['technical indicator', 'indicator analysis', 'indicator'], key: 'indicators' },
    // Patterns
    { patterns: ['chart pattern', 'pattern'], key: 'patterns' },
    // Context
    { patterns: ['identify context', 'chart context', 'context'], key: 'context' },
    // Bias
    { patterns: ['bullish vs bearish', 'bias summary', 'bias'], key: 'bias' },
    // Trend/Divergence - checked LAST since it can match too broadly
    { patterns: ['trend & market structure', 'trend and market structure', 'market structure', 'divergences', 'divergence', 'trend'], key: 'trend' },
    // Disclaimer
    { patterns: ['disclaimer'], key: 'disclaimer' },
  ];
  
  for (const { patterns, key } of priorityMatches) {
    for (const pattern of patterns) {
      if (lowerTitle.includes(pattern)) {
        return key;
      }
    }
  }
  
  return null;
}

function parseAnalysis(text: string): ParsedAnalysis {
  const sections: ParsedAnalysis = {};
  const lines = text.split('\n');
  let currentSection: string | null = null;
  let currentContent: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check if this is a heading (Markdown, bold, or numbered like "1. TITLE")
    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/i) || 
                        trimmed.match(/^\*\*(.+)\*\*$/) || 
                        trimmed.match(/^\d+\.\s+(.+)$/);
    
    if (headingMatch) {
      // Save previous section
      if (currentSection && currentContent.length > 0) {
        const sectionKey = matchSectionKey(currentSection);
        
        console.log('[DEBUG Parser] Section:', currentSection, '-> Mapped to:', sectionKey);
        
        if (sectionKey) {
          if (sectionKey === 'patterns' || sectionKey === 'indicators' || sectionKey === 'scenarios') {
            if (!sections[sectionKey]) sections[sectionKey] = [];
            (sections[sectionKey] as AnalysisSection[]).push({
              title: currentSection,
              content: currentContent
            });
          } else if (sectionKey === 'disclaimer') {
            sections.disclaimer = currentContent.join(' ');
          } else {
            sections[sectionKey] = {
              title: currentSection,
              content: currentContent
            };
          }
        }
      }

      currentSection = headingMatch[1];
      currentContent = [];
    } else {
      currentContent.push(trimmed);
    }
  }

  // Save final section
  if (currentSection && currentContent.length > 0) {
    const sectionKey = matchSectionKey(currentSection);
    
    if (sectionKey) {
      if (sectionKey === 'patterns' || sectionKey === 'indicators' || sectionKey === 'scenarios') {
        if (!sections[sectionKey]) sections[sectionKey] = [];
        (sections[sectionKey] as AnalysisSection[]).push({
          title: currentSection,
          content: currentContent
        });
      } else if (sectionKey === 'disclaimer') {
        sections.disclaimer = currentContent.join(' ');
      } else {
        sections[sectionKey] = {
          title: currentSection,
          content: currentContent
        };
      }
    }
  }

  return sections;
}

// Parse inline Markdown formatting (bold, italic) and return JSX elements
function parseMarkdown(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let currentIndex = 0;
  
  // Regex to match **bold** or *italic* or __bold__ or _italic_
  const markdownRegex = /(\*\*|__)(.*?)\1|\*([^*]+)\*|_([^_]+)_/g;
  let match;
  
  while ((match = markdownRegex.exec(text)) !== null) {
    // Add text before the match
    if (match.index > currentIndex) {
      parts.push(text.substring(currentIndex, match.index));
    }
    
    // Add the formatted text
    if (match[1] === '**' || match[1] === '__') {
      // Bold text
      parts.push(<strong key={match.index}>{match[2]}</strong>);
    } else if (match[3]) {
      // Italic with single asterisk
      parts.push(<em key={match.index}>{match[3]}</em>);
    } else if (match[4]) {
      // Italic with single underscore
      parts.push(<em key={match.index}>{match[4]}</em>);
    }
    
    currentIndex = match.index + match[0].length;
  }
  
  // Add remaining text
  if (currentIndex < text.length) {
    parts.push(text.substring(currentIndex));
  }
  
  return parts.length > 0 ? parts : [text];
}

// Strip Markdown formatting from text (for headings where we want plain text)
function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')  // Remove **bold**
    .replace(/__(.*?)__/g, '$1')      // Remove __bold__
    .replace(/\*(.*?)\*/g, '$1')      // Remove *italic*
    .replace(/_(.*?)_/g, '$1');       // Remove _italic_
}

// Check if text is a placeholder/empty value that should be hidden
function isPlaceholderText(text: string): boolean {
  const trimmed = text.trim();
  const placeholders = ['--', '—', '---', 'N/A', 'n/a', 'NA', 'None', 'none', 'TBD', ''];
  return placeholders.includes(trimmed);
}

function SectionContent({ content }: { content: string[] }) {
  return (
    <div className="space-y-3">
      {content.map((line, index) => {
        const isBullet = line.startsWith('-') || line.startsWith('•');
        const isNumbered = line.match(/^\d+\.\s/);
        
        if (isBullet) {
          const text = line.replace(/^[-•]\s*/, '');
          // Skip empty/placeholder bullets
          if (isPlaceholderText(text)) {
            return null;
          }
          return (
            <div key={index} className="flex gap-3">
              <span className="text-muted-foreground mt-1.5">•</span>
              <p className="flex-1 leading-relaxed">
                {parseMarkdown(text)}
              </p>
            </div>
          );
        }
        
        if (isNumbered) {
          const text = line.replace(/^\d+\.\s*/, '');
          // Skip empty/placeholder numbered items
          if (isPlaceholderText(text)) {
            return null;
          }
          return (
            <div key={index} className="flex gap-3">
              <span className="text-muted-foreground font-medium">
                {line.match(/^\d+\./)?.[0]}
              </span>
              <p className="flex-1 leading-relaxed">
                {parseMarkdown(text)}
              </p>
            </div>
          );
        }
        
        // Skip standalone placeholder lines
        if (isPlaceholderText(line)) {
          return null;
        }
        
        return (
          <p key={index} className="leading-relaxed">
            {parseMarkdown(line)}
          </p>
        );
      })}
    </div>
  );
}

interface AnalysisDisplayProps {
  analysisText: string;
  overallBias?: 'bullish' | 'bearish' | 'neutral';
  ticker?: string;
  timeframe: string;
  dateRange?: string;
}

export function AnalysisDisplay({ 
  analysisText, 
  overallBias, 
  ticker, 
  timeframe, 
  dateRange 
}: AnalysisDisplayProps) {
  const parsed = parseAnalysis(analysisText);

  const getBiasColor = (bias?: string) => {
    switch (bias) {
      case 'bullish':
        return 'bg-green-600 text-white';
      case 'bearish':
        return 'bg-red-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getBiasIcon = (bias?: string) => {
    switch (bias) {
      case 'bullish':
        return <TrendingUp className="w-4 h-4" />;
      case 'bearish':
        return <TrendingDown className="w-4 h-4" />;
      default:
        return <Minus className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Summary Card */}
      <Card data-testid="section-analysis-header">
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            {ticker && (
              <h2 className="text-2xl font-semibold" data-testid="text-ticker">
                {ticker}
              </h2>
            )}
            {overallBias && (
              <Badge 
                className={`px-3 py-1 text-sm font-medium flex items-center gap-1.5 no-default-hover-elevate no-default-active-elevate ${getBiasColor(overallBias)}`}
                data-testid={`badge-bias-${overallBias}`}
              >
                {getBiasIcon(overallBias)}
                {overallBias.charAt(0).toUpperCase() + overallBias.slice(1)}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span data-testid="text-timeframe">Timeframe: {timeframe}</span>
            {dateRange && (
              <span data-testid="text-date-range">{dateRange}</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Context Section */}
      {parsed.context && (
        <div data-testid="card-context-section">
          <h3 className="text-lg font-semibold mb-4" data-testid="title-context">
            {stripMarkdown(parsed.context.title)}
          </h3>
          <div data-testid="content-context">
            <SectionContent content={parsed.context.content} />
          </div>
          <Separator className="mt-8" />
        </div>
      )}

      {/* Indicators - Moved to first position to match expected order */}
      {parsed.indicators && parsed.indicators.length > 0 && (
        <div data-testid="section-indicators">
          <h3 className="text-lg font-semibold mb-6" data-testid="title-indicators-section">Technical Indicators</h3>
          <div className="space-y-6">
            {parsed.indicators.map((indicator, index) => (
              <div key={index} data-testid={`card-indicator-${index}`}>
                <h4 className="font-semibold mb-3" data-testid={`title-indicator-${index}`}>
                  {stripMarkdown(indicator.title)}
                </h4>
                <div data-testid={`content-indicator-${index}`}>
                  <SectionContent content={indicator.content} />
                </div>
              </div>
            ))}
          </div>
          <Separator className="mt-8" />
        </div>
      )}

      {/* Trend & Market Structure / Divergences */}
      {parsed.trend && (
        <div data-testid="card-trend-section">
          <h3 className="text-lg font-semibold mb-4" data-testid="title-trend">
            {stripMarkdown(parsed.trend.title)}
          </h3>
          <div data-testid="content-trend">
            <SectionContent content={parsed.trend.content} />
          </div>
          <Separator className="mt-8" />
        </div>
      )}

      {/* Chart Patterns */}
      {parsed.patterns && parsed.patterns.length > 0 && (
        <div data-testid="section-patterns">
          <h3 className="text-lg font-semibold mb-6" data-testid="title-patterns-section">Chart Patterns</h3>
          <div className="space-y-6">
            {parsed.patterns.map((pattern, index) => (
              <div key={index} data-testid={`card-pattern-${index}`}>
                <h4 className="font-semibold mb-3" data-testid={`title-pattern-${index}`}>
                  {stripMarkdown(pattern.title)}
                </h4>
                <div data-testid={`content-pattern-${index}`}>
                  <SectionContent content={pattern.content} />
                </div>
              </div>
            ))}
          </div>
          <Separator className="mt-8" />
        </div>
      )}

      {/* Bias Summary */}
      {parsed.bias && (
        <div data-testid="card-bias-section">
          <h3 className="text-lg font-semibold mb-4" data-testid="title-bias">
            {stripMarkdown(parsed.bias.title)}
          </h3>
          <div data-testid="content-bias">
            <SectionContent content={parsed.bias.content} />
          </div>
          <Separator className="mt-8" />
        </div>
      )}

      {/* Scenarios */}
      {parsed.scenarios && parsed.scenarios.length > 0 && (
        <div data-testid="section-scenarios">
          <h3 className="text-lg font-semibold mb-6" data-testid="title-scenarios-section">Potential Scenarios</h3>
          <div className="space-y-6">
            {parsed.scenarios.map((scenario, index) => (
              <div key={index} data-testid={`card-scenario-${index}`}>
                <h4 className="font-semibold mb-3" data-testid={`title-scenario-${index}`}>
                  {stripMarkdown(scenario.title)}
                </h4>
                <div data-testid={`content-scenario-${index}`}>
                  <SectionContent content={scenario.content} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Analysis Fallback */}
      {!parsed.context && !parsed.trend && !parsed.patterns && !parsed.indicators && (
        <div data-testid="card-analysis-fallback">
          <h3 className="text-lg font-semibold mb-4" data-testid="title-analysis-fallback">
            Technical Analysis
          </h3>
          <div className="space-y-3" data-testid="content-analysis-fallback">
            {analysisText.split('\n').map((line, index) => {
              if (!line.trim()) return null;
              return (
                <p key={index} className="leading-relaxed" data-testid={`text-analysis-line-${index}`}>
                  {parseMarkdown(line)}
                </p>
              );
            })}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      {(parsed.disclaimer || analysisText.toLowerCase().includes('disclaimer')) && (
        <div className="bg-muted/30 rounded-lg p-4 mt-12">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-disclaimer">
              {parsed.disclaimer || "This is educational technical analysis based on the provided chart and is not financial advice. Always conduct your own research and consult with financial professionals before making investment decisions."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
