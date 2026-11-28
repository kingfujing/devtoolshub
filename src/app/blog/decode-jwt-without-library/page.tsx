import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/decode-jwt-without-library" },
  title: "How to Decode a JWT Without a Library (JavaScript, Python, cURL) | DevToolsHub",
  description:
    "Decode a JWT manually in JavaScript, Python or the terminal: split header and payload, handle base64url padding, and inspect claims without installing anything.",
  openGraph: {
    url: "/blog/decode-jwt-without-library",
    title: "How to Decode a JWT Without a Library (JavaScript, Python, cURL)",
    description:
      "Decode a JWT manually in JavaScript, Python or the terminal: split header and payload, handle base64url padding, and inspect claims without installing anything.",
    type: "article",
  },
};

export default function DecodeJwtWithoutLibrary() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <div className="mb-4">
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
            Tutorial
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
          How to Decode a JWT Without a Library (JavaScript, Python, cURL)
        </h1>
        <div className="flex items-center gap-3 text-sm text-[#64748b]">
          <span>November 28, 2026</span>
          <span className="w-1 h-1 rounded-full bg-[#475569]"></span>
          <span>9 min read</span>
        </div>
      </div>

      <div className="prose-content space-y-6 text-[#cbd5e1] leading-relaxed">
        <p>
          A JSON Web Token looks like encrypted gibberish, but it is not encrypted at
          all — it is three chunks of <strong>base64url-encoded JSON</strong> glued
          together with dots. That means you can decode and read any JWT with the
          tools you already have: <code>atob()</code> in the browser,{" "}
          <code>base64</code> in Python, or a one-liner in your terminal. No{" "}
          <code>jsonwebtoken</code>, no <code>PyJWT</code>, no npm install. This is
          exactly what you want when you are debugging an auth flow: which claims did
          the server actually issue? When does this token expire? Is my user ID even
          in there?
        </p>

        <p>
          In this guide you will learn the token structure, the one encoding quirk
          that breaks naive decoding attempts (base64url padding), working code for
          JavaScript, Python, and the shell, how to read the standard claims, and —
          critically — why <strong>decoding is not verifying</strong>, and what that
          distinction means for your code.
        </p>

        <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-4">
          <p className="text-xs text-[#94a3b8] mb-1">💡 Quick Try</p>
          <p className="text-sm">
            Paste a token into our free{" "}
            <a href="/tools/jwt-decoder" className="text-[#3b82f6] hover:text-blue-300">
              JWT Decoder
            </a>{" "}
            to see the decoded header and payload instantly — it runs entirely in your
            browser and never sends your token anywhere. Need plain base64 work too?
            The{" "}
            <a href="/tools/base64" className="text-[#3b82f6] hover:text-blue-300">
              Base64 Encoder / Decoder
            </a>{" "}
            handles standard and URL-safe variants.
          </p>
        </div>

        <h2>The Three-Part Structure of a JWT</h2>
        <p>
          Every JWT is three base64url segments joined by dots:{" "}
          <code>header.payload.signature</code>. Only the first two are JSON — the
          signature is raw binary that happens to be base64url-encoded:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NSIsIm5hbWUiOiJBZGEiLCJpYXQiOjE3NjQyODgwMDB9signature

Decoded:
  part 1 (header)  {"alg":"HS256","typ":"JWT"}     <- signing algorithm
  part 2 (payload) {"sub":"12345","name":"Ada","iat":1764288000}  <- the claims
  part 3 (signature) raw HMAC bytes, not JSON`}</code></pre>
        <p>
          The header tells you the algorithm (<code>alg</code>) and usually the token
          type (<code>typ</code>). The payload — called the &quot;claims set&quot; —
          carries the actual data: user identity, scopes, issuance time, expiry. The
          signature proves the token was issued by whoever holds the signing key and
          that neither of the first two parts has been modified since. Because the
          first two parts are plain encoded JSON, anyone who receives the token can
          read everything in them. Never put secrets — passwords, API keys, PANs —
          inside a JWT payload.
        </p>

        <h2>base64url vs Standard base64: The Padding Problem</h2>
        <p>
          JWTs use <strong>base64url</strong> (RFC 4648 §5), a URL-safe variant of
          standard base64 with two differences: <code>+</code> becomes <code>-</code>
          , <code>/</code> becomes <code>_</code>, and — the part that bites
          everyone — <strong>the <code>=</code> padding characters are stripped</strong>.
          Standard decoders expect input whose length is a multiple of 4, so a
          segment straight out of a JWT will often fail or silently truncate:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`Standard base64:  "Hello" -> SGVsbG8=
base64url:        "Hello" -> SGVsbG8      (padding = removed)
URL-safe:         + becomes -, / becomes _

Segment lengths from a real token:
  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9  (36 chars -> needs 0 padding)
  eyJzdWIiOiIxMjM0NSJ9                  (20 chars -> needs 0 padding)
  eyJzdWIiOiIxMjM0                      (18 chars -> needs 2 ==)`}</code></pre>
        <p>
          The fix is always the same: translate the URL-safe characters back to the
          standard alphabet, then re-add the stripped padding before decoding. Every
          recipe below does exactly this. JavaScript rounds the length up to a
          multiple of 4 with <code>padEnd</code>; Python lets{" "}
          <code>urlsafe_b64decode</code> do it with explicit <code>=</code>{" "}
          characters appended.
        </p>

        <h2>Decode a JWT in JavaScript</h2>
        <p>
          In the browser, <code>atob()</code> decodes standard base64 into a binary
          string. Wrap it with the two-step base64url normalization and parse the
          result as JSON:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`function decodeJwtPart(part) {
  // 1. base64url -> standard base64 alphabet
  const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
  // 2. restore the stripped '=' padding
  const padded = b64.padEnd(b64.length + ((4 - (b64.length % 4)) % 4), "=");
  // 3. decode and parse
  return JSON.parse(atob(padded));
}

function decodeJwt(token) {
  const [header, payload, signature] = token.split(".");
  return {
    header: decodeJwtPart(header),
    payload: decodeJwtPart(payload),
    signature, // keep raw; not JSON
  };
}

const decoded = decodeJwt("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc");
console.log(decoded.payload);   // { sub: "1" }`}</code></pre>
        <p>
          In Node.js 8+, you can skip the padding dance entirely because{" "}
          <code>Buffer.from(str, &quot;base64url&quot;)</code> accepts unpadded
          base64url directly: <code>JSON.parse(Buffer.from(part, &quot;base64url&quot;).toString(&quot;utf8&quot;))</code>.
          In the browser <code>atob()</code> is your only built-in option, so keep
          the helper. One more gotcha: <code>atob()</code> throws an{" "}
          <code>InvalidCharacterError</code> on input with wrong padding, which is
          precisely why step 2 exists.
        </p>

        <h2>Decode a JWT in Python</h2>
        <p>
          Python&apos;s <code>base64.urlsafe_b64decode()</code> already handles the
          character translation (<code>-</code> to <code>+</code>, <code>_</code> to{" "}
          <code>/</code>) — the only thing it will not do is invent missing padding.
          Add it yourself:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`import base64
import json

def decode_jwt(token: str) -> dict:
    header_b64, payload_b64, signature_b64 = token.split(".")
    def part(seg: str) -> dict:
        # urlsafe_b64decode needs padding to a multiple of 4
        padded = seg + "=" * (-len(seg) % 4)
        return json.loads(base64.urlsafe_b64decode(padded))
    return {
        "header": part(header_b64),
        "payload": part(payload_b64),
    }

token = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NSIsIm5hbWUiOiJBZGEifQ.sig"
print(decode_jwt(token)["payload"])
# {'sub': '12345', 'name': 'Ada'}`}</code></pre>
        <p>
          The expression <code>"=" * (-len(seg) % 4)</code> is the idiomatic
          Python padding trick: <code>-len(seg) % 4</code> is 0 when the length is
          already a multiple of 4, otherwise it is the exact number of <code>=</code>{" "}
          characters needed. Note that segments must be <code>str</code>, not
          <code>bytes</code>, for this particular call — if your token came from a
          byte source, decode it to text first.
        </p>

        <h2>Decode a JWT in the Terminal</h2>
        <p>
          For a quick inspection without touching a REPL, <code>tr</code> translates
          the URL-safe alphabet and <code>base64 -d</code> decodes. GNU coreutils{" "}
          <code>base64</code> tolerates missing padding with <code>-d</code> on most
          distros; macOS users should add <code>python3</code> for the payload:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`TOKEN="eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NSJ9.abc"

# Header (part 1)
echo "$TOKEN" | cut -d. -f1 | tr '_-' '/+' | base64 -d 2>/dev/null; echo
# {"alg":"HS256","typ":"JWT"}

# Payload (part 2)
echo "$TOKEN" | cut -d. -f2 | tr '_-' '/+' | base64 -d 2>/dev/null; echo
# {"sub":"12345"}

# Portable version that adds padding explicitly (works on macOS):
echo "$TOKEN" | cut -d. -f2 | tr '_-' '/+' | python3 -c \\
  "import sys,base64,json; s=sys.stdin.read().strip(); \\
   print(json.dumps(json.loads(base64.urlsafe_b64decode(s + '=' * (-len(s) % 4)))))"`}</code></pre>
        <p>
          If <code>base64 -d</code> errors with <em>invalid input</em> on macOS, it
          is the missing padding — that is what the <code>python3</code> fallback
          solves. Some systems also ship <code>openssl base64 -d -A</code>, which is
          strict about padding and needs the <code>=</code> characters appended by
          hand. When you just want the answer with zero fuss, paste the token into
          the{" "}
          <a href="/tools/jwt-decoder" className="text-[#3b82f6] hover:text-blue-300">
            JWT Decoder
          </a>
          , which decodes both JSON parts and pretty-prints the claims.
        </p>

        <h2>Reading the Standard Claims: exp, iat, iss, sub</h2>
        <p>
          The JWT spec (RFC 7519) defines a small set of registered claims that
          almost every auth system uses. Once decoded, you can answer most debugging
          questions from five fields:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`{
  "sub": "user_98123",      // subject: the user or entity this token is about
  "iss": "https://auth.example.com",  // issuer: who created and signed it
  "aud": "api.example.com", // audience: which service should accept it
  "iat": 1764288000,        // issued at: Unix seconds
  "exp": 1764291600,        // expiration: Unix seconds
  "scope": "read:items"     // custom claim: permissions
}`}</code></pre>
        <p>
          <code>exp</code> and <code>iat</code> are <strong>Unix timestamps in
          seconds</strong> — a quick expiry check in JavaScript is{" "}
          <code>payload.exp * 1000 &gt; Date.now()</code>, and in Python{" "}
          <code>payload[&quot;exp&quot;] &gt; time.time()</code>. If a token is being
          rejected, compare <code>iss</code> against what your server expects and
          check whether <code>aud</code> matches the consuming service — issuer and
          audience mismatches are the second most common rejection cause after
          expiry. Clock skew between machines can also flip a valid token to expired
          for a few seconds, which is why libraries accept a small <code>leeway</code>.
        </p>

        <h2>Decoding Is Not Verifying (and Why It Matters)</h2>
        <p>
          Everything in this guide reads the token. None of it <strong>proves</strong>{" "}
          the token is authentic. The signature is an HMAC or RSA/ECDSA computation
          over the first two parts using a secret or public key, and until you
          recompute and compare it, an attacker could have swapped the payload,{" "}
          <code>alg</code> header, or <code>exp</code> claim freely. The classic
          exploit pattern: take a valid token, change the payload to say{" "}
          <code>{"{\"sub\": \"admin\"}"}</code>, and hand it to a server that decodes
          without verifying — it will happily trust the forged claims.
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`// Decoding (reading): safe anywhere, proves nothing
const payload = decodeJwt(token).payload;

// Verifying (trusting): requires the key and a constant-time comparison
// - HMAC (HS256): server secret, e.g. with the jsonwebtoken library
// - RS256/ES256: public key from the issuer's JWKS endpoint
// Only enforce authorization AFTER verification succeeds.`}</code></pre>
        <p>
          The rule is simple: <strong>decode for debugging, verify for
          authorization</strong>. Manual decoding is perfect for development,
          logging, and inspecting tokens you already hold. But server-side request
          handling must verify the signature with the correct key and algorithm
          (using a vetted library — hand-rolling signature comparison invites timing
          attacks), check <code>exp</code>, and validate <code>iss</code> and{" "}
          <code>aud</code> before trusting a single claim.
        </p>

        <h2 className="text-2xl font-bold text-white mt-10 mb-4">
          Common Mistakes &amp; How to Avoid Them
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Using standard base64 decoding on JWT segments.</strong> The
            payload fails or returns mojibake because JWTs strip the <code>=</code>{" "}
            padding and swap <code>+/</code> for <code>-_</code>. Normalize the
            alphabet and restore padding first — every recipe above shows the two
            steps.
          </li>
          <li>
            <strong>Treating decoding as authentication.</strong> A decoded token is
            not a trusted token. Authorization decisions must wait until the
            signature, <code>exp</code>, <code>iss</code>, and <code>aud</code> have
            been verified server-side with the proper key.
          </li>
          <li>
            <strong>Trying to JSON.parse the signature.</strong> The third segment is
            raw binary, not JSON — parsing it throws. Only the first two parts are
            JSON; pass the signature through unchanged.
          </li>
          <li>
            <strong>Putting sensitive data in the payload.</strong> Anyone with the
            token can read it — decoding requires zero secrets. Store an opaque user
            ID in <code>sub</code> and keep credentials out of JWTs entirely.
          </li>
          <li>
            <strong>Comparing exp in the wrong unit.</strong> The <code>exp</code>{" "}
            claim is in <strong>seconds</strong>, while JavaScript&apos;s{" "}
            <code>Date.now()</code> is milliseconds. Multiply by 1000 before
            comparing, or your valid tokens will always look expired.
          </li>
        </ul>

        <section className="mt-10 pt-8 border-t border-[#334155]">
          <h2 className="text-2xl font-bold text-white mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Does decoding a JWT verify its signature?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                No. Decoding just reverses the base64url encoding and shows you the
                JSON inside. Verification recomputes the signature over the header
                and payload using the signing key and compares it to the third
                segment. Anyone can decode any token; only a holder of the key can
                produce a token whose signature checks out. Decode for debugging,
                verify before enforcing authorization.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Is it safe to paste my JWT into an online decoder?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                It depends on where decoding happens. Our{" "}
                <a href="/tools/jwt-decoder" className="text-[#3b82f6] hover:text-blue-300">JWT Decoder</a>{" "}
                runs entirely in your browser: the token never leaves your machine,
                which you can confirm in the network tab. As a general habit, assume
                tokens pasted into any server-side tool are compromised and revoke
                or let them expire. For production secrets, decode locally with the
                snippets in this article instead.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Why is base64 decode failing on JWT parts?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Almost always padding. JWTs strip the trailing = characters, so
                segment length is rarely a multiple of 4, and standard decoders
                reject or truncate such input. Translate - to + and _ to /, append
                enough = to reach a multiple of 4 (in JS: padEnd with (4 - length
                modulo 4) modulo 4; in Python: seg + &quot;=&quot; times
                (-len(seg) modulo 4)), then decode.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Where is the password stored in a JWT?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Nowhere, and it should stay that way. A JWT payload is base64url
                encoded, not encrypted, so anyone who holds the token can read every
                claim. Passwords, keys, and card numbers must never go into a JWT.
                If you need confidentiality, use JWE (encrypted JWTs) or keep
                sensitive data server-side and reference it by an opaque ID in the
                sub claim.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>How do I check if a JWT is expired?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Decode the payload and compare the exp claim to the current time.
                exp is Unix seconds: in JavaScript, payload.exp * 1000 &gt; Date.now()
                means still valid; in Python, payload.get(&quot;exp&quot;, 0) &gt;
                time.time(). Add a small leeway (30 to 60 seconds) to tolerate clock
                skew. A token without an exp claim never expires by itself, which
                most systems treat as a red flag rather than a feature.
              </div>
            </details>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{__html: `{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Does decoding a JWT verify its signature?","acceptedAnswer":{"@type":"Answer","text":"No. Decoding just reverses the base64url encoding and shows you the JSON inside. Verification recomputes the signature over the header and payload using the signing key and compares it to the third segment. Anyone can decode any token; only a holder of the key can produce a token whose signature checks out. Decode for debugging, verify before enforcing authorization."}},{"@type":"Question","name":"Is it safe to paste my JWT into an online decoder?","acceptedAnswer":{"@type":"Answer","text":"It depends on where decoding happens. Our JWT Decoder runs entirely in your browser: the token never leaves your machine, which you can confirm in the network tab. As a general habit, assume tokens pasted into any server-side tool are compromised and revoke or let them expire. For production secrets, decode locally with code instead."}},{"@type":"Question","name":"Why is base64 decode failing on JWT parts?","acceptedAnswer":{"@type":"Answer","text":"Almost always padding. JWTs strip the trailing = characters, so segment length is rarely a multiple of 4, and standard decoders reject or truncate such input. Translate - to + and _ to /, append enough = to reach a multiple of 4, then decode."}},{"@type":"Question","name":"Where is the password stored in a JWT?","acceptedAnswer":{"@type":"Answer","text":"Nowhere, and it should stay that way. A JWT payload is base64url encoded, not encrypted, so anyone who holds the token can read every claim. Passwords, keys, and card numbers must never go into a JWT. If you need confidentiality, use JWE (encrypted JWTs) or keep sensitive data server-side and reference it by an opaque ID in the sub claim."}},{"@type":"Question","name":"How do I check if a JWT is expired?","acceptedAnswer":{"@type":"Answer","text":"Decode the payload and compare the exp claim to the current time. exp is Unix seconds: in JavaScript, payload.exp times 1000 greater than Date.now() means still valid; in Python, payload exp greater than time.time(). Add a small leeway of 30 to 60 seconds to tolerate clock skew. A token without an exp claim never expires by itself, which most systems treat as a red flag rather than a feature."}}]}`}}
        />

        <div className="border-t border-[#334155] pt-6 mt-8">
          <p className="text-xs text-[#64748b]">
            <strong>Related Tools:</strong>{" "}
            <a href="/tools/jwt-decoder" className="text-[#3b82f6] hover:text-blue-300">JWT Decoder</a>
            {" · "}
            <a href="/tools/base64" className="text-[#3b82f6] hover:text-blue-300">Base64 Encoder / Decoder</a>
            {" · "}
            <a href="/tools/json-formatter" className="text-[#3b82f6] hover:text-blue-300">JSON Formatter</a>
          </p>
        </div>
      </div>
    </article>
  );
}
