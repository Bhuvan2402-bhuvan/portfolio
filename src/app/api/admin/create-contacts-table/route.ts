import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // The contacts table SQL (idempotent - safe to run multiple times)
    const sql = `
create table if not exists public.contacts (
  id serial primary key,
  name text not null,
  email text not null,
  subject text,
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  is_read boolean default false
);

alter table public.contacts enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where tablename='contacts' and policyname='Allow public inserts') then
    execute 'create policy "Allow public inserts" on public.contacts for insert with check (true)';
  end if;
  if not exists (select 1 from pg_policies where tablename='contacts' and policyname='Allow admin select') then
    execute 'create policy "Allow admin select" on public.contacts for select using (true)';
  end if;
  if not exists (select 1 from pg_policies where tablename='contacts' and policyname='Allow admin delete') then
    execute 'create policy "Allow admin delete" on public.contacts for delete using (true)';
  end if;
  if not exists (select 1 from pg_policies where tablename='contacts' and policyname='Allow admin update') then
    execute 'create policy "Allow admin update" on public.contacts for update using (true)';
  end if;
end $$;
    `.trim();

    // If service role key is available, auto-create the table via pg_meta
    if (SUPABASE_URL && SERVICE_ROLE_KEY) {
      try {
        // Use Supabase service role client to call the pg_net or rpc
        const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

        // Try calling exec_sql rpc if it exists (custom function)
        const { error: rpcError } = await adminClient.rpc("exec_sql", { sql_query: sql });

        if (!rpcError) {
          return NextResponse.json({
            success: true,
            message: "contacts table created successfully via service role!",
            autoCreated: true,
          });
        }

        // Fallback: try the pg_meta management API
        const projectRef = SUPABASE_URL.replace("https://", "").replace(".supabase.co", "");
        const pgMetaRes = await fetch(
          `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${SERVICE_ROLE_KEY}`,
            },
            body: JSON.stringify({ query: sql }),
          }
        );

        if (pgMetaRes.ok) {
          return NextResponse.json({
            success: true,
            message: "contacts table created successfully!",
            autoCreated: true,
          });
        }
      } catch (execErr) {
        console.error("Auto-create attempt failed:", execErr);
        // Fall through to manual instructions
      }
    }

    // Return SQL for manual setup + Supabase editor URL
    const projectRef = SUPABASE_URL
      ? SUPABASE_URL.replace("https://", "").replace(".supabase.co", "")
      : "";

    return NextResponse.json({
      success: false,
      requiresManualSetup: true,
      sql,
      hasServiceKey: !!SERVICE_ROLE_KEY,
      message: SERVICE_ROLE_KEY
        ? "Auto-create failed. Please run the SQL manually in Supabase."
        : "Add SUPABASE_SERVICE_ROLE_KEY to .env.local to enable auto-create, or run the SQL manually.",
      supabaseSqlEditorUrl: projectRef
        ? `https://supabase.com/dashboard/project/${projectRef}/sql/new`
        : "https://supabase.com/dashboard",
    });
  } catch (err) {
    console.error("Create Table API Exception:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
