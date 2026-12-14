
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

const MAX_BODY_SIZE = 20_000;

function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim();
  return cleaned ? cleaned.slice(0, maxLength) : null;
}

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { error: 'Reporting is temporarily unavailable.' },
      { status: 503 }
    );
  }

  try {
    const contentLength = Number(request.headers.get('content-length') || 0);

    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json(
        { error: 'Your submission is too large.' },
        { status: 413 }
      );
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { error: 'Invalid submission.' },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const incident_type = cleanText(data.incident_type, 100);
    const story = cleanText(data.story, 10_000);

    if (!incident_type || !story) {
      return NextResponse.json(
        { error: 'Please select an incident type and share what happened.' },
        { status: 400 }
      );
    }

    let age: number | null = null;

    if (data.age !== undefined && data.age !== '') {
      age = Number(data.age);

      if (!Number.isInteger(age) || age < 1 || age > 120) {
        return NextResponse.json(
          { error: 'Please enter a valid age.' },
          { status: 400 }
        );
      }
    }

    const db = createClient(url, key, {
      auth: { persistSession: false },
    });

    const { error } = await db.from('incident_reports').insert({
      name: cleanText(data.name, 100),
      age,
      phone: cleanText(data.phone, 30),
      email: cleanText(data.email, 254),
      location: cleanText(data.location, 200),
      incident_type,
      story,
      status: 'new',
    });

    if (error) {
      console.error('Report insertion failed:', error.message);

      return NextResponse.json(
        { error: 'We could not submit your report. Please try again later.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Invalid request or submission failure. Please try again.' },
      { status: 400 }
    );
  }
}
