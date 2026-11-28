import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/how-to-debug-regex" },
  title: "How to Debug Regular Expressions: A Practical Workflow | DevToolsHub",
  description:
    "A practical workflow to debug regular expressions: isolate the failing pattern, check anchors and flags, fix greedy matching, and solve the most common regex bugs.",
  openGraph: {
    url: "/blog/how-to-debug-regex",
    title: "How to Debug Regular Expressions: A Practical Workflow",
    description:
      "A practical workflow to debug regular expressions: isolate the failing pattern, check anchors and flags, fix greedy matching, and solve the most common regex bugs.",
    type: "article",
  },
};

export default function HowToDebugRegex() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <div className="mb-4">
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 text-white">
            Tutorial
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
          How to Debug Regular Expressions: A Practical Workflow
        </h1>
        <div className="flex items-center gap-3 text-sm text-[#64748b]">
          <span>November 28, 2026</span>
          <span className="w-1 h-1 rounded-full bg-[#475569]"></span>
          <span>9 min read</span>
        </div>
      </div>

      <div className="prose-content space-y-6 text-[#cbd5e1] leading-relaxed">
        <p>
          When a regex fails, it fails in one of three ways: it matches{" "}
          <strong>nothing</strong> when it should match something, it matches{" "}
          <strong>too much</strong> (swallowing text beyond the boundary you wanted),
          or it matches the <strong>wrong part</strong>. The instinctive response —
          staring at the pattern and tweaking random characters — is exactly why
          regex debugging feels cursed. Patterns are dense, and a single misplaced
          quantifier can change everything. The cure is a workflow: diagnose the
          symptom type first, then walk through seven mechanical checks that isolate
          the cause in minutes instead of hours.
        </p>

        <p>
          This guide gives you that workflow. Each step targets one of the root
          causes behind the vast majority of broken patterns — wrong flags, greedy
          quantifiers, anchor mistakes, unescaped metacharacters, group confusion,
          and catastrophic backtracking — with concrete before/after examples you
          can adapt to your own bug.
        </p>

        <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-4">
          <p className="text-xs text-[#94a3b8] mb-1">💡 Quick Try</p>
          <p className="text-sm">
            Test every hypothesis below in our free{" "}
            <a href="/tools/regex-tester" className="text-[#3b82f6] hover:text-blue-300">
              Regex Tester
            </a>{" "}
            — it highlights live matches as you type, so you can see exactly what a
            pattern captures, toggle flags with a click, and spot runaway greedy
            matches instantly. Pair it with the{" "}
            <a href="/blog/regex-guide" className="text-[#3b82f6] hover:text-blue-300">
              Regex Guide
            </a>{" "}
            for syntax reference.
          </p>
        </div>

        <h2>Triage: Which of the Three Symptoms Do You Have?</h2>
        <p>
          Before touching the pattern, classify the failure. The symptom narrows the
          cause dramatically:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Matches nothing.</strong> The pattern never fires at all.
            Usual suspects: a missing or wrong flag, an unescaped metacharacter
            eating your literal text, an anchor (<code>^</code>/<code>$</code>)
            that does not hold where you think it does, or a whitespace or
            case mismatch in the test string itself.
          </li>
          <li>
            <strong>Matches too much.</strong> The match runs past where it should
            stop. Nearly always a <strong>greedy quantifier</strong> ({" "}
            <code>.*</code>, <code>.+</code>) racing to the last possible ending
            position instead of the first.
          </li>
          <li>
            <strong>Matches the wrong part or only once.</strong> The pattern
            fires on the first occurrence and stops, or captures the wrong group.
            Typical causes: a missing <code>g</code> flag, capture groups vs
            non-capturing groups confusion, or anchors that make later
            positions unreachable.
          </li>
        </ul>
        <p>
          Write the symptom down in one sentence — &quot;matches the whole line
          instead of one column&quot; — then work the steps below in order. Each
          step either fixes the bug or eliminates a whole class of causes.
        </p>

        <h2>Step 1: Build a Minimal Failing Sample</h2>
        <p>
          Debug against the smallest string that reproduces the failure, never the
          production log. A ten-thousand-line input hides the one line that breaks;
          a five-character sample exposes it. Cut the test string down until the
          match either appears or the failure is obvious:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`Broken against:  "Order 2026-11-28 shipped"        (regex: /date: \d{4}/)
Minimal test 1:  "date: 2026-11-28"                (still fails)
Minimal test 2:  "date: 2026"                      (matches! -> the issue is after "2026")

# Node one-liner for rapid checks:
node -e "console.log(/date: \\d{4}/.test('date: 2026'))"

# Python equivalent:
python3 -c "import re; print(bool(re.search(r'date: \\d{4}', 'date: 2026')))"`}</code></pre>
        <p>
          The bisect logic matters: when a shorter string starts matching, the
          removed portion contains the problem — an unexpected character, doubled
          space, non-breaking space, or different casing. Paste both the minimal
          sample and the real-world string into the{" "}
          <a href="/tools/regex-tester" className="text-[#3b82f6] hover:text-blue-300">
            Regex Tester
          </a>{" "}
          and compare the highlighted matches side by side; the difference is your
          bug.
        </p>

        <h2>Step 2: Check Your Flags (g, i, m, s)</h2>
        <p>
          Half of all &quot;my regex is broken&quot; reports are actually flag
          bugs. The pattern is fine; the mode is wrong. Verify these four first:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`// JS: without /g, match() returns ONE result
"ab cd".match(/\b\w+\b/);     // ["ab"]           (g missing)
"ab cd".match(/\b\w+\b/g);    // ["ab", "cd"]

// JS: ^$ mean "start/end of WHOLE string" without /m
"a\nb".match(/^b$/);          // null             (m missing)
"a\nb".match(/^b$/m);         // ["b"]

// JS: . does NOT match \n without /s
"a\nb".match(/a.b/);          // null             (s missing)
"a\nb".match(/a.b/s);         // ["a\nb"]

// Python: re.findall ignores groups differently, and flags are set inline
import re
re.findall(r'\b\w+\b', 'ab cd')                    # ['ab', 'cd'] (always global)
re.search(r'^b$', 'a\nb')                          # None
re.search(r'^b$', 'a\nb', flags=re.M)              # match
re.search(r'a.b', 'a\nb', flags=re.S)              # match`}</code></pre>
        <p>
          Two languages differ in a trap-worthy way: JavaScript&apos;s{" "}
          <code>.match()</code> without <code>g</code> returns one match plus
          group details, while Python&apos;s <code>re.findall</code> is always
          global but changes what it returns when your pattern has groups (it
          yields the groups, not the whole match). If your results look
          &quot;truncated&quot; or &quot;weirdly shaped&quot;, check the flags and
          the extraction function together.
        </p>

        <h2>Step 3: Greedy vs Lazy Quantifiers</h2>
        <p>
          When a match swallows too much, the quantifier is greedy. By default,{" "}
          <code>*</code>, <code>+</code>, and <code>{"{n,m}"}</code> consume as
          much input as possible, then backtrack to let the rest of the pattern
          match — which lands the end boundary on the <em>last</em> occurrence of
          your terminator instead of the first. Adding <code>?</code> makes the
          quantifier lazy:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`Input: <a href="/x">one</a> and <a href="/y">two</a>

Greedy:  /<a.*>.*<\/a>/     -> '<a href="/x">one</a> and <a href="/y">two</a>'
Lazy:    /<a.*?>.*?<\/a>/   -> '<a href="/x">one</a>'   (first match only)

# Even better for this case: the negated character class
Precise: /<a[^>]*>[^<]*<\/a>/   -> matches each link exactly, no backtracking

# Python demo of the same fix
import re
re.search(r'<a.*>?', '<a href="/x">one</a> and <a href="/y">two</a>')`}</code></pre>
        <p>
          A good rule: prefer the <strong>negated character class</strong> ({" "}
          <code>[^&gt;]</code>, <code>[^&quot;]</code>, <code>[^&lt;]</code>) over
          lazy dot when you know the terminator. It states intent exactly (&quot;any
          character that is not the closing bracket&quot;), matches in one pass with
          zero backtracking, and cannot overrun even on pathological input. Reach
          for lazy quantifiers when the terminator varies or the skipped content is
          complex.
        </p>

        <h2>Step 4: Anchors and Word Boundaries</h2>
        <p>
          If your pattern matches nothing — or matches in places it should not —
          audit the position assertions. <code>^</code> and <code>$</code> anchor
          to line starts and ends (with <code>m</code>) or string starts and ends
          (without), while <code>\b</code> marks a boundary between a word character
          and a non-word character:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`/cat/       matches "cat", "concatenate", "category"
/\bcat\b/   matches only the standalone word "cat"

/^error/    matches "error: disk full"  (line start)
            does NOT match "  error: disk full" (leading spaces!)

# Common bug: \b around a non-word character does nothing useful
/\b.\b/     matches any single word char, not what you intended

# Trailing whitespace defeats $ anchors silently
/finish$/.test("finish ")   // false — invisible trailing space`}</code></pre>
        <p>
          Invisible whitespace is the classic anchor killer: a trailing space, a
          Windows <code>\r\n</code> line ending (the <code>\r</code> sits before{" "}
          <code>$</code> and breaks it without <code>m</code>-mode awareness), or a
          tab at the start of a line. When an anchored pattern mysteriously fails,
          print the test string with <code>JSON.stringify(s)</code> (JS) or{" "}
          <code>repr(s)</code> (Python) to expose every hidden character before you
          touch the pattern.
        </p>

        <h2>Step 5: Escape Special Characters</h2>
        <p>
          Ten punctuation characters are metacharacters:{" "}
          <code>. * + ? ( ) [ ] { } |</code> (plus the anchors and{" "}
          <code>\</code>). Any of them appearing literally in your target text must
          be escaped, or the regex engine interprets them as instructions. The
          failure mode is usually &quot;matches nothing&quot; — or worse, a{" "}
          <strong>silent behavior change</strong>:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`Goal: match the literal price "1.5 USD"

/1.5 USD/       matches "115 USD", "1x5 USD"... (dot = any char)
/1\.5 USD/      matches only "1.5 USD"          (escaped dot)

Goal: match "(optional)" literally
/(optional)/    matches "optional" — parens create a group, don't match themselves
/\(optional\)/  matches "(optional)"

# Escaping user-supplied text dynamically:
// JS
const safe = userInput.replace(/[.*+?^\${}()|[\]\\]/g, "\\\\$&");

# Python
import re
safe = re.escape(user_input)`}</code></pre>
        <p>
          The reverse bug exists too: <strong>over-escaping</strong>. Inside{" "}
          <code>[...]</code>, most metacharacters lose their powers —{" "}
          <code>{'[.{{*+]'}</code> is a literal set — so escaping them there is
          harmless but noisy. When a literal-looking pattern misbehaves, echo it
          through the{" "}
          <a href="/tools/regex-tester" className="text-[#3b82f6] hover:text-blue-300">
            Regex Tester
          </a>{" "}
          and watch the highlight: anything the engine treats as special lights up
          immediately.
        </p>

        <h2>Step 6: Debug Capture Groups</h2>
        <p>
          When the overall match looks right but your extracted data is wrong, the
          problem is group structure. Count opening parentheses from the left —
          that ordinal is the group number — and remember that alternation and
          quantifiers interact with groups in surprising ways:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`/(\d{4})-(\d{2})-(\d{2})/  groups: 1=year 2=month 3=day

// JS named groups remove the counting entirely:
const m = /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/.exec("2026-11-28");
m.groups.year    // "2026"

# Python named groups:
import re
m = re.search(r'(?P<year>\d{4})-(?P<month>\d{2})', "2026-11-28")
m.group("year")   # "2026"

# Trap: a quantified group keeps only the LAST repetition
/(\d,)*\d/.exec("1,2,3")[1]   // "2," — not "1,2,"

# Trap: groups inside alternation stay undefined on the untaken branch
/(a)|(b)/.exec("b")   // ["b", undefined, "b"]`}</code></pre>
        <p>
          If you need grouping only for precedence —{" "}
          <code>(?:abc|def)+</code> — use <strong>non-capturing groups</strong>{" "}
          (the <code>?:</code> prefix). They keep numbering clean, make extraction
          code honest about what it will receive, and run marginally faster. Named
          groups cost nothing and turn <code>m[3]</code> into{" "}
          <code>m.groups.day</code>, which is self-documenting six months later.
        </p>

        <h2>Step 7: Catastrophic Backtracking</h2>
        <p>
          If the regex is <em>slow</em> — hangs on certain inputs, pegs one CPU
          core, times out in production — you have nested quantifiers with
          ambiguous matches. The engine explores exponentially many ways to split
          the string between overlapping <code>+/*</code> loops:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`DANGEROUS: /^(\w+\s?)+$/        against "aaaa...a!" (fails at the end)
  -> (\w+\s?) can split the run of 'a' into words in exponentially many ways

SAFE rewrite:  /^[\w\s]+$/      one pass, no nested ambiguity

DANGEROUS: /^(\d+)*$/
SAFE:      /^\d+$/              same intent, single quantifier

DANGEROUS: /^(a+)+b$/           classic nested star
SAFE:      /^a+b$/              identical language, linear time`}</code></pre>
        <p>
          The fix pattern is consistent: <strong>flatten nested quantifiers</strong>.
          If you find <code>(X+)+</code>, <code>(X*)*</code>, or <code>(X+)*</code>{" "}
          where <code>X</code> itself contains quantifiers, rewrite as a single
          quantifier or a character class. The rewritten forms accept the same
          strings but match in linear time. Also consider atomic groups{" "}
          <code>{`(?>...)`}</code> or possessive quantifiers (supported in PCRE and
          newer engines) when a sub-match, once taken, should never be given back.
        </p>

        <h2>Verify with Live Highlighting</h2>
        <p>
          The workflow above works because each step produces a testable
          hypothesis — and hypotheses need fast feedback. That is what a live
          regex tester gives you: paste the pattern and sample, watch every match
          highlight as you edit, flip flags on and off, and read the capture
          groups in a panel below. The instant visual loop turns &quot;I think
          the flag is the issue&quot; into confirmation in one click:
        </p>
        <pre className="bg-[#1e293b] border border-[#334155] rounded-lg p-4 text-sm overflow-x-auto"><code>{`Final checklist before shipping a pattern:
1. Minimal sample matches
2. Flags verified (g/i/m/s as intended)
3. Greedy/lazy boundary checked against multi-occurrence input
4. Anchors tested with leading/trailing whitespace input
5. All literal metacharacters escaped
6. Groups named or documented
7. No nested quantifiers on user-supplied input`}</code></pre>
        <p>
          Keep the checklist next to your editor. A pattern that passes all seven
          items is rare in code review — and the reviewer who sends one is rarer
          still.
        </p>

        <h2 className="text-2xl font-bold text-white mt-10 mb-4">
          Common Mistakes &amp; How to Avoid Them
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Forgetting the g flag (or the language equivalent).</strong> In
            JavaScript, <code>.match()</code> without <code>g</code> returns a
            single match and <code>.replace()</code> swaps only the first
            occurrence. Decide explicitly whether you want one match or all of
            them, and set the flag to match the intent.
          </li>
          <li>
            <strong>Letting greedy dot run wild.</strong> <code>{`<a.*>.*?</a>`}</code>{" "}
            across multi-link input grabs from the first opening tag to the last
            closing tag. Use negated classes (<code>[^&gt;]</code>) or lazy
            quantifiers (<code>.*?</code>) and test against input with multiple
            occurrences.
          </li>
          <li>
            <strong>Anchoring against invisible whitespace.</strong> Patterns like{" "}
            <code>/^total: \d+$/</code> fail silently on &quot;total: 42 &quot; (trailing
            space) or CRLF files. Inspect the raw string with{" "}
            <code>JSON.stringify</code>/<code>repr</code>, trim the input, or use{" "}
            <code>\s*$</code> to absorb trailing junk deliberately.
          </li>
          <li>
            <strong>Matching user input with unescaped metacharacters.</strong> A
            search box that interpolates raw user text into a pattern breaks on{" "}
            <code>(</code>, <code>+</code>, or <code>*</code> and can hang the
            engine via backtracking. Always run user input through{" "}
            <code>re.escape()</code> (Python) or the replace-all metacharacters
            snippet (JS) before embedding.
          </li>
          <li>
            <strong>Shipping nested quantifiers to production.</strong>{" "}
            <code>{`/^(\w+\s?)+$/`}</code> passes code review and then receives one
            adversarial string in production. Flatten any{" "}
            <code>(X+)+</code> shape into a single quantifier or character class
            before the pattern touches untrusted input.
          </li>
        </ul>

        <section className="mt-10 pt-8 border-t border-[#334155]">
          <h2 className="text-2xl font-bold text-white mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Why does my regex only match the first occurrence?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                In JavaScript, most matching functions stop after the first match
                unless the pattern carries the g (global) flag: use /pattern/g, or
                matchAll() for iteration with group details. Python is different:
                re.search finds one match by design, so loop with re.finditer or
                use re.findall for all matches. The pattern itself is rarely the
                problem; the flag or the function choice is.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Why does the dot not match newlines?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                By specification the dot matches any character except line
                terminators. Add the s flag (dotAll) in JavaScript (/pattern/s) or
                re.S / (?s) in Python to change that. Alternatives that never need
                the flag: use [\s\S] or [\d\D] in place of the dot, which matches
                whitespace including newlines in any mode. The m flag does
                something unrelated: it redefines what ^ and $ anchor to.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>What is the difference between .* and .*?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                The trailing question mark makes the quantifier lazy. .* is greedy:
                it consumes as much as possible and backtracks to the LAST
                position where the rest of the pattern fits. .*? consumes as little
                as possible and expands only when forced, landing on the FIRST
                valid position. Against input with two closing tags, greedy
                matches from first opening tag to last closing tag; lazy stops at
                the first closing tag.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>How can I test a regex safely online?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Use our{" "}
                <a href="/tools/regex-tester" className="text-[#3b82f6] hover:text-blue-300">Regex Tester</a>
                , which evaluates the pattern locally in your browser — sample text
                is never uploaded, so it is safe for realistic (non-sensitive)
                data. General safety tips: never paste production secrets or
                personal data into any web tool, keep a truly minimal sample, and
                be aware that a pathological pattern can hang a browser tab the
                same way it would hang a server, which is exactly what you want to
                discover before deployment.
              </div>
            </details>
            <details className="group rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
              <summary className="flex items-center justify-between px-4 py-3 text-sm text-white cursor-pointer hover:bg-[#334155] transition-colors list-none">
                <span>Why is my regex so slow?</span>
                <svg className="w-4 h-4 text-[#64748b] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="px-4 pb-3 text-xs text-[#94a3b8] leading-relaxed">
                Almost always catastrophic backtracking: nested quantifiers like
                (X+)+ or (X*)* let the engine try exponentially many ways to split
                the input, and a single non-matching tail character triggers the
                explosion. Flatten the nesting into one quantifier or a character
                class, prefer negated classes over dot-star, and anchor patterns
                where possible so failures are detected early. Test with a long
                near-match input terminated by one bad character to reproduce.
              </div>
            </details>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{__html: `{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does my regex only match the first occurrence?","acceptedAnswer":{"@type":"Answer","text":"In JavaScript, most matching functions stop after the first match unless the pattern carries the g (global) flag: use /pattern/g, or matchAll() for iteration with group details. Python is different: re.search finds one match by design, so loop with re.finditer or use re.findall for all matches. The pattern itself is rarely the problem; the flag or the function choice is."}},{"@type":"Question","name":"Why does the dot not match newlines?","acceptedAnswer":{"@type":"Answer","text":"By specification the dot matches any character except line terminators. Add the s flag (dotAll) in JavaScript or re.S in Python to change that. Alternatives that never need the flag: use [\\s\\S] or [\\d\\D] in place of the dot, which matches whitespace including newlines in any mode. The m flag does something unrelated: it redefines what ^ and $ anchor to."}},{"@type":"Question","name":"What is the difference between .* and .*?","acceptedAnswer":{"@type":"Answer","text":"The trailing question mark makes the quantifier lazy. .* is greedy: it consumes as much as possible and backtracks to the LAST position where the rest of the pattern fits. .*? consumes as little as possible and expands only when forced, landing on the FIRST valid position. Against input with two closing tags, greedy matches from first opening tag to last closing tag; lazy stops at the first closing tag."}},{"@type":"Question","name":"How can I test a regex safely online?","acceptedAnswer":{"@type":"Answer","text":"Use our Regex Tester, which evaluates the pattern locally in your browser: sample text is never uploaded, so it is safe for realistic (non-sensitive) data. General safety tips: never paste production secrets or personal data into any web tool, keep a truly minimal sample, and be aware that a pathological pattern can hang a browser tab the same way it would hang a server, which is exactly what you want to discover before deployment."}},{"@type":"Question","name":"Why is my regex so slow?","acceptedAnswer":{"@type":"Answer","text":"Almost always catastrophic backtracking: nested quantifiers like (X+)+ or (X*)* let the engine try exponentially many ways to split the input, and a single non-matching tail character triggers the explosion. Flatten the nesting into one quantifier or a character class, prefer negated classes over dot-star, and anchor patterns where possible so failures are detected early. Test with a long near-match input terminated by one bad character to reproduce."}}]}`}}
        />

        <div className="border-t border-[#334155] pt-6 mt-8">
          <p className="text-xs text-[#64748b]">
            <strong>Related Tools:</strong>{" "}
            <a href="/tools/regex-tester" className="text-[#3b82f6] hover:text-blue-300">Regex Tester</a>
            {" · "}
            <a href="/tools/json-formatter" className="text-[#3b82f6] hover:text-blue-300">JSON Formatter</a>
            {" · "}
            <a href="/tools/url-encoder" className="text-[#3b82f6] hover:text-blue-300">URL Encoder</a>
          </p>
        </div>
      </div>
    </article>
  );
}
