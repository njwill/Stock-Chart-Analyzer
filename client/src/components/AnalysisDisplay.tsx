import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, TrendingDown, Minus, AlertTriangle } from "lucide-react";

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

function parseAnalysis(text: string): ParsedAnalysis {
  const sections: ParsedAnalysis = {};
  const lines = text.split('\n');
  let currentSection: string | null = null;
  let currentContent: string[] = [];
  
  const sectionMap: { [key: string]: keyof ParsedAnalysis } = {
    'context': 'context',
    'identify context': 'context',
    'chart context': 'context',
    'trend': 'trend',
    'market structure': 'trend',
    'trend & market structure': 'trend',
    'trend and market structure': 'trend',
    'pattern': 'patterns',
    'chart pattern': 'patterns',
    'indicator': 'indicators',
    'technical indicator': 'indicators',
    'indicator analysis': 'indicators',
    'bias': 'bias',
    'bullish vs bearish': 'bias',
    'bias summary': 'bias',
    'scenario': 'scenarios',
    'key level': 'scenarios',
    'scenarios & key levels': 'scenarios',
    'disclaimer': 'disclaimer',
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check if this is a heading
    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/i) || trimmed.match(/^\*\*(.+)\*\*$/);
    
    if (headingMatch) {
      // Save previous section
      if (currentSection && currentContent.length > 0) {
        const sectionKey = Object.entries(sectionMap).find(([key]) => 
          currentSection!.toLowerCase().includes(key)
        )?.[1];
        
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
    const sectionKey = Object.entries(sectionMap).find(([key]) => 
      currentSection!.toLowerCase().includes(key)
    )?.[1];
    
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

function SectionContent({ content }: { content: string[] }) {
  return (
    <div className="space-y-2">
      {content.map((line, index) => {
        const isBullet = line.startsWith('-') || line.startsWith('•');
        const isNumbered = line.match(/^\d+\.\s/);
        
        if (isBullet) {
          return (
            <div key={index} className="flex gap-2 ml-2">
              <span className="text-muted-foreground mt-1">•</span>
              <p className="flex-1 text-sm leading-relaxed">
                {line.replace(/^[-•]\s*/, '')}
              </p>
            </div>
          );
        }
        
        if (isNumbered) {
          return (
            <div key={index} className="flex gap-2 ml-2">
              <span className="text-muted-foreground font-medium">
                {line.match(/^\d+\./)?.[0]}
              </span>
              <p className="flex-1 text-sm leading-relaxed">
                {line.replace(/^\d+\.\s*/, '')}
              </p>
            </div>
          );
        }
        
        return (
          <p key={index} className="text-sm leading-relaxed">
            {line}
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
    <div className="space-y-8">
      {/* Header Summary */}
      <div className="space-y-4" data-testid="section-analysis-header">
        <div className="flex flex-wrap items-center gap-3">
          {ticker && (
            <h2 className="text-xl font-semibold" data-testid="text-ticker">
              {ticker}
            </h2>
          )}
          {overallBias && (
            <Badge 
              className={`px-3 py-1 text-sm font-medium flex items-center gap-1.5 ${getBiasColor(overallBias)}`}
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
      </div>

      {/* Context Section */}
      {parsed.context && (
        <Card data-testid="card-context-section">
          <CardHeader>
            <CardTitle className="text-base font-semibold" data-testid="title-context">
              {parsed.context.title}
            </CardTitle>
          </CardHeader>
          <CardContent data-testid="content-context">
            <SectionContent content={parsed.context.content} />
          </CardContent>
        </Card>
      )}

      {/* Trend & Market Structure */}
      {parsed.trend && (
        <Card data-testid="card-trend-section">
          <CardHeader>
            <CardTitle className="text-base font-semibold" data-testid="title-trend">
              {parsed.trend.title}
            </CardTitle>
          </CardHeader>
          <CardContent data-testid="content-trend">
            <SectionContent content={parsed.trend.content} />
          </CardContent>
        </Card>
      )}

      {/* Chart Patterns */}
      {parsed.patterns && parsed.patterns.length > 0 && (
        <div data-testid="section-patterns">
          <h3 className="text-lg font-semibold mb-4" data-testid="title-patterns-section">Chart Patterns</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {parsed.patterns.map((pattern, index) => (
              <Card key={index} data-testid={`card-pattern-${index}`}>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold" data-testid={`title-pattern-${index}`}>
                    {pattern.title}
                  </CardTitle>
                </CardHeader>
                <CardContent data-testid={`content-pattern-${index}`}>
                  <SectionContent content={pattern.content} />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Indicators */}
      {parsed.indicators && parsed.indicators.length > 0 && (
        <div data-testid="section-indicators">
          <h3 className="text-lg font-semibold mb-4" data-testid="title-indicators-section">Technical Indicators</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {parsed.indicators.map((indicator, index) => (
              <Card key={index} data-testid={`card-indicator-${index}`}>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2" data-testid={`title-indicator-${index}`}>
                    <BarChart3 className="w-4 h-4" />
                    {indicator.title}
                  </CardTitle>
                </CardHeader>
                <CardContent data-testid={`content-indicator-${index}`}>
                  <SectionContent content={indicator.content} />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Bias Summary */}
      {parsed.bias && (
        <Card data-testid="card-bias-section">
          <CardHeader>
            <CardTitle className="text-base font-semibold" data-testid="title-bias">
              {parsed.bias.title}
            </CardTitle>
          </CardHeader>
          <CardContent data-testid="content-bias">
            <SectionContent content={parsed.bias.content} />
          </CardContent>
        </Card>
      )}

      {/* Scenarios */}
      {parsed.scenarios && parsed.scenarios.length > 0 && (
        <div data-testid="section-scenarios">
          <h3 className="text-lg font-semibold mb-4" data-testid="title-scenarios-section">Potential Scenarios</h3>
          <div className="space-y-4">
            {parsed.scenarios.map((scenario, index) => (
              <Card key={index} data-testid={`card-scenario-${index}`}>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold" data-testid={`title-scenario-${index}`}>
                    {scenario.title}
                  </CardTitle>
                </CardHeader>
                <CardContent data-testid={`content-scenario-${index}`}>
                  <SectionContent content={scenario.content} />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Full Analysis Fallback */}
      {!parsed.context && !parsed.trend && !parsed.patterns && !parsed.indicators && (
        <Card data-testid="card-analysis-fallback">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2" data-testid="title-analysis-fallback">
              <BarChart3 className="w-5 h-5" />
              Technical Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none" data-testid="content-analysis-fallback">
              {analysisText.split('\n').map((line, index) => {
                if (!line.trim()) return null;
                return (
                  <p key={index} className="text-sm leading-relaxed mb-2" data-testid={`text-analysis-line-${index}`}>
                    {line}
                  </p>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Disclaimer */}
      {(parsed.disclaimer || analysisText.toLowerCase().includes('disclaimer')) && (
        <Card className="bg-muted/30">
          <CardContent className="pt-6">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <p className="text-xs text-muted-foreground" data-testid="text-disclaimer">
                {parsed.disclaimer || "This is educational technical analysis based on the provided chart and is not financial advice. Always conduct your own research and consult with financial professionals before making investment decisions."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
