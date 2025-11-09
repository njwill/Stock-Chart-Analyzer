import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { analyzeStockChart } from "./anthropic";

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

  const httpServer = createServer(app);

  return httpServer;
}
