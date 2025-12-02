import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { analyzeStockChart } from "./anthropic";
import { generateStockChart } from "./chartGenerator";

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed'));
      return;
    }
    cb(null, true);
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Chart analysis endpoint
  app.post('/api/analyze-chart', upload.single('chart'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No chart image uploaded' });
      }

      const { timeframe, customTimeframe } = req.body;
      
      if (!timeframe) {
        return res.status(400).json({ error: 'Timeframe is required' });
      }

      // Validate custom timeframe if selected
      if (timeframe === 'custom') {
        if (!customTimeframe || parseInt(customTimeframe) <= 0) {
          return res.status(400).json({ error: 'Valid custom timeframe is required' });
        }
      }

      // Convert image buffer to base64
      const chartImageBase64 = req.file.buffer.toString('base64');
      const chartMimeType = req.file.mimetype;

      // Determine the actual timeframe value
      const actualTimeframe = timeframe === 'custom' ? customTimeframe : timeframe;

      // Analyze the chart with Claude
      const result = await analyzeStockChart({
        chartImageBase64,
        chartMimeType,
        timeframe: actualTimeframe,
      });

      res.json(result);
    } catch (error) {
      console.error('Error analyzing chart:', error);
      res.status(500).json({ 
        error: 'Failed to analyze chart',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // Chart generation endpoint
  app.post('/api/generate-chart', async (req, res) => {
    try {
      const { ticker, timeframe } = req.body;
      
      if (!ticker || typeof ticker !== 'string') {
        return res.status(400).json({ error: 'Ticker symbol is required' });
      }

      if (!timeframe) {
        return res.status(400).json({ error: 'Timeframe is required' });
      }

      const timeframeDays = parseInt(timeframe);
      if (isNaN(timeframeDays) || timeframeDays <= 0) {
        return res.status(400).json({ error: 'Invalid timeframe value' });
      }

      // Sanitize ticker - only allow alphanumeric and common symbols
      const sanitizedTicker = ticker.toUpperCase().replace(/[^A-Z0-9.-]/g, '').slice(0, 10);
      
      if (!sanitizedTicker) {
        return res.status(400).json({ error: 'Invalid ticker symbol' });
      }

      console.log(`[API] Generating chart for ${sanitizedTicker}, timeframe: ${timeframeDays} days`);

      const chartImage = await generateStockChart(sanitizedTicker, timeframeDays);

      res.json({ 
        chartImage,
        ticker: sanitizedTicker,
        timeframe: timeframeDays,
      });
    } catch (error) {
      console.error('Error generating chart:', error);
      res.status(500).json({ 
        error: 'Failed to generate chart',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
