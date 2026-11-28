import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/invalid-base64-fix" },
  title: "Why Is My Base64 String Invalid? 5 Real Causes and Fixes | DevToolsHub",
  description:
    "Base64 decode failing? Fix the five most common causes: missing padding, URL-safe characters, whitespace, data URL prefixes, and wrong character encoding.",
  openGraph: {
    url: "/blog/invalid-base64-fix",
    title: "Why Is My Base64 String Invalid? 5 Real Causes and Fixes",
    description:
      "Base64 decode failing? Fix the five most common causes: missing padding, URL-safe characters, whitespace, data URL prefixes, and wrong character encoding.",
    type: "article",
  },
};

export default function InvalidBase64Fix() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <div className="mb-4">
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white">
            Troubleshooting
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
          Why Is My Base64 String Invalid? 5 Real Causes and Fixes
        </h1>
        <div className="flex items-center gap-3 text-sm text-[#64748b]">
          <span>November 28, 2026</span>
          <span className="w-1 h-1 rounded-full bg-[#475569]"></span>
          <span>8 min read</span>
        </div>
      </div>

      <div className="prose-content space-y-6 text-[#cbd5e1] leading-relaxed">
        <p>
          You paste a Base64 string into your decoder, hit enter, and get{" "}
          <code>InvalidCharacterError</code> in JavaScript or{" "}
          <code>binascii.Error</code> in Python. Annoyingly, the string{" "}
          <em>looks</em> perfectly fine — just letters, numbers, maybe an equals
          sign. The problem is almost never exotic: in practice, broken Base64
          comes down to five specific causes, and each one has a one-line fix.
        </p>

        <p>
          This guide covers all five — missing padding, URL-safe characters,
          embedded whitespace, data URL prefixes, and character encoding
          mismatches — with copy-paste repair code for JavaScript and Python, plus
          a decoder error cheat sheet at the end.
        </p>

        <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-4">
          <p className="text-xs text-[#94a3b8] mb-1">💡 Quick Try</p>
          <p className="text-sm">
            Not sure which problem your string has? Paste it into our free{" "}
            <a href="/tools/base64" className="text-[#3b82f6] hover:text-blue-300">
              Base64 Encoder / Decoder
            </a>{" "}
            — it runs entirely in your browser, handles padding and URL-safe
            variants automatically, and tells you exactly what was wrong.
          </p>
        </div>

        <h2>Base64 in 30 Seconds</h2>
        <p>
          Base64 encodes every <strong>3 bytes of binary data into 4
          characters</strong>, using an alphabet of <code>A–Z</code>,{" "}
          <code>a–z</code>, <code>0–9</code>, <code>+</code>, and <code>/</code>.
          Because input rarely divides evenly into 3-byte groups, the last chunk
          is padded with one or two <code>=</code> characters so the total length
          is always a multiple of 4. That rule —{" "}
          <strong>length must be a multiple of 4</strong> — is the first thing to
          check on any failing string, and the strict alphabet is the second:
          anything outside those 65 characters (spaces, newlines,{" "}
          <code>-</code>, <code>_</code>) is invalid to a strict decoder.
        </p>

        <h2>Cause 1: Missing Padding</h2>
        <p>
          The most common offender. Systems that strip <code>=</code> for compact
          storage (some JWT libraries, URL shorteners, certain S3 tools) hand you
          a string of length 42 or 171 — not a multiple of 4 — and strict
          decoders refuse it. The fix is to pad the length up to the next
          multiple of 4:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`// JavaScript: restore missing padding
function padBase64(str) {
  return str.padEnd(str.length + (4 - (str.length % 4)) % 4, '=');
}

atob(padBase64('aGVsbG8'));  // works even without the trailing '='`}</code></pre>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`# Python: add_padding via the modulo dance
def pad_b64(s: str) -> str:
    return s + "=" * (-len(s) % 4)

import base64
base64.b64decode(pad_b64("aGVsbG8"))  # b'hello'`}</code></pre>
        <p>
          The expression <code>-len(s) % 4</code> is a neat Python idiom: it
          yields exactly the number of <code>=</code> characters needed (0, 1, or
          2). Note that padding is technically optional information — many
          decoders accept unpadded input — but strict ones like{" "}
          <code>atob()</code> and Python&apos;s <code>validate=True</code> mode
          will not, so normalizing before decode is the safe habit.
        </p>

        <h2>Cause 2: URL-Safe Characters (- and _)</h2>
        <p>
          Standard Base64 uses <code>+</code> and <code>/</code> — both awkward
          inside URLs and filenames (<code>/</code> is a path separator,{" "}
          <code>+</code> decodes to a space in query strings). The URL-safe
          variant replaces them with <code>-</code> and <code>_</code>. You will
          see it in <strong>JWTs</strong> (every segment of{" "}
          <code>eyJhbGci..._...</code>), OAuth tokens, and file names. Feed a
          URL-safe string to a strict standard decoder and it throws on the very
          first <code>-</code>. Convert the alphabet back before decoding:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`// JavaScript: URL-safe -> standard, then pad
function fromUrlSafe(str) {
  const standard = str.replace(/-/g, '+').replace(/_/g, '/');
  return padBase64(standard);   // from Cause 1
}

// Decode the middle segment of a JWT
const payload = JSON.parse(atob(fromUrlSafe(jwt.split('.')[1])));`}</code></pre>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`# Python: urlsafe_b64decode does the mapping for you
import base64, json
payload = json.loads(base64.urlsafe_b64decode(
    jwt.split('.')[1] + "=" * (-len(jwt.split('.')[1]) % 4)
))`}</code></pre>
        <p>
          This is exactly what our{" "}
          <a href="/tools/jwt-decoder" className="text-[#3b82f6] hover:text-blue-300">
            JWT Decoder
          </a>{" "}
          handles behind the scenes — paste a token and both URL-safe decoding
          and padding repair happen automatically.
        </p>

        <h2>Cause 3: Whitespace in the Middle</h2>
        <p>
          Email MIME lines wrap at 76 characters, PEM certificates wrap at 64,
          and copied text from terminals or PDFs picks up stray newlines and
          spaces. Every one of those characters is outside the Base64 alphabet,
          so a strict decoder dies mid-string even though a human sees nothing
          wrong. The fix is to strip all whitespace before decoding:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`// JavaScript: remove all whitespace anywhere in the string
const clean = raw.replace(/\\s+/g, '');
const decoded = atob(clean);   // now safe

// \\s matches spaces, tabs, newlines (\\n, \\r) and more`}</code></pre>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`# Python: join all lines, then strip the rest
import re
clean = re.sub(r"\\s+", "", raw)
base64.b64decode(clean, validate=True)   # strict mode passes now`}</code></pre>
        <p>
          Beware of a related trap: <strong>trailing NUL bytes</strong>. Some
          tools append <code>\\x00</code> when slicing buffers; whitespace
          stripping will not remove those, and you will still get a validation
          error. If cleaning whitespace does not fix it, inspect the string&apos;s
          raw bytes (length parity against the expected 4-multiple is a quick
          tell).
        </p>

        <h2>Cause 4: A data: URL Prefix</h2>
        <p>
          Copying an embedded image from HTML or CSS hands you something that
          starts with <code>data:image/png;base64,</code> — the{" "}
          <a href="/tools/url-encoder" className="text-[#3b82f6] hover:text-blue-300">
            URL encoding rules
          </a>{" "}
          for data URLs mean the prefix itself is metadata, not payload. Feeding
          the whole thing to a decoder fails immediately on the colon. Strip
          everything up to and including the comma first:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`// JavaScript: peel off the data URL header
function stripDataUrl(input) {
  const idx = input.indexOf(',');
  return idx !== -1 ? input.slice(idx + 1) : input;
}

atob(stripDataUrl('data:image/png;base64,iVBORw0KGgo...'))  // clean payload`}</code></pre>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`# Python: split on the comma, keep the payload
payload = data_url.split(",", 1)[1] if "," in data_url else data_url
base64.b64decode(payload)`}</code></pre>
        <p>
          Bonus: the part before the comma tells you the MIME type (
          <code>image/png</code>, <code>application/pdf</code>) — save it if you
          plan to write the decoded bytes to a file with the right extension.
        </p>

        <h2>Cause 5: Character Encoding Mismatch</h2>
        <p>
          Sometimes the string <em>decodes fine</em> but the output is mojibake —{" "}
          <code>ä½ å¥½</code> instead of <code>你好</code>. This is not a Base64
          problem at all: Base64 transports raw bytes, and{" "}
          <strong>those bytes must be decoded with the same character encoding
          they were encoded from</strong>. The classic failure is one side using
          UTF-8 and the other treating bytes as Latin-1:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`// JavaScript: atob returns a 'binary string' (one char per byte)
// Decode it as UTF-8 explicitly, or multibyte text garbles:
const bin = atob('5L2g5aW9');                    // bytes for UTF-8 你好
const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
const text = new TextDecoder('utf-8').decode(bytes);
console.log(text);                               // '你好' — correct

// Wrong: treating the binary string as Latin-1
console.log(bin);                                // 'ä½ å¥½' — mojibake

// Encoding TO Base64 with non-Latin1 text needs the same care:
btoa(String.fromCharCode(...new TextEncoder().encode('你好')));`}</code></pre>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`# Python: decode bytes with the matching encoding
import base64
raw = base64.b64decode('5L2g5aW9')
print(raw.decode('utf-8'))    # 你好 — matches how it was encoded

print(raw.decode('latin-1'))  # ä½ å¥½ — wrong encoding, garbage`}</code></pre>
        <p>
          Rule of thumb: <strong>UTF-8 everywhere</strong>. If a partner system
          insists on Latin-1, encode from that encoding explicitly on both ends —
          never let the default assumption decide.
        </p>

        <h2>Decoder Error Cheat Sheet</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[#1e293b]">
                <th className="text-left p-3 border border-[#334155] font-medium text-white">Error</th>
                <th className="text-left p-3 border border-[#334155] font-medium text-[#3b82f6]">Language</th>
                <th className="text-left p-3 border border-[#334155] font-medium text-[#22d3ee]">Likely Cause → Fix</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-3 border border-[#334155] font-medium">InvalidCharacterError</td>
                <td className="p-3 border border-[#334155]">JavaScript (atob / btoa)</td>
                <td className="p-3 border border-[#334155]">Bad chars, missing padding, or prefix → Causes 1–4</td>
              </tr>
              <tr>
                <td className="p-3 border border-[#334155] font-medium">binascii.Error: Invalid base64-encoded string</td>
                <td className="p-3 border border-[#334155]">Python (b64decode)</td>
                <td className="p-3 border border-[#334155]">Wrong length or bad chars → pad and strip</td>
              </tr>
              <tr>
                <td className="p-3 border border-[#334155] font-medium">binascii.Error: Invalid character</td>
                <td className="p-3 border border-[#334155]">Python (validate=True)</td>
                <td className="p-3 border border-[#334155]">Whitespace, URL-safe chars, or NUL → Causes 2–3</td>
              </tr>
              <tr>
                <td className="p-3 border border-[#334155] font-medium">Incorrect padding</td>
                <td className="p-3 border border-[#334155]">Python</td>
                <td className="p-3 border border-[#334155]">Length not multiple of 4 → Cause 1</td>
              </tr>
              <tr>
                <td className="p-3 border border-[#334155] font-medium">Mojibake (decodes, but garbage text)</td>
                <td className="p-3 border border-[#334155]">Any</td>
                <td className="p-3 border border-[#334155]">Encoding mismatch → Cause 5</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Debugging Strategy That Always Works</h2>
        <p>
          When you cannot tell which of the five it is, normalize everything at
          once — strip whitespace, strip the data URL prefix, translate the
          URL-safe alphabet, and restore padding. A string that survives all four
          steps and still fails is genuinely corrupt, not merely
          mangled in transit:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`// JavaScript: universal repair before atob()
function sanitizeBase64(input) {
  let s = input.trim();
  const comma = s.indexOf(',');              // drop data: URL prefix
  if (s.startsWith('data:') && comma !== -1) s = s.slice(comma + 1);
  s = s.replace(/\\s+/g, '');                 // remove all whitespace
  s = s.replace(/-/g, '+').replace(/_/g, '/'); // URL-safe -> standard
  return s.padEnd(s.length + (4 - (s.length % 4)) % 4, '=');
}

atob(sanitizeBase64(broken));`}</code></pre>

        <h2 className="text-2xl font-bold text-white mt-10 mb-4">
          Common Mistakes &amp; How to Avoid Them
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Assuming the string is corrupt when it is just non-standard.</strong>{" "}
            URL-safe or unpadded Base64 is valid data in a different dialect —
            translate and pad before declaring it broken.
          </li>
          <li>
            <strong>Stripping whitespace only at the ends.</strong>{" "}
            <code>.trim()</code> misses the MIME line breaks buried mid-string
            that actually break decoding. Remove whitespace{" "}
            <em>everywhere</em> with <code>/\\s+/g</code>.
          </li>
          <li>
            <strong>Double-encoding by accident.</strong> If your decoded output
            still looks like Base64 (<code>U29tZXRoaW5n...</code>), the payload
            was encoded twice — decode again rather than debugging garbage.
          </li>
          <li>
            <strong>Using btoa() on Unicode text directly.</strong>{" "}
            <code>btoa(&apos;你好&apos;)</code> throws InvalidCharacterError
            because btoa only accepts Latin-1. Always route through{" "}
            <code>TextEncoder</code> first.
          </li>
          <li>
            <strong>Confusing a JSON payload with the encoding problem.</strong>{" "}
            If the decoded bytes are valid Base64 output but unparseable as JSON,
            check for a UTF-8 BOM or a stray prefix — the Base64 layer did its
            job correctly.
          </li>
        </ul>

        <section className="mt-10 pt-8 border-t border-[#334155]">
          <h2 className="text-2xl font-bold text-white mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>How do I fix InvalidCharacterError in JavaScript?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                The error means atob() or btoa() received a character outside the
                Base64 alphabet. In order: strip a data URL prefix if present,
                remove all whitespace, translate URL-safe <code>-</code> and{" "}
                <code>_</code> to <code>+</code> and <code>/</code>, and pad the
                length to a multiple of 4. If you are encoding rather than
                decoding, the usual culprit is non-Latin1 text passed straight
                into btoa() — encode with TextEncoder first.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Does Base64 padding matter?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Technically the <code>=</code> characters are redundant — the byte
                count is derivable from the data characters alone, which is why
                JWTs and many APIs omit them. But strict decoders (atob,
                b64decode with validate=True) require the total length to be a
                multiple of 4 and reject unpadded input. The safe habit: normalize
                padding yourself before decoding, and only omit padding when the
                protocol you are targeting explicitly allows it.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Why does decoded Base64 show weird characters?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                The decode succeeded — the output is being interpreted with the
                wrong character encoding. Base64 transports raw bytes; seeing{" "}
                <code>ä½ å¥½</code> instead of <code>你好</code> means UTF-8 bytes
                are being read as Latin-1 (or vice versa). Decode the resulting
                bytes explicitly as UTF-8 — in JavaScript with{" "}
                <code>new TextDecoder(&quot;utf-8&quot;)</code> on a Uint8Array,
                in Python with <code>raw.decode(&quot;utf-8&quot;)</code>.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Is URL-safe Base64 still valid Base64?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Yes — it is a standardized variant (RFC 4648 section 5) that swaps{" "}
                <code>+</code> for <code>-</code> and <code>/</code> for{" "}
                <code>_</code> so the string survives URLs, path segments, and
                filenames unchanged. It encodes the exact same bytes; only the
                alphabet differs. Strict standard-alphabet decoders will reject it
                though, so translate the two characters back (and pad) before
                using such a decoder.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Can I decode Base64 locally without uploading?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Yes. Our{" "}
                <a href="/tools/base64" className="text-[#3b82f6] hover:text-blue-300">
                  Base64 Encoder / Decoder
                </a>{" "}
                runs entirely in your browser with JavaScript — the string never
                leaves your machine, so it is safe for tokens, API keys, and
                proprietary payloads. The same is true of our{" "}
                <a href="/tools/jwt-decoder" className="text-[#3b82f6] hover:text-blue-300">
                  JWT Decoder
                </a>{" "}
                and{" "}
                <a href="/tools/url-encoder" className="text-[#3b82f6] hover:text-blue-300">
                  URL Encoder / Decoder
                </a>
                : all client-side, all instant, nothing logged.
              </div>
            </details>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{__html: '{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"How do I fix InvalidCharacterError in JavaScript?","acceptedAnswer":{"@type":"Answer","text":"The error means atob or btoa received a character outside the Base64 alphabet. In order: strip a data URL prefix if present, remove all whitespace, translate URL-safe minus and underscore to plus and slash, and pad the length to a multiple of 4. If you are encoding rather than decoding, the usual culprit is non-Latin1 text passed straight into btoa, so encode with TextEncoder first."}},{"@type":"Question","name":"Does Base64 padding matter?","acceptedAnswer":{"@type":"Answer","text":"Technically the equals characters are redundant because the byte count is derivable from the data characters alone, which is why JWTs and many APIs omit them. But strict decoders such as atob and b64decode with validate=True require the total length to be a multiple of 4 and reject unpadded input. The safe habit is to normalize padding yourself before decoding."}},{"@type":"Question","name":"Why does decoded Base64 show weird characters?","acceptedAnswer":{"@type":"Answer","text":"The decode succeeded and the output is being interpreted with the wrong character encoding. Base64 transports raw bytes, so seeing mojibake instead of Chinese text means UTF-8 bytes are being read as Latin-1 or vice versa. Decode the resulting bytes explicitly as UTF-8, using TextDecoder in JavaScript or raw.decode utf-8 in Python."}},{"@type":"Question","name":"Is URL-safe Base64 still valid Base64?","acceptedAnswer":{"@type":"Answer","text":"Yes. It is a standardized variant defined in RFC 4648 section 5 that swaps plus for minus and slash for underscore so the string survives URLs, path segments, and filenames unchanged. It encodes the exact same bytes, only the alphabet differs. Strict standard-alphabet decoders will reject it, so translate the two characters back and pad before using such a decoder."}},{"@type":"Question","name":"Can I decode Base64 locally without uploading?","acceptedAnswer":{"@type":"Answer","text":"Yes. The DevToolsHub Base64 Encoder and Decoder runs entirely in your browser with JavaScript, so the string never leaves your machine, which makes it safe for tokens, API keys, and proprietary payloads. The JWT Decoder and URL Encoder are also fully client-side: nothing is uploaded, stored, or logged."}}]}'}} 
        />

        <div className="border-t border-[#334155] pt-6 mt-8">
          <p className="text-xs text-[#64748b]">
            <strong>Related Tools:</strong>{" "}
            <a href="/tools/base64" className="text-[#3b82f6] hover:text-blue-300">Base64 Encoder / Decoder</a>
            {" · "}
            <a href="/tools/url-encoder" className="text-[#3b82f6] hover:text-blue-300">URL Encoder / Decoder</a>
            {" · "}
            <a href="/tools/jwt-decoder" className="text-[#3b82f6] hover:text-blue-300">JWT Decoder</a>
          </p>
        </div>
      </div>
    </article>
  );
}
