import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/generate-uuid-javascript" },
  title: "How to Generate UUID in JavaScript, Python and SQL | DevToolsHub",
  description:
    "Generate UUIDs in JavaScript with crypto.randomUUID(), Python with uuid4, and SQL with gen_random_uuid(). Compare versions and pick the right UUID for databases.",
  openGraph: {
    url: "/blog/generate-uuid-javascript",
    title: "How to Generate UUID in JavaScript, Python and SQL",
    description:
      "Generate UUIDs in JavaScript with crypto.randomUUID(), Python with uuid4, and SQL with gen_random_uuid(). Compare versions and pick the right UUID for databases.",
    type: "article",
  },
};

export default function GenerateUuidJavascript() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <div className="mb-4">
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
            Tutorial
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
          How to Generate UUID in JavaScript, Python and SQL
        </h1>
        <div className="flex items-center gap-3 text-sm text-[#64748b]">
          <span>November 28, 2026</span>
          <span className="w-1 h-1 rounded-full bg-[#475569]"></span>
          <span>7 min read</span>
        </div>
      </div>

      <div className="prose-content space-y-6 text-[#cbd5e1] leading-relaxed">
        <p>
          A UUID (Universally Unique Identifier) is a 128-bit value that identifies
          something — a request, a user, a database row — with a collision risk so
          small you can generate billions of them without coordination. That
          property makes UUIDs the default choice for distributed systems, offline
          clients, and anywhere two processes might create records at the same time
          without asking a central server for the next ID. Every major platform
          ships a one-liner for it: <code>crypto.randomUUID()</code> in JavaScript,{" "}
          <code>uuid.uuid4()</code> in Python, <code>gen_random_uuid()</code> in
          PostgreSQL.
        </p>

        <p>
          This guide shows the exact call in each language, how to hand-roll a v4
          UUID in older browsers that lack <code>randomUUID</code>, what the version
          digit in a UUID actually means, and how to choose between UUID v4 and the
          newer v7 when the identifier is a database primary key — the one decision
          where the &quot;any version is fine&quot; assumption breaks down.
        </p>

        <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-4">
          <p className="text-xs text-[#94a3b8] mb-1">💡 Quick Try</p>
          <p className="text-sm">
            Need a batch of identifiers right now? Our free{" "}
            <a href="/tools/uuid-generator" className="text-[#3b82f6] hover:text-blue-300">
              UUID Generator
            </a>{" "}
            creates v4 UUIDs instantly in your browser, with one-click copy for
            single values or bulk lists — no code required.
          </p>
        </div>

        <h2>What Is a UUID? 128 Bits and the Version Digit</h2>
        <p>
          A UUID is 128 bits displayed as 32 hexadecimal digits in five groups:{" "}
          <code>8-4-4-4-12</code> (for example,{" "}
          <code>3b241101-e2bb-4255-8caf-4136c566a962</code>). The canonical string
          form is 36 characters including hyphens. Two positions carry meaning
          rather than randomness:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`3b241101-e2bb-4255-8caf-4136c566a962
                   ^    ^---- variant bits (fixed for standard UUIDs)
                   |--------- version digit

Version 4: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
  (4 = random; y is one of 8, 9, a, b)`}</code></pre>
        <p>
          The version digit tells you <em>how</em> the UUID was made: <strong>v4</strong>{" "}
          is purely random (122 random bits), <strong>v7</strong> embeds a
          millisecond timestamp plus random bits, and older versions v1/v3/v5 derive
          from MAC addresses or namespace hashes. When you generate a UUID today you
          almost always want v4 for random identifiers or v7 for time-ordered ones.
          122 random bits means the chance of two v4 UUIDs colliding is negligible —
          you would need to generate roughly 2.7 quintillion UUIDs for a 50% chance
          of a single duplicate.
        </p>

        <h2>Generate a UUID in JavaScript: crypto.randomUUID()</h2>
        <p>
          The modern, built-in way needs no dependencies. It is available in all
          major browsers since 2021-2022 and in Node.js since <strong>14.17</strong>{" "}
          (stable since 16.7), exposed globally in both environments:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`const id = crypto.randomUUID();
console.log(id);   // e.g. "36b8f84d-df4e-4d49-b662-bcde71a87655"

// Node.js: global crypto since 19+, or import it explicitly on older versions
// import { randomUUID } from "node:crypto";

// Browser support guard
if (crypto.randomUUID) {
  console.log("modern path available");
}`}</code></pre>
        <p>
          One constraint trips people up: in browsers,{" "}
          <strong><code>crypto.randomUUID()</code> only exists in secure
          contexts</strong> — HTTPS pages and <code>localhost</code>. Serve your
          page over plain HTTP on a LAN IP and the method vanishes, throwing{" "}
          <code>crypto.randomUUID is not a function</code>. The fallback below
          covers exactly that case. Node.js has the same function regardless of any
          &quot;secure context&quot; — the restriction is a browser platform rule.
        </p>

        <h2>Fallback: Hand-Rolling a v4 UUID with getRandomValues</h2>
        <p>
          For older environments (legacy browsers, non-secure HTTP contexts), build
          the v4 format yourself from 16 random bytes. The{" "}
          <code>crypto.getRandomValues()</code> API has existed in browsers since
          2013 and needs no secure context:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`function uuidv4() {
  if (crypto.randomUUID) return crypto.randomUUID();   // fast path

  // Fallback: 16 cryptographically random bytes
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;   // set version to 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80;   // set variant to RFC 4122

  const hex = [...bytes].map(b => b.toString(16).padStart(2, "0")).join("");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
}

console.log(uuidv4());   // valid v4 UUID in any modern browser`}</code></pre>
        <p>
          The bit-masking lines matter: <code>(b &amp; 0x0f) | 0x40</code> zeroes
          the high nibble of byte 6 and writes <code>0100</code> (version 4), while{" "}
          <code>(b &amp; 0x3f) | 0x80</code> sets the two variant bits that mark the
          UUID as RFC 4122-compatible. Skip them and validators will reject your
          output. If you must support ancient browsers without{" "}
          <code>getRandomValues</code> too, the classic{" "}
          <code>&apos;xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx&apos;.replace(/[xy]/g, ...)</code>{" "}
          pattern with <code>Math.random()</code> works but is{" "}
          <strong>not</strong> cryptographically random — fine for test fixtures,
          not for identifiers that matter.
        </p>

        <h2>Generate a UUID in Python: uuid.uuid4()</h2>
        <p>
          Python&apos;s standard library has had this since forever. The{" "}
          <code>uuid</code> module exposes one function per version, plus helpers
          for converting to common string formats:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`import uuid

u = uuid.uuid4()
print(u)                  # 3b241101-e2bb-4255-8caf-4136c566a962
print(str(u))             # same, explicit
print(u.hex)              # 3b241101e2bb42558caf4136c566a962 (32 chars, no dashes)
print(u.int)              # as a 128-bit integer

# Python 3.9+ also has time-ordered UUIDs:
print(uuid.uuid7().hex[:12])   # starts with millisecond timestamp

# For a quick batch from the shell:
# python3 -c "import uuid; print('\\n'.join(str(uuid.uuid4()) for _ in range(5)))"`}</code></pre>
        <p>
          Under the hood <code>uuid4()</code> reads 16 bytes from{" "}
          <code>os.urandom()</code> — the same cryptographic source the OS uses for
          keys — so it is safe for anything from session tokens to file names. If
          you specifically need time-ordered identifiers server-side, Python 3.9
          added <code>uuid.uuid7()</code>, mirroring the v7 draft discussed below.
        </p>

        <h2>Generate UUIDs in SQL: PostgreSQL and MySQL</h2>
        <p>
          Letting the database mint the identifier keeps application code simple and
          guarantees uniqueness across every writer touching the table. PostgreSQL
          has a native function behind the <code>pgcrypto</code>-provided{" "}
          <code>gen_random_uuid()</code> (built into core since PostgreSQL 13):
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`-- PostgreSQL 13+: core function, no extension needed
CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer text NOT NULL
);
INSERT INTO orders (customer) VALUES ('Ada') RETURNING id;

-- PostgreSQL 12 and earlier: enable pgcrypto first
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- MySQL 8: UUID() is built in (v1-style, time + MAC based)
CREATE TABLE orders (
  id char(36) DEFAULT (UUID()),
  customer varchar(255) NOT NULL
);

-- MySQL 8.0.30+ also supports a v4 style via expression:
-- id binary(16) DEFAULT (UNHEX(REPLACE(UUID(), '-', '')))`}</code></pre>
        <p>
          Note the trade-off: MySQL&apos;s <code>UUID()</code> is a v1-style
          identifier (timestamp + hardware address), not a random v4, so it leaks
          creation time and MAC-derived bits. If your schema stores UUIDs as{" "}
          <code>char(36)</code>, that is 36 bytes per row versus 16 bytes in a{" "}
          <code>binary(16)</code> or PostgreSQL&apos;s native <code>uuid</code>{" "}
          type — meaningful on a billion-row table.
        </p>

        <h2>Choosing Between UUID v4 and v7 for Primary Keys</h2>
        <p>
          The classic objection to UUID primary keys is{" "}
          <strong>index fragmentation</strong>: a B-tree index expects roughly
          ordered keys, and purely random v4 values land on random pages, causing
          page splits, a bloated cache, and slow bulk inserts. UUID <strong>v7</strong>{" "}
          solves this by encoding a millisecond Unix timestamp in the top 48 bits,
          so identifiers arrive in creation order and insert at the right edge of
          the index — while keeping ~74 random bits for uniqueness:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`v4: 017d7f21-9db1-4a2e-a1b2-3c4d5e6f7a8b   fully random
v7: 018f6a2d-7c30-7xxx-yxxx-xxxxxxxxxxxx   starts with timestamp

Sorted lexicographically, v7 values line up with creation time;
v4 values shuffle. That ordering is what the index wants.`}</code></pre>
        <p>
          A practical decision rule: <strong>use v7 when the UUID is a primary key
          in a relational database, v4 when it is an opaque token</strong>. API keys,
          request IDs, and file names have no ordering requirement — v4 leaks
          nothing and never expires its usefulness. Row identifiers benefit from v7&apos;s
          insert locality and remain roughly sortable by eye in logs. One caution:
          v7 embeds creation time in the value itself, so anyone who can see the ID
          can tell <em>when</em> the record was created — irrelevant for most
          systems, but worth knowing before you mint them for anything timing-sensitive.
          (For a deeper dive, see our{" "}
          <a href="/blog/uuid-v4-vs-v7" className="text-[#3b82f6] hover:text-blue-300">
            UUID v4 vs v7 comparison
          </a>
          .)
        </p>

        <h2>Batch Generation: When You Need Many UUIDs at Once</h2>
        <p>
          Test fixtures, seed data, and CSV imports often need dozens of
          identifiers at once. Each platform has a loop one-liner, and for ad-hoc
          needs the browser tool saves the script entirely:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`// JavaScript: batch of 10
const ids = Array.from({ length: 10 }, () => crypto.randomUUID());

# Python: batch of 10
import uuid
ids = [str(uuid.uuid4()) for _ in range(10)]

-- PostgreSQL: batch of 10 in one query
SELECT gen_random_uuid() FROM generate_series(1, 10);`}</code></pre>
        <p>
          For quick copy-paste needs — grabbing five UUIDs for a mock response, a
          dozen for a test config — the{" "}
          <a href="/tools/uuid-generator" className="text-[#3b82f6] hover:text-blue-300">
            UUID Generator
          </a>{" "}
          does it with one click and zero code.
        </p>

        <h2 className="text-2xl font-bold text-white mt-10 mb-4">
          Common Mistakes &amp; How to Avoid Them
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Calling crypto.randomUUID() on a non-secure page.</strong> In
            browsers the method exists only on HTTPS and <code>localhost</code>.
            Serve over HTTP anywhere else and it is <code>undefined</code>. Keep the{" "}
            <code>getRandomValues</code> fallback from this article in shared code,
            and gate on <code>crypto.randomUUID</code> existing rather than on
            user-agent sniffing.
          </li>
          <li>
            <strong>Using Math.random() to build &quot;UUIDs&quot;.</strong>{" "}
            Template-string UUIDs from <code>Math.random()</code> are predictable
            and must never be used for session IDs, API keys, or anything
            security-sensitive. Use the cryptographic APIs above — they cost the
            same one line.
          </li>
          <li>
            <strong>Storing UUIDs as varchar when the DB has a native type.</strong>{" "}
            PostgreSQL&apos;s <code>uuid</code> column type stores 16 bytes with
            built-in validation; <code>text</code> stores 37+ bytes per value and
            compares slower. In MySQL use <code>binary(16)</code> with{" "}
            <code>UUID_TO_BIN()</code>/<code>BIN_TO_UUID()</code> (MySQL 8+).
          </li>
          <li>
            <strong>Using random v4 as a clustered primary key at scale.</strong>{" "}
            Random keys scatter across the B-tree, fragmenting indexes and slowing
            bulk inserts. For database row IDs prefer v7 (time-ordered), or keep an
            auto-increment internal key and expose the UUID as a public identifier.
          </li>
          <li>
            <strong>Minting one UUID and reusing it across records.</strong> Copy-
            paste duplication in seed data silently merges unrelated rows through
            foreign keys. Generate fresh values per record — a loop, not a constant.
          </li>
        </ul>

        <section className="mt-10 pt-8 border-t border-[#334155]">
          <h2 className="text-2xl font-bold text-white mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Is crypto.randomUUID() available in all browsers?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                All current major browsers support it (Chrome 92+, Firefox 95+,
                Safari 15.4+), but only in secure contexts: HTTPS pages and
                localhost. On plain HTTP over a network the property is undefined.
                Node.js exposes it since 14.17 without the secure-context rule. For
                anything older or non-HTTPS, keep the crypto.getRandomValues
                fallback shown above, which produces a standards-compliant v4 UUID.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Are UUIDs really unique?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Unique in practice, not in mathematics. A v4 UUID carries 122 random
                bits, so the probability of a duplicate reaches 50 percent only
                after generating about 2.7 quintillion values in the same system.
                For perspective, a service minting a billion UUIDs per second would
                run for over 85 years to get there. Collisions are theoretically
                possible but so improbable that systems treat UUIDs as unique and
                let a database constraint catch the astronomically unlikely case.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Should I use UUID or auto-increment as primary key?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Auto-increment integers are smaller (8 bytes vs 16), faster to
                index, and naturally ordered, which is why they remain the default
                for single-database systems. UUIDs earn their place when IDs are
                generated outside the database (mobile clients, multiple services,
                offline writes), when IDs must be unguessable in URLs, or when you
                merge data from shards that would produce overlapping integer keys.
                A common hybrid: internal auto-increment key plus a UUID column for
                external references.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>What is the difference between UUID v4 and v7?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                v4 is 122 purely random bits: no structure, no ordering, nothing
                leaked. v7 embeds a 48-bit millisecond Unix timestamp in the
                leading bits, followed by random bits, so v7 values sort in
                creation order. That ordering gives v7 better B-tree insert
                locality, which is why it is increasingly preferred for database
                primary keys, while v4 remains ideal for opaque tokens such as API
                keys and request IDs. v7 also reveals creation time by design.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Can I generate many UUIDs at once?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Yes, in one line everywhere: an Array.from call mapping
                crypto.randomUUID() in JavaScript, a list comprehension
                over uuid.uuid4() in Python, or SELECT gen_random_uuid() FROM
                generate_series(1, N) in PostgreSQL. For a no-code option, our{" "}
                <a href="/tools/uuid-generator" className="text-[#3b82f6] hover:text-blue-300">UUID Generator</a>{" "}
                produces bulk lists with one click, entirely in the browser.
              </div>
            </details>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{__html: `{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Is crypto.randomUUID() available in all browsers?","acceptedAnswer":{"@type":"Answer","text":"All current major browsers support it (Chrome 92+, Firefox 95+, Safari 15.4+), but only in secure contexts: HTTPS pages and localhost. On plain HTTP over a network the property is undefined. Node.js exposes it since 14.17 without the secure-context rule. For anything older or non-HTTPS, keep a crypto.getRandomValues fallback, which produces a standards-compliant v4 UUID."}},{"@type":"Question","name":"Are UUIDs really unique?","acceptedAnswer":{"@type":"Answer","text":"Unique in practice, not in mathematics. A v4 UUID carries 122 random bits, so the probability of a duplicate reaches 50 percent only after generating about 2.7 quintillion values in the same system. A service minting a billion UUIDs per second would run for over 85 years to get there. Collisions are theoretically possible but so improbable that systems treat UUIDs as unique and let a database constraint catch the astronomically unlikely case."}},{"@type":"Question","name":"Should I use UUID or auto-increment as primary key?","acceptedAnswer":{"@type":"Answer","text":"Auto-increment integers are smaller (8 bytes vs 16), faster to index, and naturally ordered, which is why they remain the default for single-database systems. UUIDs earn their place when IDs are generated outside the database (mobile clients, multiple services, offline writes), when IDs must be unguessable in URLs, or when you merge data from shards that would produce overlapping integer keys. A common hybrid: internal auto-increment key plus a UUID column for external references."}},{"@type":"Question","name":"What is the difference between UUID v4 and v7?","acceptedAnswer":{"@type":"Answer","text":"v4 is 122 purely random bits: no structure, no ordering, nothing leaked. v7 embeds a 48-bit millisecond Unix timestamp in the leading bits, followed by random bits, so v7 values sort in creation order. That ordering gives v7 better B-tree insert locality, which is why it is increasingly preferred for database primary keys, while v4 remains ideal for opaque tokens such as API keys and request IDs. v7 also reveals creation time by design."}},{"@type":"Question","name":"Can I generate many UUIDs at once?","acceptedAnswer":{"@type":"Answer","text":"Yes, in one line everywhere: Array.from with length 10 mapping to crypto.randomUUID() in JavaScript, a list comprehension over uuid.uuid4() in Python, or SELECT gen_random_uuid() FROM generate_series(1, N) in PostgreSQL. For a no-code option, the DevToolsHub UUID Generator produces bulk lists with one click, entirely in the browser."}}]}`}}
        />

        <div className="border-t border-[#334155] pt-6 mt-8">
          <p className="text-xs text-[#64748b]">
            <strong>Related Tools:</strong>{" "}
            <a href="/tools/uuid-generator" className="text-[#3b82f6] hover:text-blue-300">UUID Generator</a>
            {" · "}
            <a href="/tools/json-formatter" className="text-[#3b82f6] hover:text-blue-300">JSON Formatter</a>
            {" · "}
            <a href="/tools/base64" className="text-[#3b82f6] hover:text-blue-300">Base64 Encoder / Decoder</a>
          </p>
        </div>
      </div>
    </article>
  );
}
