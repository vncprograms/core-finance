
interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // Time window in milliseconds
}


export function detectBot(request: Request): boolean {
  const userAgent = request.headers.get('user-agent') || '';
  
  const botPatterns = [
    /bot/i, /crawler/i, /spider/i, /scraper/i,
    /curl/i, /wget/i, /python/i, /java/i,
    /go-http/i, /httpclient/i, /postman/i, /insomnia/i,
  ];
  
  if (botPatterns.some(pattern => pattern.test(userAgent))) {
    return true;
  }


  return false;
}


export function checkSuspiciousPatterns(request: Request, body?: any): boolean {
  const url = request.url;
  
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i,
    /(--|;|\/\*|\*\/|xp_|sp_)/i,
  ];
  
  const xssPatterns = [
    /<script/i, /javascript:/i, /onerror=/i, /onload=/i, /onclick=/i, /<iframe/i,
  ];
  
  if (sqlPatterns.some(p => p.test(url)) || xssPatterns.some(p => p.test(url))) {
    return true;
  }
  
  if (body) {
    const bodyStr = JSON.stringify(body);
    if (sqlPatterns.some(p => p.test(bodyStr)) || xssPatterns.some(p => p.test(bodyStr))) {
      return true;
    }
  }
  
  return false;
}


export function validateRequestSize(request: Request, maxSizeBytes: number = 1024 * 1024): boolean {
  const contentLength = request.headers.get('content-length');
  if (contentLength) {
    const size = parseInt(contentLength, 10);
    return size <= maxSizeBytes;
  }
  return true;
}

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetAt: number;
  };
}

const store: RateLimitStore = {};

setInterval(() => {
  const now = Date.now();
  Object.keys(store).forEach((key) => {
    if (store[key].resetAt < now) {
      delete store[key];
    }
  });
}, 60000); // Clean up every minute


export async function rateLimit(
  identifier: string,
  config: RateLimitConfig
): Promise<{
  allowed: boolean;
  remaining: number;
  resetAt: number;
}> {
  return {
    allowed: true,
    remaining: config.maxRequests,
    resetAt: Date.now() + config.windowMs,
  };
}


export function getRateLimitIdentifier(request: Request): string {
  const authHeader = request.headers.get('Authorization');
  if (authHeader) {
    return `user:${authHeader.substring(0, 20)}`;
  }
  
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 
             request.headers.get('x-real-ip') || 
             'unknown';
  
  return `ip:${ip}`;
}


export const RATE_LIMITS = {
  AI: {
    maxRequests: 10,
    windowMs: 60 * 1000, // 10 requests per minute
  },
  
  PLAID: {
    maxRequests: 5,
    windowMs: 60 * 1000, // 5 requests per minute
  },
  
  GENERAL: {
    maxRequests: 60,
    windowMs: 60 * 1000, // 60 requests per minute
  },
  
  AUTH: {
    maxRequests: 5,
    windowMs: 15 * 60 * 1000, // 5 requests per 15 minutes
  },
  
  STRIPE: {
    maxRequests: 20,
    windowMs: 60 * 1000, // 20 requests per minute
  },
} as const;


export function withRateLimit(
  handler: (req: Request) => Promise<Response>,
  config: RateLimitConfig = RATE_LIMITS.GENERAL
) {
  return async (req: Request): Promise<Response> => {
    const identifier = getRateLimitIdentifier(req);
    const result = await rateLimit(identifier, config);
    
    if (!result.allowed) {
      return new Response(
        JSON.stringify({
          error: 'Rate limit exceeded',
          message: `Too many requests. Please try again in ${Math.ceil((result.resetAt - Date.now()) / 1000)} seconds.`,
          retryAfter: Math.ceil((result.resetAt - Date.now()) / 1000),
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': config.maxRequests.toString(),
            'X-RateLimit-Remaining': result.remaining.toString(),
            'X-RateLimit-Reset': new Date(result.resetAt).toISOString(),
            'Retry-After': Math.ceil((result.resetAt - Date.now()) / 1000).toString(),
          },
        }
      );
    }
    
    const response = await handler(req);
    const headers = new Headers(response.headers);
    headers.set('X-RateLimit-Limit', config.maxRequests.toString());
    headers.set('X-RateLimit-Remaining', result.remaining.toString());
    headers.set('X-RateLimit-Reset', new Date(result.resetAt).toISOString());
    
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}

