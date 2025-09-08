import { Injectable } from '@nestjs/common';

@Injectable()
export class TokenBlacklistService {
  private readonly store = new Map<string, number>();

  add(jti: string, expEpochSec: number) {
    if (!jti || !expEpochSec) return;
    this.store.set(jti, expEpochSec);
  }

  isBlacklisted(jti: string): boolean {
    if (!jti) return false;
    const exp = this.store.get(jti);
    if (!exp) return false;

    const now = Math.floor(Date.now() / 1000);
    if (now >= exp) {
      this.store.delete(jti);
      return false;
    }
    return true;
  }
}