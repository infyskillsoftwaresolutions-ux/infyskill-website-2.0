// Autocomplete for the Online Code Editor: keywords, common classes/functions, member lists
// after a dot (e.g. System.out.println) and ready-made snippets, per language.

import {
  completeAnyWord,
  completeFromList,
  snippetCompletion as snip,
  type Completion,
  type CompletionContext,
  type CompletionResult,
  type CompletionSource,
} from '@codemirror/autocomplete';
import { cppLanguage } from '@codemirror/lang-cpp';
import { javaLanguage } from '@codemirror/lang-java';
import { javascriptLanguage } from '@codemirror/lang-javascript';
import { pythonLanguage } from '@codemirror/lang-python';
import type { Extension } from '@codemirror/state';
import type { LanguageId } from './languages';

const words = (type: string, list: string, boost = 0): Completion[] =>
  list.split(/\s+/).filter(Boolean).map(label => ({ label, type, boost }));

/** Members offered after `<owner>.` (or `std::` for C++). */
function memberSource(members: Record<string, string>, sep = '\\.'): CompletionSource {
  const re = new RegExp(`([A-Za-z_$][\\w$]*(?:${sep}[A-Za-z_$][\\w$]*)*)${sep}([\\w$]*)$`);
  return (context: CompletionContext): CompletionResult | null => {
    const m = context.matchBefore(re);
    if (!m) return null;
    const found = re.exec(m.text);
    if (!found) return null;
    const owner = found[1].replace(new RegExp(sep, 'g'), '.');
    const list = members[owner];
    if (!list) return null;
    return {
      from: m.to - found[2].length,
      options: list
        .split(/\s+/)
        .filter(Boolean)
        .map((name, i, all): Completion => {
          const fn = name.endsWith('()');
          const label = fn ? name.slice(0, -2) : name;
          return {
            label,
            type: fn ? 'method' : 'property',
            // Keep the listed order (most useful first) above alphabetical sorting.
            boost: all.length - i,
            // Methods: insert name() and put the cursor between the brackets.
            apply: fn
              ? (view, _completion, from, to) =>
                  view.dispatch({ changes: { from, to, insert: `${label}()` }, selection: { anchor: from + label.length + 1 } })
              : label,
          };
        }),
      validFor: /^[\w$]*$/,
    };
  };
}

/** Plain-word completions that do not fire right after a dot or `::`. */
function wordSource(options: Completion[]): CompletionSource {
  const base = completeFromList(options);
  return context => {
    const before = context.state.sliceDoc(Math.max(0, context.pos - 40), context.pos);
    if (/(\.|::)[\w$]*$/.test(before)) return null;
    return base(context);
  };
}

/* ---------------------------------- Java ---------------------------------- */
const javaWords: Completion[] = [
  ...words('keyword', 'abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws try void while true false var record'),
  ...words('class', 'System String Scanner', 4),
  ...words('class', 'Math Integer Double Long Character Boolean Object StringBuilder ArrayList LinkedList HashMap TreeMap HashSet TreeSet LinkedHashMap List Map Set Queue Deque ArrayDeque PriorityQueue Stack Arrays Collections Iterator Optional Exception RuntimeException IllegalArgumentException Thread Runnable Comparator Comparable Random', 2),
  snip('public static void main(String[] args) {\n\t${}\n}', { label: 'main', detail: 'main method', type: 'text', boost: 5 }),
  snip('System.out.println(${});', { label: 'sout', detail: 'System.out.println', type: 'text', boost: 5 }),
  snip('for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}', { label: 'fori', detail: 'for loop', type: 'text', boost: 3 }),
  snip('for (${Type} ${item} : ${items}) {\n\t${}\n}', { label: 'foreach', detail: 'for-each loop', type: 'text', boost: 3 }),
  snip('Scanner ${sc} = new Scanner(System.in);', { label: 'scanner', detail: 'read input', type: 'text', boost: 3 }),
  snip('public class ${Name} {\n\t${}\n}', { label: 'class', detail: 'new class', type: 'text', boost: 1 }),
  snip('try {\n\t${}\n} catch (${Exception} e) {\n\te.printStackTrace();\n}', { label: 'try', detail: 'try / catch', type: 'text', boost: 1 }),
];
const javaMembers = {
  System: 'out in err currentTimeMillis() nanoTime() exit() arraycopy() lineSeparator()',
  'System.out': 'println() print() printf() flush()',
  'System.err': 'println() print() printf()',
  Math: 'max() min() abs() pow() sqrt() floor() ceil() round() random() log() log10() PI E',
  Integer: 'parseInt() valueOf() toString() MAX_VALUE MIN_VALUE compare() toBinaryString()',
  Double: 'parseDouble() valueOf() toString() MAX_VALUE MIN_VALUE compare()',
  Long: 'parseLong() valueOf() MAX_VALUE MIN_VALUE',
  String: 'valueOf() format() join()',
  Arrays: 'sort() toString() asList() fill() copyOf() copyOfRange() stream() binarySearch() equals()',
  Collections: 'sort() reverse() max() min() shuffle() unmodifiableList() emptyList() swap() frequency()',
  Character: 'isDigit() isLetter() isLetterOrDigit() isUpperCase() isLowerCase() toUpperCase() toLowerCase()',
  sc: 'nextInt() nextLine() next() nextDouble() nextLong() hasNext() hasNextInt() hasNextLine() close()',
  scanner: 'nextInt() nextLine() next() nextDouble() nextLong() hasNext() hasNextInt() hasNextLine() close()',
  in: 'nextInt() nextLine() next() nextDouble() hasNext() hasNextLine()',
};

/* --------------------------------- Python --------------------------------- */
// Python's own completion already lists keywords, built-in functions and your names; add modules and snippets.
const pythonWords: Completion[] = [
  ...words('namespace', 'math random sys os collections itertools functools datetime json re string heapq bisect', 1),
  snip('for ${i} in range(${n}):\n\t${}', { label: 'fori', detail: 'for loop', type: 'text', boost: 3 }),
  snip('if __name__ == "__main__":\n\t${main()}', { label: 'ifmain', detail: 'main guard', type: 'text', boost: 2 }),
];
const pythonMembers = {
  math: 'sqrt() pow() floor() ceil() factorial() gcd() log() log2() log10() sin() cos() pi e inf',
  random: 'randint() random() choice() shuffle() sample() uniform()',
  sys: 'stdin stdout argv exit() setrecursionlimit()',
  'sys.stdin': 'readline() read() readlines()',
  os: 'path getcwd() listdir() environ',
  collections: 'Counter() defaultdict() deque() OrderedDict() namedtuple()',
  itertools: 'permutations() combinations() product() accumulate() chain() count()',
  json: 'loads() dumps() load() dump()',
  heapq: 'heappush() heappop() heapify() nlargest() nsmallest()',
};

/* ----------------------------------- C ------------------------------------ */
const cWords: Completion[] = [
  ...words('keyword', 'auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while NULL'),
  ...words('function', 'puts gets fgets getchar putchar malloc calloc realloc free strlen strcpy strcmp strcat memset memcpy abs sqrt pow exit fopen fclose fprintf fscanf', 2),
  snip('#include <stdio.h>\n\nint main() {\n\t${}\n\treturn 0;\n}', { label: 'main', detail: 'program skeleton', type: 'text', boost: 5 }),
  snip('printf("${}\\n");', { label: 'printf', detail: 'print a line', type: 'text', boost: 4 }),
  snip('scanf("%d", &${n});', { label: 'scanf', detail: 'read a number', type: 'text', boost: 4 }),
  snip('for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}', { label: 'fori', detail: 'for loop', type: 'text', boost: 3 }),
  snip('#include <${stdio.h}>', { label: '#include', detail: 'header', type: 'text', boost: 2 }),
];

/* ---------------------------------- C++ ----------------------------------- */
const cppWords: Completion[] = [
  ...words('keyword', 'auto bool break case catch char class const continue default delete do double else enum explicit false float for friend if inline int long namespace new nullptr operator private protected public return short signed sizeof static struct switch template this throw true try typedef typename using virtual void while'),
  ...words('function', 'endl string vector map set unordered_map unordered_set pair queue stack priority_queue deque sort reverse max min swap abs getline to_string stoi make_pair', 2),
  snip('#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\t${}\n\treturn 0;\n}', { label: 'main', detail: 'program skeleton', type: 'text', boost: 5 }),
  snip('cout << ${} << endl;', { label: 'cout', detail: 'print', type: 'text', boost: 4 }),
  snip('cin >> ${n};', { label: 'cin', detail: 'read input', type: 'text', boost: 4 }),
  snip('for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}', { label: 'fori', detail: 'for loop', type: 'text', boost: 3 }),
  snip('for (auto& ${x} : ${v}) {\n\t${}\n}', { label: 'foreach', detail: 'range for loop', type: 'text', boost: 3 }),
  snip('class ${Name} {\npublic:\n\t${}\n};', { label: 'class', detail: 'new class', type: 'text', boost: 1 }),
];
const cppStd = { std: 'cout cin endl string vector map set unordered_map pair sort reverse max min swap getline to_string stoi' };

/* ------------------------------- JavaScript ------------------------------- */
const jsWords: Completion[] = [
  ...words('class', 'console Math JSON Array Object String Number Promise Map Set Date', 2),
  ...words('function', 'parseInt parseFloat require setTimeout setInterval', 1),
  snip('console.log(${});', { label: 'log', detail: 'console.log', type: 'text', boost: 5 }),
  snip('function ${name}(${params}) {\n\t${}\n}', { label: 'function', detail: 'function', type: 'text', boost: 2 }),
  snip('const ${name} = (${params}) => {\n\t${}\n};', { label: 'arrow', detail: 'arrow function', type: 'text', boost: 2 }),
  snip('const input = require("fs").readFileSync(0, "utf8").trim().split("\\n");', { label: 'readinput', detail: 'read all input lines', type: 'text', boost: 3 }),
];
const jsMembers = {
  console: 'log() error() warn() table() info()',
  Math: 'max() min() abs() pow() sqrt() floor() ceil() round() random() PI',
  JSON: 'stringify() parse()',
  Object: 'keys() values() entries() assign() freeze()',
  Array: 'from() isArray() of()',
  Number: 'parseInt() parseFloat() isInteger() MAX_SAFE_INTEGER',
};

/** Extra autocomplete for the chosen language. */
export function completionsFor(lang: LanguageId): Extension[] {
  switch (lang) {
    case 'java':
      return [javaLanguage.data.of({ autocomplete: memberSource(javaMembers) }), javaLanguage.data.of({ autocomplete: wordSource(javaWords) }), javaLanguage.data.of({ autocomplete: completeAnyWord })];
    case 'python':
      return [pythonLanguage.data.of({ autocomplete: memberSource(pythonMembers) }), pythonLanguage.data.of({ autocomplete: wordSource(pythonWords) })];
    case 'c':
      return [cppLanguage.data.of({ autocomplete: wordSource(cWords) }), cppLanguage.data.of({ autocomplete: completeAnyWord })];
    case 'cpp':
      return [cppLanguage.data.of({ autocomplete: memberSource(cppStd, '::') }), cppLanguage.data.of({ autocomplete: wordSource(cppWords) }), cppLanguage.data.of({ autocomplete: completeAnyWord })];
    case 'javascript':
      return [javascriptLanguage.data.of({ autocomplete: memberSource(jsMembers) }), javascriptLanguage.data.of({ autocomplete: wordSource(jsWords) })];
    case 'web':
      // HTML tags/attributes and CSS properties come from their own language packs.
      return [javascriptLanguage.data.of({ autocomplete: memberSource({ ...jsMembers, ...domMembers }) }), javascriptLanguage.data.of({ autocomplete: wordSource(webWords) })];
  }
}

/* --------------------------- Web (browser JS) ---------------------------- */
const webWords: Completion[] = [
  ...words('class', 'document window console localStorage Math JSON Array Object Date', 3),
  ...words('function', 'alert prompt confirm fetch setTimeout setInterval parseInt parseFloat', 2),
  snip('document.querySelector("${}")', { label: 'qs', detail: 'document.querySelector', type: 'text', boost: 5 }),
  snip('${el}.addEventListener("${click}", () => {\n\t${}\n});', { label: 'listen', detail: 'addEventListener', type: 'text', boost: 4 }),
  snip('console.log(${});', { label: 'log', detail: 'console.log', type: 'text', boost: 5 }),
  snip('const ${name} = (${params}) => {\n\t${}\n};', { label: 'arrow', detail: 'arrow function', type: 'text', boost: 2 }),
  snip('fetch("${url}")\n\t.then(res => res.json())\n\t.then(data => {\n\t\t${}\n\t});', { label: 'fetchjson', detail: 'fetch JSON', type: 'text', boost: 3 }),
];
const domMembers = {
  document: 'querySelector() querySelectorAll() getElementById() createElement() addEventListener() body title',
  window: 'addEventListener() alert() setTimeout() innerWidth innerHeight location scrollTo()',
  localStorage: 'getItem() setItem() removeItem() clear()',
};
