import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { checkRateLimit, extractClientIp } from '@/lib/rate-limit';

const emptyToUndefined = (val: unknown): unknown => {
  if (typeof val === 'string' && val.trim() === '') {
    return undefined;
  }
  return val;
};

const optionalText = (maxLen: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(maxLen).optional());

const optionalMinText = (minLen: number, maxLen: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().min(minLen).max(maxLen).optional());

const rfqSchema = z
  .object({
    name: z.string().trim().min(2, 'Please enter your name').max(120),
    company: z.string().trim().min(2, 'Please enter your company name').max(160),
    email: z.preprocess(
      emptyToUndefined,
      z.string().trim().email('Please enter a valid email').max(200).optional()
    ),
    phone: optionalText(40),
    country: z.string().trim().min(2, 'Please enter your destination country').max(100),
    lotId: optionalText(80),
    lot_id: optionalText(80),
    origin: z.preprocess(
      emptyToUndefined,
      z
        .union([
          z.string().trim().min(1, 'Please select an origin').max(120),
          z.array(z.string().trim().min(1).max(120)).min(1, 'Please select at least one origin'),
        ])
        .optional()
    ),
    process: optionalMinText(1, 120),
    volume: optionalText(120),
    targetShipment: optionalText(120),
    target_shipment: optionalText(120),
    quantity: optionalText(80),
    message: optionalMinText(1, 2000),
    consent: z.preprocess(
      (val) => (val === 'on' || val === 'true' ? true : val),
      z.literal(true, { message: 'Please confirm consent before submitting' })
    ),
    website: optionalText(200),
  })
  .passthrough();

function mapZodIssuesToFields(issues: z.ZodIssue[]): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const fieldName = String(issue.path[0] ?? 'form');
    if (!fields[fieldName]) {
      fields[fieldName] = issue.message;
    }
  }
  return fields;
}

export async function POST(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl) {
    console.error('[api/rfq] Missing environment variable: NEXT_PUBLIC_SUPABASE_URL');
    return NextResponse.json(
      {
        ok: false,
        code: 'not_configured',
        message: 'The server is not configured yet',
      },
      { status: 500 }
    );
  }

  if (!serviceRoleKey) {
    console.error('[api/rfq] Missing environment variable: SUPABASE_SERVICE_ROLE_KEY');
    return NextResponse.json(
      {
        ok: false,
        code: 'not_configured',
        message: 'The server is not configured yet',
      },
      { status: 500 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch (err) {
    console.error('[api/rfq] Invalid JSON request body:', err);
    return NextResponse.json(
      {
        ok: false,
        code: 'invalid_json',
        message: 'Invalid request payload. Please check your entries.',
      },
      { status: 400 }
    );
  }

  // Honeypot trap: quietly return ok without recording spam
  if (
    rawBody &&
    typeof rawBody === 'object' &&
    'website' in rawBody &&
    typeof (rawBody as { website?: unknown }).website === 'string' &&
    (rawBody as { website: string }).website.trim().length > 0
  ) {
    return NextResponse.json({ ok: true });
  }

  const clientIp = extractClientIp(request.headers);
  const rateCheck = checkRateLimit(`rfq:${clientIp}`, 10, 10 * 60 * 1000, request.headers);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: 'rate_limited',
        message: 'Please try again in a minute',
      },
      { status: 429 }
    );
  }

  const parsed = rfqSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fields = mapZodIssuesToFields(parsed.error.issues);
    console.error('[api/rfq] Validation failed:', parsed.error.issues);
    const firstMessage = Object.values(fields)[0] ?? 'Please check the highlighted fields.';
    return NextResponse.json(
      {
        ok: false,
        code: 'validation_error',
        message: firstMessage,
        fields,
      },
      { status: 400 }
    );
  }

  const {
    name,
    company,
    email,
    phone,
    country,
    lotId,
    lot_id,
    origin,
    process: processType,
    volume,
    targetShipment,
    target_shipment,
    quantity,
    message,
    consent,
    website: _honeypot,
    ...extraFields
  } = parsed.data;
  void _honeypot;

  const resolvedLotId = lotId ?? lot_id ?? null;
  const resolvedTargetShipment = targetShipment ?? target_shipment ?? null;

  const details: Record<string, unknown> = {
    ...extraFields,
    origin: origin ?? null,
    process: processType ?? null,
    volume: volume ?? null,
    target_shipment: resolvedTargetShipment,
    quantity: quantity ?? null,
    message: message ?? null,
    consent,
  };

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const { error } = await supabase.from('leads').insert({
    source: 'website',
    type: 'rfq',
    name,
    company,
    email: email ?? null,
    phone: phone ?? null,
    country,
    lot_id: resolvedLotId,
    details,
  });

  if (error) {
    let keyRole = 'unknown';
    try {
      if (serviceRoleKey.startsWith('sb_secret_')) {
        keyRole = 'sb_secret';
      } else if (serviceRoleKey.startsWith('sb_publishable_')) {
        keyRole = 'sb_publishable';
      } else {
        const parts = serviceRoleKey.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
            role?: string;
          };
          keyRole = payload.role ?? 'unknown';
        }
      }
    } catch {
      keyRole = 'unparsed';
    }

    console.error('[api/rfq] Supabase insert failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
      configuredKeyRole: keyRole,
    });

    const isMisconfiguredKey =
      error.code === '42501' && (keyRole === 'anon' || keyRole === 'sb_publishable');
    const userMessage = isMisconfiguredKey
      ? 'The server is not configured yet'
      : error.hint
        ? `${error.message}. ${error.hint}`
        : error.message || 'Database error while saving inquiry.';

    return NextResponse.json(
      {
        ok: false,
        code: isMisconfiguredKey ? 'not_configured' : 'database_error',
        message: userMessage,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
