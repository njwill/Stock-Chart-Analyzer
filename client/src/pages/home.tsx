import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, BarChart3, AlertTriangle, TrendingUp, X, ZoomIn } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { AnalysisDisplay } from "@/components/AnalysisDisplay";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { TIMEFRAME_OPTIONS } from "@shared/schema";
import type { ChartAnalysisResponse } from "@shared/schema";

export default function Home() {
  const [chartMode, setChartMode] = useState<'upload' | 'generate'>('generate');
  const [tickerSymbol, setTickerSymbol] = useState<string>('');
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<string>("7");
  const [customTimeframe, setCustomTimeframe] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState<string>('');
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState<number>(120); // 2 minutes default
  const [analysisStartTime, setAnalysisStartTime] = useState<number | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ChartAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadedImage(file);
      setError(null);
      
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      toast({
        title: "Chart uploaded",
        description: `${file.name} is ready for analysis`,
      });
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp']
    },
    maxFiles: 1,
    multiple: false,
  });

  // Handle paste events for clipboard images
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      // Only handle paste if we're not analyzing and no result is shown
      if (isAnalyzing || analysisResult) return;

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        
        if (item.type.indexOf('image') !== -1) {
          const blob = item.getAsFile();
          if (blob) {
            // Convert blob to File object
            const file = new File([blob], `pasted-image-${Date.now()}.png`, {
              type: blob.type,
            });

            setUploadedImage(file);
            setError(null);
            
            const reader = new FileReader();
            reader.onload = () => {
              setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);

            toast({
              title: "Chart pasted",
              description: "Image from clipboard is ready for analysis",
            });

            e.preventDefault();
            break;
          }
        }
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => {
      document.removeEventListener('paste', handlePaste);
    };
  }, [isAnalyzing, analysisResult, toast]);

  // Countdown timer effect for analysis
  useEffect(() => {
    if (!isAnalyzing) {
      setEstimatedTimeRemaining(120); // Reset to 2 minutes
      setAnalysisStartTime(null);
      return;
    }

    // Set start time when analysis begins
    if (!analysisStartTime) {
      setAnalysisStartTime(Date.now());
    }

    const interval = setInterval(() => {
      setEstimatedTimeRemaining(prev => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isAnalyzing, analysisStartTime]);

  // Format time remaining as mm:ss
  const formatTimeRemaining = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Generate chart from ticker symbol
  const handleGenerateChart = async () => {
    if (!tickerSymbol.trim()) {
      toast({
        title: "No ticker symbol",
        description: "Please enter a stock ticker symbol",
        variant: "destructive",
      });
      return;
    }

    if (timeframe === "custom" && (!customTimeframe || parseInt(customTimeframe) <= 0)) {
      toast({
        title: "Invalid timeframe",
        description: "Please enter a valid custom timeframe",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setError(null);
    setAnalysisProgress(0);

    try {
      setAnalysisStatus('Fetching stock data...');
      setAnalysisProgress(15);

      const actualTimeframe = timeframe === "custom" ? customTimeframe : timeframe;
      
      const response = await fetch('/api/generate-chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticker: tickerSymbol.toUpperCase().trim(),
          timeframe: actualTimeframe,
        }),
      });

      setAnalysisStatus('Generating chart with indicators...');
      setAnalysisProgress(40);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to generate chart');
      }

      // Set the generated chart as the image preview
      setImagePreview(`data:image/png;base64,${data.chartImage}`);
      
      // Create a File object from the base64 image for the analyze function
      const byteCharacters = atob(data.chartImage);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });
      const file = new File([blob], `${tickerSymbol.toUpperCase()}-chart.png`, { type: 'image/png' });
      setUploadedImage(file);

      setAnalysisProgress(100);
      setIsGenerating(false);
      
      toast({
        title: "Chart generated",
        description: `${tickerSymbol.toUpperCase()} chart is ready for analysis`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate chart. Please try again.';
      setError(errorMessage);
      toast({
        title: "Chart generation failed",
        description: errorMessage,
        variant: "destructive",
      });
      console.error('Chart generation error:', err);
      setIsGenerating(false);
      setAnalysisProgress(0);
      setAnalysisStatus('');
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedImage) {
      toast({
        title: "No chart available",
        description: chartMode === 'upload' 
          ? "Please upload a chart image first" 
          : "Please generate a chart first",
        variant: "destructive",
      });
      return;
    }

    if (timeframe === "custom" && (!customTimeframe || parseInt(customTimeframe) <= 0)) {
      toast({
        title: "Invalid timeframe",
        description: "Please enter a valid custom timeframe",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    setAnalysisProgress(0);

    try {
      // Progress: Preparing upload
      setAnalysisStatus('Preparing chart for analysis...');
      setAnalysisProgress(10);
      
      const formData = new FormData();
      formData.append('chart', uploadedImage);
      formData.append('timeframe', timeframe);
      if (timeframe === "custom") {
        formData.append('customTimeframe', customTimeframe);
      }
      // Include ticker if we generated the chart
      if (chartMode === 'generate' && tickerSymbol) {
        formData.append('ticker', tickerSymbol.toUpperCase().trim());
      }

      // Progress: Uploading
      setAnalysisStatus('Sending chart to AI...');
      setAnalysisProgress(25);

      const response = await fetch('/api/analyze-chart', {
        method: 'POST',
        body: formData,
      });

      // Progress: Processing with Claude
      setAnalysisStatus('Analyzing chart with Claude Sonnet 4.5...');
      setAnalysisProgress(50);

      const data = await response.json();

      if (!response.ok) {
        // Show the actual error message from the API
        const errorMsg = data.message || data.error || 'Analysis failed';
        throw new Error(errorMsg);
      }

      // Progress: Parsing results
      setAnalysisStatus('Processing analysis results...');
      setAnalysisProgress(90);
      
      setAnalysisProgress(100);
      setAnalysisStatus('Complete');
      setAnalysisResult(data);
      
      toast({
        title: "Analysis complete",
        description: "Your chart has been analyzed successfully",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze chart. Please try again.';
      setError(errorMessage);
      toast({
        title: "Analysis failed",
        description: errorMessage,
        variant: "destructive",
      });
      console.error('Analysis error:', err);
    } finally {
      setTimeout(() => {
        setIsAnalyzing(false);
        setAnalysisProgress(0);
        setAnalysisStatus('');
      }, 500);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-semibold" data-testid="text-app-title">Stock Chart Analyzer</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost"
              asChild
              data-testid="link-instructions"
            >
              <a href="https://www.youtube.com/watch?v=zkZjF_9DNvM" target="_blank" rel="noopener noreferrer">
                Instructions
              </a>
            </Button>
            <Button 
              variant="ghost"
              asChild
              data-testid="link-main-site"
            >
              <a href="https://www.options4l.com" target="_blank" rel="noopener noreferrer">
                Main Site
              </a>
            </Button>
            {analysisResult && (
              <Button 
                variant="outline" 
                onClick={() => {
                  setAnalysisResult(null);
                  setUploadedImage(null);
                  setImagePreview(null);
                }}
                data-testid="button-new-analysis"
              >
                New Analysis
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8">
        {!analysisResult ? (
          <div className="space-y-6">
            {/* Chart Source Selection */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <CardTitle className="text-lg font-semibold">Chart Source</CardTitle>
                  <Tabs value={chartMode} onValueChange={(v) => {
                    setChartMode(v as 'upload' | 'generate');
                    // Clear previous chart when switching modes
                    setUploadedImage(null);
                    setImagePreview(null);
                    setError(null);
                  }}>
                    <TabsList className="grid w-full grid-cols-2 sm:w-auto">
                      <TabsTrigger value="generate" className="gap-2" data-testid="tab-generate">
                        <TrendingUp className="w-4 h-4" />
                        Generate Chart
                      </TabsTrigger>
                      <TabsTrigger value="upload" className="gap-2" data-testid="tab-upload">
                        <Upload className="w-4 h-4" />
                        Upload Chart
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </CardHeader>
              <CardContent>
                {chartMode === 'upload' ? (
                  /* Upload Zone */
                  <div
                    {...getRootProps()}
                    className={`
                      min-h-64 border-2 border-dashed rounded-lg
                      flex flex-col items-center justify-center gap-4 p-8
                      cursor-pointer transition-colors
                      ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
                    `}
                    data-testid="dropzone-upload"
                  >
                    <input {...getInputProps()} />
                    {imagePreview ? (
                      <div className="w-full max-w-2xl">
                        <img 
                          src={imagePreview} 
                          alt="Chart preview" 
                          className="w-full h-auto max-h-64 object-contain rounded-lg"
                          data-testid="img-chart-preview"
                        />
                        <p className="text-sm text-muted-foreground text-center mt-4">
                          {uploadedImage?.name}
                        </p>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-16 h-16 text-muted-foreground" />
                        <div className="text-center">
                          <p className="text-base font-medium">
                            {isDragActive ? 'Drop chart here' : 'Drop chart image here or click to browse'}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            Supported formats: PNG, JPG, JPEG, WEBP
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            You can also paste an image from your clipboard (Ctrl+V / Cmd+V)
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  /* Generate Chart Section */
                  <div className="space-y-6">
                    <div className="space-y-4">
                      {/* Timeframe Selection - First */}
                      <div>
                        <Label htmlFor="generate-timeframe" className="text-sm font-medium mb-2 block">
                          Select Projection Period
                        </Label>
                        <Select value={timeframe} onValueChange={setTimeframe}>
                          <SelectTrigger 
                            id="generate-timeframe" 
                            className="w-full max-w-xs"
                            data-testid="select-generate-timeframe"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TIMEFRAME_OPTIONS.map((option) => (
                              <SelectItem 
                                key={option.value} 
                                value={option.value}
                                data-testid={`option-generate-timeframe-${option.value}`}
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {timeframe === "custom" && (
                        <div>
                          <Label htmlFor="generate-custom-days" className="text-sm font-medium mb-2 block">
                            Custom Days
                          </Label>
                          <Input
                            id="generate-custom-days"
                            type="number"
                            min="1"
                            placeholder="Enter number of days"
                            value={customTimeframe}
                            onChange={(e) => setCustomTimeframe(e.target.value)}
                            className="w-full max-w-xs"
                            data-testid="input-generate-custom-timeframe"
                          />
                        </div>
                      )}

                      {/* Ticker Symbol - Second */}
                      <div>
                        <Label htmlFor="ticker" className="text-sm font-medium mb-2 block">
                          Stock Ticker Symbol
                        </Label>
                        <div className="flex gap-3 max-w-md">
                          <Input
                            id="ticker"
                            type="text"
                            placeholder="e.g., AAPL, TSLA, SPY"
                            value={tickerSymbol}
                            onChange={(e) => setTickerSymbol(e.target.value.toUpperCase())}
                            className="flex-1 uppercase"
                            maxLength={10}
                            data-testid="input-ticker"
                          />
                          <Button
                            onClick={handleGenerateChart}
                            disabled={!tickerSymbol.trim() || isGenerating}
                            data-testid="button-generate-chart"
                          >
                            {isGenerating ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                Generating...
                              </>
                            ) : (
                              'Generate'
                            )}
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Enter a US stock ticker to generate a technical analysis chart
                        </p>
                      </div>
                      
                      {/* Generated Chart Preview */}
                      {imagePreview && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <div 
                            className="relative group cursor-pointer"
                            onClick={() => setIsZoomOpen(true)}
                            data-testid="button-zoom-generated"
                          >
                            <img 
                              src={imagePreview} 
                              alt="Generated chart" 
                              className="w-full h-auto max-h-80 object-contain rounded-lg"
                              data-testid="img-generated-chart"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center">
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 text-white px-3 py-2 rounded-lg flex items-center gap-2">
                                <ZoomIn className="w-4 h-4" />
                                <span className="text-sm font-medium">Click to zoom</span>
                              </div>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground text-center mt-3">
                            {tickerSymbol} chart with technical indicators
                          </p>
                          
                          {/* Analyze Button for Generate mode */}
                          <Button
                            onClick={handleAnalyze}
                            disabled={!uploadedImage || isAnalyzing}
                            className="w-full h-12 text-base font-semibold mt-4"
                            data-testid="button-analyze-generated"
                          >
                            {isAnalyzing ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                Analyzing...
                              </>
                            ) : (
                              'Analyze Chart'
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Timeframe Selector - Only shown for Upload mode */}
            {chartMode === 'upload' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Analysis Timeframe</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="timeframe" className="text-sm font-medium mb-2 block">
                      Select Projection Period
                    </Label>
                    <Select value={timeframe} onValueChange={setTimeframe}>
                      <SelectTrigger 
                        id="timeframe" 
                        className="w-full max-w-xs"
                        data-testid="select-timeframe"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIMEFRAME_OPTIONS.map((option) => (
                          <SelectItem 
                            key={option.value} 
                            value={option.value}
                            data-testid={`option-timeframe-${option.value}`}
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {timeframe === "custom" && (
                    <div>
                      <Label htmlFor="custom-days" className="text-sm font-medium mb-2 block">
                        Custom Days
                      </Label>
                      <Input
                        id="custom-days"
                        type="number"
                        min="1"
                        placeholder="Enter number of days"
                        value={customTimeframe}
                        onChange={(e) => setCustomTimeframe(e.target.value)}
                        className="w-full max-w-xs"
                        data-testid="input-custom-timeframe"
                      />
                    </div>
                  )}

                  <Button
                    onClick={handleAnalyze}
                    disabled={!uploadedImage || isAnalyzing}
                    className="w-full max-w-xs h-12 text-base font-semibold mt-6"
                    data-testid="button-analyze"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze Chart'
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}

            {error && (
              <Card className="border-destructive">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 text-destructive">
                    <AlertTriangle className="w-5 h-5" />
                    <p className="font-medium" data-testid="text-error">{error}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Chart Preview */}
            {imagePreview && (
              <Card>
                <CardContent className="pt-6">
                  <div 
                    className="relative group cursor-pointer"
                    onClick={() => setIsZoomOpen(true)}
                    data-testid="button-zoom-analyzed"
                  >
                    <img 
                      src={imagePreview} 
                      alt="Analyzed chart" 
                      className="w-full h-auto max-h-48 md:max-h-64 object-contain rounded-lg"
                      data-testid="img-analyzed-chart"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 text-white px-3 py-2 rounded-lg flex items-center gap-2">
                        <ZoomIn className="w-4 h-4" />
                        <span className="text-sm font-medium">Click to zoom</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Structured Analysis Display */}
            <AnalysisDisplay
              analysisText={analysisResult.analysis}
              overallBias={analysisResult.overallBias}
              ticker={analysisResult.ticker}
              timeframe={analysisResult.timeframe}
              dateRange={analysisResult.dateRange}
            />
          </div>
        )}

        {/* Loading State with Progress */}
        {isAnalyzing && (
          <Card className="mt-8">
            <CardContent className="py-12">
              <div className="flex flex-col items-center justify-center gap-6 max-w-md mx-auto">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" data-testid="spinner-loading"></div>
                <div className="w-full space-y-4">
                  <p className="text-lg font-medium text-center" data-testid="text-analysis-status">{analysisStatus}</p>
                  <Progress value={analysisProgress} className="h-2" />
                  
                  {/* Estimated Time Remaining */}
                  <div className="text-center">
                    <p className="text-2xl font-mono font-bold text-primary" data-testid="text-time-remaining">
                      {formatTimeRemaining(estimatedTimeRemaining)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Estimated time remaining
                    </p>
                  </div>
                  
                  <p className="text-sm text-muted-foreground text-center">
                    {analysisProgress < 30 
                      ? 'Preparing chart for analysis...'
                      : analysisProgress < 60
                      ? 'Claude is examining technical indicators...'
                      : analysisProgress < 85
                      ? 'Identifying patterns and trends...'
                      : 'Generating trading scenarios...'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Footer Disclaimer */}
      <footer className="border-t bg-card mt-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6">
          <p className="text-xs text-muted-foreground text-center leading-relaxed" data-testid="text-disclaimer">
            Options involve a high degree of risk and are not suitable for all investors. Options4L.com is not an investment advisor. 
            The calculations, information, and opinions on this site are for educational purposes only and are not investment advice. 
            Calculations are estimates and do not account for all market conditions and events.
          </p>
        </div>
      </footer>

      {/* Fullscreen Chart Zoom Modal */}
      <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] w-auto h-auto p-0 bg-black/95 border-none">
          <VisuallyHidden>
            <DialogTitle>Chart Zoom View</DialogTitle>
          </VisuallyHidden>
          <button
            onClick={() => setIsZoomOpen(false)}
            className="absolute top-4 right-4 z-50 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            data-testid="button-close-zoom"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          {imagePreview && (
            <div className="flex items-center justify-center p-4">
              <img
                src={imagePreview}
                alt="Chart full view"
                className="max-w-full max-h-[90vh] object-contain"
                data-testid="img-zoomed-chart"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
