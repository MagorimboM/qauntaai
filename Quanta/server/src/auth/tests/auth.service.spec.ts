import { describe, it, expect, beforeEach } from 'bun:test';
import { BadRequestException } from '@nestjs/common';
import { Webhook } from 'svix';
import { AuthService } from '@/auth/auth.service';

const secret = `whsec_${Buffer.from('a-test-signing-secret-of-32-byte').toString('base64')}`;

let saved: any[] = [];
const service = new AuthService({
  upsertUserFromClerk: async (clerkId: string, data: object) =>
    saved.push({ clerkId, ...data }),
} as any);

// A delivery signed the way Clerk signs it
function delivery(event: object) {
  const body = JSON.stringify(event);
  const id = 'msg_1';
  const now = new Date();
  return {
    body: Buffer.from(body),
    headers: {
      'svix-id': id,
      'svix-timestamp': String(Math.floor(now.getTime() / 1000)),
      'svix-signature': new Webhook(secret).sign(id, now, body),
    },
  };
}

const userEvent = (type: string) => ({
  type,
  data: {
    id: 'user_1',
    first_name: 'Ada',
    last_name: null,
    primary_email_address_id: 'idn_2',
    email_addresses: [
      { id: 'idn_1', email_address: 'old@example.com' },
      { id: 'idn_2', email_address: 'primary@example.com' },
    ],
  },
});

beforeEach(() => {
  process.env.CLERK_WEBHOOK_SECRET = secret;
  saved = [];
});

describe('Clerk webhook', () => {
  it.each(['user.created', 'user.updated'])('saves the user on %s, with their primary email', async (type) => {
    const { body, headers } = delivery(userEvent(type));
    await service.handleClerkWebhook(body, headers);
    expect(saved).toEqual([
      { clerkId: 'user_1', email: 'primary@example.com', firstName: 'Ada', lastName: '' },
    ]);
  });

  it('refuses a body that does not match its signature', async () => {
    const { headers } = delivery(userEvent('user.created'));
    const tampered = Buffer.from(JSON.stringify(userEvent('user.updated')));
    await expect(service.handleClerkWebhook(tampered, headers)).rejects.toThrow(BadRequestException);
    expect(saved).toEqual([]);
  });

  it('accepts and ignores other events', async () => {
    const { body, headers } = delivery({ type: 'session.created', data: {} });
    await service.handleClerkWebhook(body, headers);
    expect(saved).toEqual([]);
  });
});
