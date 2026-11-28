import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/convert-unix-timestamp" },
  title: "Convert Unix Timestamp to Date in Excel, Python and JavaScript | DevToolsHub",
  description:
    "Convert Unix timestamps to readable dates in Excel, Python, JavaScript and SQL. Handle seconds vs milliseconds, timezone traps, and 10-digit vs 13-digit values.",
  openGraph: {
    url: "/blog/convert-unix-timestamp",
    title: "Convert Unix Timestamp to Date in Excel, Python and JavaScript",
    description:
      "Convert Unix timestamps to readable dates in Excel, Python, JavaScript and SQL. Handle seconds vs milliseconds, timezone traps, and 10-digit vs 13-digit values.",
    type: "article",
  },
};

export default function ConvertUnixTimestamp() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <div className="mb-4">
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white">
            Tutorial
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
          Convert Unix Timestamp to Date in Excel, Python and JavaScript
        </h1>
        <div className="flex items-center gap-3 text-sm text-[#64748b]">
          <span>November 28, 2026</span>
          <span className="w-1 h-1 rounded-full bg-[#475569]"></span>
          <span>8 min read</span>
        </div>
      </div>

      <div className="prose-content space-y-6 text-[#cbd5e1] leading-relaxed">
        <p>
          A Unix timestamp is just a number — <code>1764288000</code> — yet logs,
          APIs, and databases are full of them. Every developer eventually has to
          turn one of these values into an actual date, whether it is for a
          spreadsheet report, a Python script, or a quick debugging session in the
          browser console. The conversion itself is simple, but it hides two
          classic traps: <strong>seconds versus milliseconds</strong> and{" "}
          <strong>timezone handling</strong>. Get either one wrong and your
          carefully computed date is off by a factor of a thousand or by a few
          hours.
        </p>

        <p>
          This guide walks through the exact formulas and code you need in Excel,
          Python, JavaScript, and SQL — then shows you how to detect 10-digit vs
          13-digit values automatically, how to diagnose those frustrating
          &quot;off by a few hours&quot; results, and what the Year 2038 problem
          means for your systems.
        </p>

        <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-4">
          <p className="text-xs text-[#94a3b8] mb-1">💡 Quick Try</p>
          <p className="text-sm">
            Paste any timestamp into our free{" "}
            <a href="/tools/timestamp" className="text-[#3b82f6] hover:text-blue-300">
              Unix Timestamp Converter
            </a>{" "}
            to convert it instantly — it auto-detects seconds vs milliseconds and
            shows the result in UTC and your local time zone, right in your
            browser.
          </p>
        </div>

        <h2>What Is a Unix Timestamp?</h2>
        <p>
          Unix time (also called POSIX time or epoch time) is the number of{" "}
          <strong>seconds elapsed since 00:00:00 UTC on January 1, 1970</strong> —
          a moment known as &quot;the Unix epoch&quot;. It does not count leap
          seconds, and it is always expressed relative to UTC, never to a local
          time zone. That second point is the root of most conversion bugs: the
          number itself is timezone-free, but the moment you display it as a
          human-readable date, <em>something</em> has to pick a zone.
        </p>
        <p>
          For example, <code>1764288000</code> means exactly 1764288000 seconds
          after the epoch, which lands on <code>2025-11-28 00:00:00 UTC</code>. If
          you are sitting in UTC+8, that same instant is <code>08:00</code> on
          your wall clock — same timestamp, different presentation.
        </p>

        <h2>Convert Unix Timestamp in Excel</h2>
        <p>
          Excel stores dates internally as <strong>serial numbers</strong>: the
          count of days since January 1, 1900. So converting a Unix timestamp is
          just unit arithmetic — divide by the number of seconds in a day, then
          add the serial number of the epoch date:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`Seconds:      =A1/86400 + DATE(1970,1,1)
Milliseconds: =A1/86400000 + DATE(1970,1,1)`}</code></pre>
        <p>
          <code>86400</code> is 24 × 60 × 60, the number of seconds in a day, and{" "}
          <code>DATE(1970,1,1)</code> evaluates to serial number 25569 in the
          default 1900 date system. After entering the formula,{" "}
          <strong>you must format the cell as a datetime</strong> — otherwise you
          will see a bare number like <code>20420</code> instead of a date. Select
          the cell, press <code>Ctrl+1</code>, and pick a custom format such as{" "}
          <code>yyyy-mm-dd hh:mm:ss</code>.
        </p>
        <p>
          One important caveat: <strong>Excel has no concept of time zones</strong>{" "}
          in its date serial numbers. The formula above gives you the{" "}
          <em>UTC wall-clock time</em> of the timestamp. If you want to see the
          value in your local zone, add the offset yourself — for UTC+8 you would
          use <code>=A1/86400 + DATE(1970,1,1) + TIME(8,0,0)</code>. Excel simply
          displays whatever arithmetic produces, so the &quot;local time&quot; you
          see is exactly as local as you make it.
        </p>

        <h2>Convert Unix Timestamp in Python</h2>
        <p>
          Python&apos;s <code>datetime</code> module handles this cleanly, but the{" "}
          <strong>timezone argument is the difference between correct and
          subtly-wrong output</strong>. Always prefer an explicit zone:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`from datetime import datetime, timezone

ts = 1764288000

# UTC — the safe default for logs and APIs
dt_utc = datetime.fromtimestamp(ts, tz=timezone.utc)
print(dt_utc)                      # 2025-11-28 00:00:00+00:00

# Local machine zone — depends on server settings
dt_local = datetime.fromtimestamp(ts)
print(dt_local)                    # 2025-11-28 08:00:00 (on a UTC+8 box)

# For milliseconds, divide by 1000 (keep the fraction)
ts_ms = 1764288000000
dt_ms = datetime.fromtimestamp(ts_ms / 1000, tz=timezone.utc)

# ISO 8601 string for APIs
print(dt_utc.isoformat())          # 2025-11-28T00:00:00+00:00`}</code></pre>
        <p>
          Without <code>tz=timezone.utc</code>, <code>fromtimestamp()</code>{" "}
          returns a naive datetime in the machine&apos;s local zone — which is why
          the same script can produce different dates on your laptop and on a
          production server. For reverse conversion, use{" "}
          <code>int(dt.timestamp())</code> on an aware datetime.
        </p>

        <h2>Convert Unix Timestamp in JavaScript</h2>
        <p>
          JavaScript&apos;s <code>Date</code> constructor works in{" "}
          <strong>milliseconds, not seconds</strong> — this single fact causes
          more invalid-date bugs than anything else:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`const tsSeconds = 1764288000;
const date = new Date(tsSeconds * 1000);        // multiply!

console.log(date.toISOString());  // 2025-11-28T00:00:00.000Z (UTC)
console.log(date.toString());     // your local zone rendering

// A 13-digit millisecond value is used as-is
const dateMs = new Date(1764288000000);

// Common bug: passing seconds directly gives a date in 1970
new Date(1764288000).toISOString();  // 1970-01-21T10:04:48.000Z — wrong`}</code></pre>
        <p>
          <code>toISOString()</code> always outputs UTC with a <code>Z</code>{" "}
          suffix, while <code>toString()</code> and <code>toLocaleString()</code>{" "}
          render in the runtime&apos;s zone. Multiply by 1000 for 10-digit values,
          pass 13-digit values through unchanged, and your conversion is
          deterministic.
        </p>

        <h2>Convert in SQL: MySQL and PostgreSQL</h2>
        <p>
          In MySQL, <code>FROM_UNIXTIME()</code> converts a seconds-based
          timestamp into a datetime in the <strong>session time zone</strong>:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`-- MySQL (seconds)
SELECT FROM_UNIXTIME(1764288000);              -- session zone
SELECT CONVERT_TZ(FROM_UNIXTIME(1764288000), '+00:00', '+08:00');

-- PostgreSQL (seconds, returns timestamptz)
SELECT to_timestamp(1764288000);               -- 2025-11-28 00:00:00+00
SELECT to_timestamp(1764288000000 / 1000);     -- milliseconds: divide first`}</code></pre>
        <p>
          PostgreSQL&apos;s <code>to_timestamp()</code> returns a{" "}
          <code>timestamptz</code>, which the client renders in the session&apos;s{" "}
          <code>TimeZone</code> setting — the underlying instant is exact. In
          MySQL, check <code>@@time_zone</code> before trusting the display, and
          normalize milliseconds by dividing by 1000 on either engine.
        </p>

        <h2>Seconds vs Milliseconds: 10-Digit vs 13-Digit</h2>
        <p>
          Many systems (Java, JavaScript, .NET, most log pipelines) emit{" "}
          <strong>millisecond</strong> timestamps — 13 digits today instead of 10.
          Feeding milliseconds into a seconds-based converter produces dates
          roughly 30,000 years in the future; the reverse gives you January 1970.
          The good news: the digit count is a reliable discriminator. Current
          second-based values are 10 digits (until the year 2286), and
          millisecond values are 13 digits (until the year 33658). A simple
          heuristic covers virtually every real-world case:{" "}
          <strong>if the absolute value is greater than 1e11, treat it as
          milliseconds</strong>.
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`function normalizeTimestamp(value) {
  const n = Number(value);
  // Above 1e11 means we are already in milliseconds
  const seconds = Math.abs(n) > 1e11 ? n / 1000 : n;
  return new Date(seconds * 1000);   // works for both 10 and 13 digits
}

normalizeTimestamp(1764288000);     // 2025-11-28T00:00:00.000Z
normalizeTimestamp(1764288000000);  // 2025-11-28T00:00:00.000Z`}</code></pre>

        <h2>Troubleshooting: Converted Time Is Off by a Few Hours</h2>
        <p>
          When your result is <em>close but shifted by 1–14 hours</em>, it is
          almost never arithmetic — it is a time zone mismatch somewhere in the
          chain. Work through this checklist:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Check where the rendering happens.</strong> The timestamp is
            UTC-pure; only the display layer adds a zone. Compare{" "}
            <code>toISOString()</code> (UTC) with <code>toString()</code>{" "}
            (local) — if they differ by the expected offset, the math is fine.
          </li>
          <li>
            <strong>Check the server&apos;s zone, not yours.</strong> A UTC
            production server and a UTC+8 laptop render the same{" "}
            <code>datetime.fromtimestamp(ts)</code> call differently. Pin the zone
            explicitly instead of relying on the environment.
          </li>
          <li>
            <strong>Check for double conversion.</strong> If a producer already
            stored <code>2025-11-28 08:00</code> as if it were UTC, every consumer
            will shift it again. Fix the writer, not the readers.
          </li>
          <li>
            <strong>Check DST boundaries.</strong> Offsets like America/New_York
            swing between UTC−5 and UTC−4 across the year; a constant offset will
            be wrong for part of the data. Use full zone names (
            <code>America/New_York</code>), never fixed offsets, for historical
            data.
          </li>
        </ul>

        <h2>The Year 2038 Problem</h2>
        <p>
          Classic 32-bit systems store Unix time as a signed 32-bit integer,
          which can only count to 2,147,483,647 seconds — a ceiling reached at{" "}
          <strong>03:14:07 UTC on January 19, 2038</strong>. One second later, the
          counter overflows and can wrap to a negative value, interpreted as a
          date in 1901. Embedded devices, legacy databases with 32-bit columns,
          and old file formats are the real exposure: your 64-bit laptop and
          modern languages are fine. Audit now if you maintain firmware, IoT
          devices, or long-lived infrastructure that will still be alive in 2038,
          and prefer 64-bit or unsigned storage for anything new. Note that
          millisecond timestamps in 32-bit signed integers overflow far sooner —
          they already rolled over in 1970-plus-24.8 days unless the language
          promotes them to 64 bits internally.
        </p>

        <h2 className="text-2xl font-bold text-white mt-10 mb-4">
          Common Mistakes &amp; How to Avoid Them
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Forgetting the ×1000 in JavaScript.</strong>{" "}
            <code>new Date(1764288000)</code> interprets the value as
            milliseconds and returns a January 1970 date. Multiply seconds by
            1000, or normalize first with the 1e11 heuristic.
          </li>
          <li>
            <strong>Formatting an Excel result as a number.</strong> After{" "}
            <code>=A1/86400 + DATE(1970,1,1)</code>, the cell shows a small
            integer unless you explicitly apply a datetime number format. The
            math is right; only the display is wrong.
          </li>
          <li>
            <strong>Trusting the local timezone by default.</strong> Naive
            conversions (<code>datetime.fromtimestamp(ts)</code> without{" "}
            <code>tz</code>, <code>FROM_UNIXTIME</code> on an unknown session
            zone) produce machine-dependent output. Pass an explicit zone for
            anything shared or persisted.
          </li>
          <li>
            <strong>Converting with string parsing.</strong> Turning a timestamp
            into a string like <code>2025-11-28 00:00:00</code> and then parsing
            it again without a zone suffix silently re-interprets it in another
            zone. Convert numbers to dates directly; keep ISO strings with an
            explicit <code>Z</code> or offset when strings are unavoidable.
          </li>
          <li>
            <strong>Assuming all timestamps are seconds.</strong> Java,{" "}
            <code>System.currentTimeMillis()</code>, .NET, and most modern log
            pipelines emit milliseconds. Always run the 10 vs 13-digit check
            before converting a batch of values.
          </li>
        </ul>

        <section className="mt-10 pt-8 border-t border-[#334155]">
          <h2 className="text-2xl font-bold text-white mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Why is my converted time off by a few hours?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                A Unix timestamp is always UTC, but your display layer renders it
                in a local time zone. If the result is shifted by exactly 1–14
                hours, the arithmetic is correct and the zone is the culprit.
                Compare <code>toISOString()</code> with <code>toString()</code> in
                JavaScript, or pass <code>tz=timezone.utc</code> in Python, to
                confirm. Servers in UTC and laptops in UTC+8 will disagree by
                design — pin the zone explicitly wherever you convert.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>How do I know if a timestamp is in seconds or milliseconds?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Count the digits. Current seconds-based timestamps have 10 digits
                (e.g. 1764288000) and millisecond timestamps have 13 (e.g.
                1764288000000). A robust rule: if the absolute value is greater
                than 1e11, treat it as milliseconds and divide by 1000. Context
                helps too — Java, JavaScript, and .NET APIs natively use
                milliseconds, while Unix tooling, Python, and most databases use
                seconds.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Does Excel work with timestamps before 1970?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Yes, with care. Negative timestamps (dates before the epoch) work
                in the formula: subtracting enough seconds pushes the serial
                number below 25569 and Excel still renders a valid date back to
                1900 — for example =A1/86400 + DATE(1970,1,1) handles a negative
                A1 fine. The real limits are Excel itself: the 1900 date system
                cannot represent dates before March 1, 1900 correctly (and shows a
                phantom February 29, 1900), so timestamps older than late 1899
                will not convert. Formatting as datetime is still required for the
                display.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>What is the Year 2038 problem?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Systems storing Unix time in a signed 32-bit integer overflow at
                03:14:07 UTC on January 19, 2038 — the counter wraps to a negative
                number and dates jump back to 1901. 64-bit platforms and modern
                languages are unaffected; the risk lives in embedded firmware,
                legacy 32-bit database columns, and old file formats. If your
                infrastructure will still run in 2038, audit it now and move to
                64-bit time storage.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Can I convert timestamps inside JSON log files?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Yes — and you do not need a script. Paste the log line or the raw
                value into our free{" "}
                <a href="/tools/timestamp" className="text-[#3b82f6] hover:text-blue-300">
                  Unix Timestamp Converter
                </a>
                , which auto-detects seconds vs milliseconds and shows the result
                in UTC and your local zone. For bulk files, combine the 1e11
                heuristic with jq or a Python one-liner, then spot-check a few
                rows in the converter to make sure your pipeline is correct.
              </div>
            </details>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{__html: '{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why is my converted time off by a few hours?","acceptedAnswer":{"@type":"Answer","text":"A Unix timestamp is always UTC, but your display layer renders it in a local time zone. If the result is shifted by exactly 1 to 14 hours, the arithmetic is correct and the zone is the culprit. Compare toISOString with toString in JavaScript, or pass tz=timezone.utc in Python, to confirm. Servers in UTC and laptops in UTC+8 will disagree by design, so pin the zone explicitly wherever you convert."}},{"@type":"Question","name":"How do I know if a timestamp is in seconds or milliseconds?","acceptedAnswer":{"@type":"Answer","text":"Count the digits. Current seconds-based timestamps have 10 digits such as 1764288000, and millisecond timestamps have 13 such as 1764288000000. A robust rule: if the absolute value is greater than 1e11, treat it as milliseconds and divide by 1000. Java, JavaScript, and .NET APIs natively use milliseconds, while Unix tooling, Python, and most databases use seconds."}},{"@type":"Question","name":"Does Excel work with timestamps before 1970?","acceptedAnswer":{"@type":"Answer","text":"Yes, with care. Negative timestamps work in the formula =A1/86400 + DATE(1970,1,1): subtracting seconds pushes the serial number below 25569 and Excel still renders a valid date back to 1900. The hard limit is Excel itself, because the 1900 date system cannot represent dates before March 1, 1900 correctly, and you must format the cell as datetime for a readable display."}},{"@type":"Question","name":"What is the Year 2038 problem?","acceptedAnswer":{"@type":"Answer","text":"Systems storing Unix time in a signed 32-bit integer overflow at 03:14:07 UTC on January 19, 2038. The counter wraps to a negative number and dates jump back to 1901. 64-bit platforms and modern languages are unaffected; the risk lives in embedded firmware, legacy 32-bit database columns, and old file formats. Audit anything that will still run in 2038 and move to 64-bit time storage."}},{"@type":"Question","name":"Can I convert timestamps inside JSON log files?","acceptedAnswer":{"@type":"Answer","text":"Yes. Paste the log line or raw value into a free browser-based Unix Timestamp Converter that auto-detects seconds vs milliseconds and shows the result in UTC and your local zone. For bulk files, combine the greater-than-1e11 heuristic with jq or a Python one-liner, then spot-check a few rows in the converter."}}]}'}} 
        />

        <div className="border-t border-[#334155] pt-6 mt-8">
          <p className="text-xs text-[#64748b]">
            <strong>Related Tools:</strong>{" "}
            <a href="/tools/timestamp" className="text-[#3b82f6] hover:text-blue-300">Unix Timestamp Converter</a>
            {" · "}
            <a href="/tools/json-formatter" className="text-[#3b82f6] hover:text-blue-300">JSON Formatter</a>
            {" · "}
            <a href="/tools/uuid-generator" className="text-[#3b82f6] hover:text-blue-300">UUID Generator</a>
          </p>
        </div>
      </div>
    </article>
  );
}
