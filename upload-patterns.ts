import { Client } from '@replit/object-storage';
import fs from 'fs';

async function uploadPatternsDiagram() {
  try {
    const client = new Client();
    const imageBuffer = fs.readFileSync('attached_assets/Chart Patterns Diagram_1762709907421.png');
    
    console.log('Uploading', imageBuffer.length, 'bytes to Object Storage...');
    const result = await client.uploadFromBytes('public/chart-patterns-diagram.png', imageBuffer);
    
    if (result.ok) {
      console.log('✓ Successfully uploaded Chart Patterns Diagram');
      console.log('  Path: public/chart-patterns-diagram.png');
      console.log('  Size:', Math.round(imageBuffer.length / 1024), 'KB');
    } else {
      console.error('✗ Upload failed:', result.error);
      process.exit(1);
    }
  } catch (error) {
    console.error('✗ Error:', error);
    process.exit(1);
  }
}

uploadPatternsDiagram();
