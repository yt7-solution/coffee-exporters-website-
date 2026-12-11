import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { createUserServerClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createUserServerClient(token);
  if (!supabase) {
    return NextResponse.json({ ok: false, error: 'Unavailable' }, { status: 503 });
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { data: isAdmin, error: adminError } = await supabase.rpc('is_admin');
  if (adminError || isAdmin !== true) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  revalidateTag('lots');
  revalidatePath('/[locale]', 'page');
  revalidatePath('/[locale]/products/green-coffee', 'page');

  return NextResponse.json({ ok: true });
}
