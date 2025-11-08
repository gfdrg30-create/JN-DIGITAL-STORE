'use client';
import { useEffect, useState } from 'react';
import { orderTrackingSummaries } from '@/ai/flows/order-tracking-summaries';
import { Loader2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Mock tracking updates for demonstration
const mockTrackingUpdates = `
- June 5, 2024, 10:00 AM: Order placed and awaiting processing.
- June 5, 2024, 4:30 PM: Package has been processed and is ready for shipment.
- June 6, 2024, 9:15 AM: Package picked up by carrier.
- June 7, 2024, 2:00 PM: In transit to destination city.
- June 8, 2024, 8:45 AM: Out for delivery.
`;

export default function TrackingSummary() {
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const generateSummary = async () => {
    setLoading(true);
    setSummary('');
    try {
      const result = await orderTrackingSummaries({
        trackingUpdates: mockTrackingUpdates,
      });
      setSummary(result.summary);
    } catch (error) {
      console.error('Failed to generate tracking summary:', error);
      setSummary('Could not generate a summary at this time. Please see detailed history below.');
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    generateSummary();
  }, [])

  return (
    <div className="space-y-4">
        {loading && (
            <div className="flex items-center space-x-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating AI summary...</span>
            </div>
        )}

        {summary && (
            <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-primary" />
                    AI Summary
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{summary}</p>
            </div>
        )}
        
        <div className="mt-4">
            <h4 className="font-semibold mb-2">Detailed History</h4>
            <div className="text-sm text-muted-foreground p-3 bg-muted rounded-md whitespace-pre-wrap">{mockTrackingUpdates}</div>
        </div>

        <Button variant="ghost" size="sm" onClick={generateSummary} disabled={loading}>
            <Zap className="mr-2 h-4 w-4" />
            Regenerate Summary
        </Button>
    </div>
  );
}
