import { Response } from 'express';

export interface SSEConnection {
  sendEvent(event: string, data: object): void;
  end(): void;
}

export function setupSSE(res: Response): SSEConnection {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  // Send initial comment to establish connection
  res.write(':ok\n\n');

  return {
    sendEvent(event: string, data: object): void {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    },
    end(): void {
      res.end();
    },
  };
}
