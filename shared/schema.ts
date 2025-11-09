import { z } from "zod";

// Chart Analysis Request Schema
export const chartAnalysisRequestSchema = z.object({
  timeframe: z.enum(["7", "14", "30", "45", "90", "custom"]),
  customTimeframe: z.number().optional(),
});

export type ChartAnalysisRequest = z.infer<typeof chartAnalysisRequestSchema>;

// Chart Analysis Response Schema
export const chartAnalysisResponseSchema = z.object({
  analysis: z.string(),
  ticker: z.string().optional(),
  timeframe: z.string(),
  overallBias: z.enum(["bullish", "bearish", "neutral"]).optional(),
  dateRange: z.string().optional(),
});

export type ChartAnalysisResponse = z.infer<typeof chartAnalysisResponseSchema>;

// Timeframe options for the UI
export const TIMEFRAME_OPTIONS = [
  { value: "7", label: "7 Days" },
  { value: "14", label: "14 Days" },
  { value: "30", label: "30 Days" },
  { value: "45", label: "45 Days" },
  { value: "90", label: "90 Days" },
  { value: "custom", label: "Custom" },
] as const;
