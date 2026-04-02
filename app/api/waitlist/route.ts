import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data", "waitlist.json");

interface WaitlistEntry {
  name?: string;
  email: string;
  most_desired_feature?: string;
  pain_point?: string;
  other_detail?: string;
  created_at: string;
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    email,
    name,
    feature,
    most_desired_feature,
    pain_point,
    other_detail,
  } = body;

  // Validate email
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
  }

  // Build entry
  const entry: WaitlistEntry = {
    email,
    created_at: new Date().toISOString(),
  };
  if (name) entry.name = name;
  const feat = most_desired_feature || feature;
  if (feat) entry.most_desired_feature = feat;
  if (pain_point) entry.pain_point = pain_point;
  if (other_detail) entry.other_detail = other_detail;

  // PRIMARY: Supabase insert (awaited — must succeed)
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.error("[waitlist] SUPABASE_URL or SUPABASE_ANON_KEY not set");
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }

  try {
    const sbRes = await fetch(`${url}/rest/v1/waitlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Authorization: `Bearer ${key}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(entry),
    });

    if (!sbRes.ok) {
      const errText = await sbRes.text();
      console.error("[waitlist] Supabase error:", sbRes.status, errText);
      return NextResponse.json(
        { error: "Failed to save signup. Please try again." },
        { status: 502 }
      );
    }

    console.log("[waitlist] Supabase insert OK:", entry.email);
  } catch (err) {
    console.error("[waitlist] Supabase fetch failed:", err);
    return NextResponse.json(
      { error: "Failed to reach database. Please try again." },
      { status: 502 }
    );
  }

  // FALLBACK: local JSON file (dev only — fails silently on read-only filesystems)
  try {
    let entries: WaitlistEntry[] = [];
    try {
      const raw = await fs.readFile(DATA_FILE, "utf-8");
      entries = JSON.parse(raw);
    } catch {
      // File doesn't exist yet
    }
    entries.push(entry);
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(entries, null, 2));
  } catch {
    // Read-only filesystem (Vercel) — ignore
  }

  return NextResponse.json({ success: true, count: 1 });
}
