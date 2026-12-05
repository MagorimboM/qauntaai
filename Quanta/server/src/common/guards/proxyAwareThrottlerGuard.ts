import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class ProxyAwareThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    const realIp = req.headers?.['x-real-ip'];
    return (Array.isArray(realIp) ? realIp[0] : realIp) ?? req.ip;
  }
}