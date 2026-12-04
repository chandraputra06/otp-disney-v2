'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { canonicalPhone, phoneVariants } from '@/lib/phone';
import { normalizeEmail, validEmail } from '@/lib/otp-parser';

export async function saveAccount(formData) {
  await requireAdmin();
  const id = String(formData.get('id') || '');
  const phoneInput = String(formData.get('phone_number') || '').trim();
  const phone = phoneInput ? canonicalPhone(phoneInput) : null;
  const email = normalizeEmail(String(formData.get('disney_email') || ''));
  const label = String(formData.get('label') || '').trim().slice(0, 80);
  if ((phoneInput && !phone) || !validEmail(email) || (id && !/^[a-f\d-]{36}$/i.test(id))) redirect('/admin?notice=invalid');
  let ok = false;
  try {
    const db = createSupabaseAdmin();
    // Reject ambiguous 08/+62 variants before changing an existing mapping.
    if (phone) {
      const { data: existing, error: lookupError } = await db.from('otp_accounts').select('id').in('phone_number', phoneVariants(phone));
      if (lookupError || existing?.some((row) => row.id !== id)) throw new Error('duplicate');
    }
    // An account without a number can only be found by email, so that email must be unique.
    const { data: sameEmail, error: emailError } = await db.from('otp_accounts').select('id,phone_number').eq('service', 'disney').eq('disney_email', email);
    if (emailError || sameEmail?.some((row) => row.id !== id && (!phone || !row.phone_number))) throw new Error('duplicate');
    const values = { phone_number: phone, disney_email: email, label, service: 'disney', is_active: id ? formData.get('is_active') === 'on' : true };
    const result = id ? await db.from('otp_accounts').update(values).eq('id', id).eq('service', 'disney').select('id') :
      await db.from('otp_accounts').insert(values).select('id');
    ok = !result.error && result.data?.length === 1;
  } catch { /* Notice does not expose database internals. */ }
  revalidatePath('/admin');
  redirect('/admin?notice=' + (ok ? 'saved' : 'save_failed'));
}

export async function removePhone(accountId) {
  await requireAdmin();
  const id = String(accountId || '');
  if (!/^[a-f\d-]{36}$/i.test(id)) redirect('/admin?notice=invalid');
  let notice = 'phone_remove_failed';
  try {
    const db = createSupabaseAdmin();
    const { data: account, error } = await db.from('otp_accounts').select('disney_email').eq('id', id).eq('service', 'disney').single();
    if (error) throw new Error('account_missing');
    const email = account.disney_email;
    // Without a number the account is only reachable by email, so that email must exist and be unique.
    const { data: sameEmail, error: emailError } = await db.from('otp_accounts').select('id').eq('service', 'disney').eq('disney_email', email || '');
    if (emailError) throw new Error('database_unavailable');
    if (!validEmail(email) || sameEmail.some((row) => row.id !== id)) {
      notice = 'phone_email_required';
    } else {
      const result = await db.from('otp_accounts').update({ phone_number: null }).eq('id', id).eq('service', 'disney').eq('disney_email', email).select('id');
      if (!result.error && result.data?.length === 1) notice = 'phone_removed';
    }
  } catch { /* Notice does not expose database internals. */ }
  revalidatePath('/admin');
  redirect('/admin?notice=' + notice);
}

export async function signOut() {
  const db = await createSupabaseServerClient();
  await db.auth.signOut();
  redirect('/login');
}
