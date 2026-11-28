import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/format-json-python" },
  title: "How to Format JSON in Python (and Fix Common Errors) | DevToolsHub",
  description:
    "Learn how to format JSON in Python with json.dumps and json.tool, fix the most common JSON errors like Expecting property name, and validate JSON in your browser.",
  openGraph: {
    url: "/blog/format-json-python",
    title: "How to Format JSON in Python (and Fix Common Errors)",
    description:
      "Learn how to format JSON in Python with json.dumps and json.tool, fix the most common JSON errors like Expecting property name, and validate JSON in your browser.",
    type: "article",
  },
};

export default function FormatJsonPython() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <div className="mb-4">
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
            Tutorial
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
          How to Format JSON in Python (and Fix Common Errors)
        </h1>
        <div className="flex items-center gap-3 text-sm text-[#64748b]">
          <span>November 28, 2026</span>
          <span className="w-1 h-1 rounded-full bg-[#475569]"></span>
          <span>8 min read</span>
        </div>
      </div>

      <div className="prose-content space-y-6 text-[#cbd5e1] leading-relaxed">
        <p>
          Every Python developer formats JSON eventually — pretty-printing an API
          payload for a bug report, dumping a config file so humans can read it, or
          running a quick validation check before feeding data to another service.
          The good news is that Python ships with everything you need in its
          standard library: <code>json.dumps()</code> for formatting inside your
          code, and the <code>python -m json.tool</code> one-liner for the terminal.
          The bad news is that the first error message you will hit —{" "}
          <code>json.decoder.JSONDecodeError: Expecting property name enclosed in
          double quotes</code> — is famously cryptic when you just want to know{" "}
          <em>where</em> your JSON is broken.
        </p>

        <p>
          This guide covers both halves of the job. First, the clean ways to format
          and pretty-print JSON in Python, including the difference between{" "}
          <code>json.load()</code> and <code>json.loads()</code> and how to produce
          compact output for network transfer. Then a field guide to the three JSON
          errors you will actually encounter in practice, why they happen, and the
          exact fix for each one.
        </p>

        <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-4">
          <p className="text-xs text-[#94a3b8] mb-1">💡 Quick Try</p>
          <p className="text-sm">
            No Python handy? Paste any JSON into our free{" "}
            <a href="/tools/json-formatter" className="text-[#3b82f6] hover:text-blue-300">
              JSON Formatter
            </a>{" "}
            to pretty-print, minify, and validate it instantly in your browser — the
            same output you would get from <code>json.dumps(data, indent=2)</code>,
            with error line numbers when the input is broken.
          </p>
        </div>

        <h2>Pretty-Print JSON with json.dumps</h2>
        <p>
          The core workflow is always the same: parse the JSON string into a Python
          object, then serialize it back with formatting options. The{" "}
          <code>indent</code> parameter controls how many spaces each nesting level
          gets, and <code>sort_keys=True</code> alphabetizes keys so diffs stay
          readable:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`import json

data = {"name": "Ada", "languages": ["python", "sql"], "id": 42}

# Pretty-print with 2-space indentation
print(json.dumps(data, indent=2))
# {
#   "name": "Ada",
#   "languages": [
#     "python",
#     "sql"
#   ],
#   "id": 42
# }

# Sorted keys + indentation — great for config files in git
print(json.dumps(data, indent=2, sort_keys=True))

# Write directly to a file
with open("output.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)`}</code></pre>
        <p>
          Two details worth knowing. <code>ensure_ascii=False</code> keeps non-ASCII
          characters (emoji, accented letters, CJK text) as-is instead of escaping
          them into <code>\uXXXX</code> sequences — always set it when writing files
          that humans will read, and always open those files with{" "}
          <code>encoding=&quot;utf-8&quot;</code>. And if you want trailing
          newlines or custom spacing between items, the <code>separators</code>{" "}
          parameter (covered below) gives you full control.
        </p>

        <h2>Format JSON from the Command Line with json.tool</h2>
        <p>
          When you are debugging in a terminal — inspecting a curl response, checking
          a log file, validating a downloaded config — you do not need to write a
          script. Python ships a module that formats JSON straight from stdin or a
          file:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`# From a pipe — the classic curl pretty-print
curl -s https://api.example.com/users/1 | python3 -m json.tool

# From a file, writing formatted output elsewhere
python3 -m json.tool messy.json > pretty.json

# Sort keys too (Python 3.5+ supports --sort-keys)
python3 -m json.tool --sort-keys config.json

# Compact instead of pretty (Python 3.4+)
python3 -m json.tool --compact messy.json`}</code></pre>
        <p>
          <code>json.tool</code> doubles as a validator: if the input is invalid, it
          prints the parse error with line and column numbers and exits with a
          non-zero status, so you can drop it into shell scripts and CI checks. Note
          that it does not accept flags like <code>indent</code> beyond the ones
          shown — for full control over the output shape, use a{" "}
          <code>python -c</code> one-liner with <code>json.dumps</code>.
        </p>

        <h2>json.load vs json.loads: Which One Do I Use?</h2>
        <p>
          The distinction trips up almost everyone at first, but it is a single
          letter with a simple rule. <code>json.loads()</code> parses a{" "}
          <strong>string</strong> (the trailing <code>s</code> stands for string) —
          this is what you use on HTTP response bodies and any JSON you have in
          memory. <code>json.load()</code> reads directly from a{" "}
          <strong>file object</strong> and saves you the two-step dance:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`import json

# json.loads — parse a STRING (note the s)
raw = '{"status": "ok", "items": [1, 2, 3]}'
data = json.loads(raw)

# json.load — read from a FILE OBJECT
with open("config.json", encoding="utf-8") as f:
    config = json.load(f)

# Equivalent — this is what json.load does internally
with open("config.json", encoding="utf-8") as f:
    config = json.loads(f.read())

# The same split exists on the write side:
json.dumps(obj)   # object -> string
json.dump(obj, f) # object -> file`}</code></pre>
        <p>
          Both raise <code>json.JSONDecodeError</code> (a subclass of{" "}
          <code>ValueError</code>) when the input is not valid JSON, so a single{" "}
          <code>except json.JSONDecodeError</code> block covers both call styles.
          Everything else follows the same rule: functions ending in{" "}
          <code>s</code> work with strings, the plain ones work with file handles.
        </p>

        <h2>Compact JSON Output with separators</h2>
        <p>
          By default <code>json.dumps</code> inserts a space after every{" "}
          <code>,</code> and <code>:</code> — fine for humans, wasteful for network
          payloads and message queues. To get the tightest possible encoding (the
          format JavaScript&apos;s <code>JSON.stringify</code> produces by default),
          override <code>separators</code>:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`import json

data = {"id": 7, "tags": ["a", "b"], "ok": True}

print(json.dumps(data))
# {"id": 7, "tags": ["a", "b"], "ok": true}

print(json.dumps(data, separators=(",", ":")))
# {"id":7,"tags":["a","b"],"ok":true}

# Measure the savings on a real payload
compact = json.dumps(data, separators=(",", ":"))
pretty = json.dumps(data, indent=2)
print(len(pretty), "vs", len(compact))`}</code></pre>
        <p>
          A useful habit: keep two profiles in your codebase —{" "}
          <code>indent=2, sort_keys=True</code> for anything a human will open, and{" "}
          <code>separators=(&quot;,&quot;, &quot;:&quot;)</code> for anything the
          network will carry. For machine-to-machine traffic you can also drop{" "}
          <code>sort_keys</code>, since key order is irrelevant to JSON consumers.
        </p>

        <h2>Fixing “Expecting property name enclosed in double quotes”</h2>
        <p>
          This is the most-reported JSON error in Python, and it has two usual
          suspects. The error means the parser expected a key wrapped in double
          quotes and found something else — most often a <strong>trailing
          comma</strong> or a <strong>single-quoted key</strong>, both of which are
          legal in Python dicts but illegal in JSON:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`import json

# Culprit 1: trailing comma after the last item
json.loads('{"a": 1, "b": 2,}')
# JSONDecodeError: Expecting property name enclosed in double quotes

# Fix: remove the trailing comma
json.loads('{"a": 1, "b": 2}')

# Culprit 2: single quotes around keys or values
json.loads("{'a': 1}")
# JSONDecodeError: Expecting property name enclosed in double quotes

# Fix: use double quotes everywhere
json.loads('{"a": 1}')`}</code></pre>
        <p>
          The trailing comma is the sneakiest of the two, because many editors
          (and every JavaScript engine since ES5) silently tolerate it in object
          literals, so the data <em>looks</em> fine in one context and breaks in
          another. If the JSON came from a JavaScript file, comment lines are a
          third possibility — JSON has no comments, full stop. When you control the
          data source, standardize on double quotes and no trailing commas, and let
          your editor&apos;s JSON language mode flag violations on save.
        </p>

        <h2>Fixing “Expecting value: line 1 column 1 (char 0)”</h2>
        <p>
          This error means the parser reached the very first character and found
          nothing it could parse. In practice that is almost always one of three
          situations: an <strong>empty response body</strong> (the API returned 204
          No Content or an error page), a <strong>BOM prefix</strong> on a
          Windows-authored file, or you are accidentally passing an empty variable:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`import json

# Situation 1: empty API response — check before parsing
resp_body = response.text
if not resp_body.strip():
    raise ValueError("Empty response body — check status code")

# Situation 2: UTF-8 BOM (\ufeff) at the start of the file.
# Plain utf-8 decoding leaves the BOM in place and parsing fails:
with open("data.json", encoding="utf-8-sig") as f:
    data = json.load(f)   # utf-8-sig strips the BOM automatically

# Equivalent fix for a string you already have in memory
data = json.loads(raw.lstrip("\\ufeff"))

# Debugging aid: print the first characters with repr to see hidden bytes
print(repr(raw[:20]))`}</code></pre>
        <p>
          The <code>encoding=&quot;utf-8-sig&quot;</code> trick is the one to
          remember: it behaves exactly like <code>utf-8</code> but silently removes
          a BOM if present, and reads ordinary UTF-8 files without any change. It
          costs nothing and eliminates an entire class of “it works on my machine”
          bugs caused by files exported from Excel or edited in Windows tools.
          When nothing obvious is wrong, <code>repr()</code> is your friend — it
          exposes hidden characters that normal printing swallows.
        </p>

        <h2>Handling Single-Quoted JSON (Python-Style Dicts)</h2>
        <p>
          Data pasted from a Python session prints like a dict —{" "}
          <code>{"{'a': 1, 'b': [2]}"}</code> — with single quotes and sometimes{" "}
          <code>True</code>/<code>None</code>/<code>False</code> in place of{" "}
          <code>true</code>/<code>null</code>/<code>false</code>. That is not JSON,
          and <code>json.loads</code> will reject it. If you cannot get a proper
          JSON export and the source is trusted (it came from your own program,
          not the internet), <code>ast.literal_eval</code> parses it safely:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`import ast
import json

pythonish = "{'name': 'Ada', 'active': True, 'tags': ['x', 'y']}"

# Safely evaluate the Python literal, then convert to real JSON
obj = ast.literal_eval(pythonish)
clean = json.dumps(obj, indent=2)
print(clean)

# Never use eval() here — it executes arbitrary code.
# ast.literal_eval only accepts literals and raises on anything else.`}</code></pre>
        <p>
          The boundary matters: <code>ast.literal_eval</code> is for{" "}
          <strong>trusted data in Python literal syntax</strong>. For JSON from
          third parties, fix the producer or reject the input — never reach for{" "}
          <code>eval()</code>, which will execute whatever the payload contains.
          If the string mostly looks like JSON but with a few single quotes, the
          safer normalization is to fix it at the source (JavaScript&apos;s{" "}
          <code>JSON.stringify</code>, a proper serializer, or a config format that
          actually supports single quotes such as YAML).
        </p>

        <h2>Debugging JSON API Responses in Practice</h2>
        <p>
          The most common real-world task: you call an API and want to see what
          actually came back. Combine the pieces above into a small, reusable
          helper that never crashes on edge cases:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`import json
import requests

def pretty_api_response(resp):
    """Pretty-print a JSON API response, tolerating errors."""
    if resp.status_code >= 400:
        print(f"HTTP {resp.status_code} — body follows")
    if not resp.content:
        print("(empty body)")
        return
    try:
        print(json.dumps(resp.json(), indent=2, ensure_ascii=False))
    except json.JSONDecodeError as e:
        print(f"Not JSON: {e}")
        print("First 200 chars:", repr(resp.text[:200]))

r = requests.get("https://api.example.com/users/1")
pretty_api_response(r)`}</code></pre>
        <p>
          The two guards do all the work: the emptiness check catches 204s and
          HEAD-style responses before they hit the parser, and the{" "}
          <code>repr()</code> fallback shows you HTML error pages or BOM bytes
          that a bare exception message would hide. For quick one-off checks
          without any code, pipe the same request through{" "}
          <code>python3 -m json.tool</code> or paste the body into the{" "}
          <a href="/tools/json-formatter" className="text-[#3b82f6] hover:text-blue-300">
            JSON Formatter
          </a>
          , which reports the exact line and column of any parse error.
        </p>

        <h2 className="text-2xl font-bold text-white mt-10 mb-4">
          Common Mistakes &amp; How to Avoid Them
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Leaving a trailing comma in hand-written JSON.</strong>{" "}
            Python dicts allow <code>{"{1: 2,}"}</code>, JSON does not. If you
            generate JSON by hand or convert Python literals to JSON by copy-paste,
            strip the final comma — or better, build the dict in code and let{" "}
            <code>json.dumps</code> serialize it correctly.
          </li>
          <li>
            <strong>Using single quotes in JSON data.</strong> Only double quotes
            are valid around JSON keys and string values. Data copied from Python
            source, JavaScript object literals, or some config files carries single
            quotes — re-serialize it with <code>json.dumps(ast.literal_eval(s))</code>{" "}
            for trusted input, or fix the producer.
          </li>
          <li>
            <strong>Opening JSON files without encoding, or ignoring the BOM.</strong>{" "}
            Files exported from Windows tools often start with a byte-order mark
            that breaks parsing at char 0. Always use{" "}
            <code>open(path, encoding=&quot;utf-8-sig&quot;)</code> for JSON files
            from unknown sources — it strips the BOM if present and behaves like
            plain UTF-8 otherwise.
          </li>
          <li>
            <strong>Parsing an empty response body.</strong> A 204 or empty 200
            response produces the unhelpful “Expecting value: line 1 column 1”
            error. Check <code>if not body.strip():</code> before parsing, and log
            the status code alongside the body when debugging APIs.
          </li>
          <li>
            <strong>Calling json.load on a string (or json.loads on a file).</strong>{" "}
            <code>{`json.load('{"a": 1}')`}</code> fails with a
            confusing AttributeError because the function expects a file object.
            Remember the rule: ends in <code>s</code> means string, no{" "}
            <code>s</code> means file object.
          </li>
        </ul>

        <section className="mt-10 pt-8 border-t border-[#334155]">
          <h2 className="text-2xl font-bold text-white mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Is my data sent to a server when using the online formatter?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                No. Our{" "}
                <a href="/tools/json-formatter" className="text-[#3b82f6] hover:text-blue-300">JSON Formatter</a>{" "}
                runs entirely in your browser with JavaScript, so the text you paste
                never leaves your machine. The same is true for the standard library
                approach in this article: json.dumps and json.tool process data
                locally in your Python process. You can check this yourself by
                opening your browser network tab while formatting — you will see no
                requests carrying your input.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Why does Python reject single quotes in JSON?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                The JSON specification (RFC 8259) allows only double quotes around
                keys and string values. Single quotes are a Python and JavaScript
                convenience that JSON deliberately omits to keep parsers simple and
                unambiguous. If your data uses single quotes, it is a Python literal
                rather than JSON: parse it with ast.literal_eval and re-serialize
                with json.dumps, or fix whatever produced it to emit real JSON.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>What is the difference between json.load and json.loads?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                The trailing s stands for string. json.loads parses a str or bytes
                object you already have in memory, which is what you want for HTTP
                response bodies. json.load reads from an open file object and is
                shorthand for json.loads(f.read()). They raise the same exceptions
                and accept the same parsing options, so the choice is purely about
                where your input lives.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>How do I pretty print JSON from an API response?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                With requests, call json.dumps(r.json(), indent=2). With curl in a
                terminal, pipe the output to python3 -m json.tool. If you are using
                httpx or urllib, parse resp.text with json.loads first. For a quick
                look without any code, paste the response body into the online
                formatter, which also shows the line and column of any parse error
                when the API returned something unexpected.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>How do I validate a large JSON file?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                For files that fit in memory, python3 -m json.tool data.json &gt;
                /dev/null validates and reports the first error with line and column
                numbers. For files too big for RAM, read incrementally with a
                streaming parser such as ijson, which validates and iterates item by
                item without loading everything. In CI pipelines, validation costs
                almost nothing compared to a downstream job failing on malformed
                input, so run it early and fail fast.
              </div>
            </details>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{__html: `{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Is my data sent to a server when using the online formatter?","acceptedAnswer":{"@type":"Answer","text":"No. Our JSON Formatter runs entirely in your browser with JavaScript, so the text you paste never leaves your machine. The same is true for the standard library approach in this article: json.dumps and json.tool process data locally in your Python process. You can verify this by opening your browser network tab while formatting, where you will see no requests carrying your input."}},{"@type":"Question","name":"Why does Python reject single quotes in JSON?","acceptedAnswer":{"@type":"Answer","text":"The JSON specification (RFC 8259) allows only double quotes around keys and string values. Single quotes are a Python and JavaScript convenience that JSON deliberately omits to keep parsers simple and unambiguous. If your data uses single quotes, it is a Python literal rather than JSON: parse it with ast.literal_eval and re-serialize with json.dumps, or fix whatever produced it to emit real JSON."}},{"@type":"Question","name":"What is the difference between json.load and json.loads?","acceptedAnswer":{"@type":"Answer","text":"The trailing s stands for string. json.loads parses a str or bytes object you already have in memory, which is what you want for HTTP response bodies. json.load reads from an open file object and is shorthand for json.loads(f.read()). They raise the same exceptions and accept the same parsing options, so the choice is purely about where your input lives."}},{"@type":"Question","name":"How do I pretty print JSON from an API response?","acceptedAnswer":{"@type":"Answer","text":"With requests, call json.dumps(r.json(), indent=2). With curl in a terminal, pipe the output to python3 -m json.tool. If you are using httpx or urllib, parse the response text with json.loads first. For a quick look without any code, paste the response body into the online formatter, which also shows the line and column of any parse error when the API returned something unexpected."}},{"@type":"Question","name":"How do I validate a large JSON file?","acceptedAnswer":{"@type":"Answer","text":"For files that fit in memory, python3 -m json.tool data.json validates and reports the first error with line and column numbers. For files too big for RAM, read incrementally with a streaming parser such as ijson, which validates and iterates item by item without loading everything. In CI pipelines, run validation early because it costs almost nothing compared to a downstream job failing on malformed input."}}]}`}}
        />

        <div className="border-t border-[#334155] pt-6 mt-8">
          <p className="text-xs text-[#64748b]">
            <strong>Related Tools:</strong>{" "}
            <a href="/tools/json-formatter" className="text-[#3b82f6] hover:text-blue-300">JSON Formatter</a>
            {" · "}
            <a href="/tools/url-encoder" className="text-[#3b82f6] hover:text-blue-300">URL Encoder</a>
            {" · "}
            <a href="/tools/base64" className="text-[#3b82f6] hover:text-blue-300">Base64 Encoder / Decoder</a>
          </p>
        </div>
      </div>
    </article>
  );
}
