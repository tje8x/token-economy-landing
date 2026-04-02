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
    // Accept both "feature" (current modal) and "most_desired_feature"
    feature,
    most_desired_feature,
    pain_point,
    other_detail,
  } = body;

  // Validate email
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
  }

  // Read existing entries
  let entries: WaitlistEntry[] = [];
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    entries = JSON.parse(raw);
  } catch {
    // File doesn't exist yet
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

  entries.push(entry);

  // Write to local JSON file
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(entries, null, 2));

  // Supabase integration (when env vars are present)
  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    try {
      await fetch(`${process.env.SUPABASE_URL}/rest/v1/waitlist`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: process.env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify(entry),
      });
    } catch {
      // Supabase insert failed — don't block the response, local file is the source of truth
    }
  }

  return NextResponse.json({ success: true, count: entries.length });
}
