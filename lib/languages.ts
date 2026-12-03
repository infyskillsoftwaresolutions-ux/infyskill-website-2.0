// Languages offered in the Online Code Editor, with their Judge0 language IDs.

export type LanguageId = 'python' | 'java' | 'c' | 'cpp' | 'javascript' | 'web';

export const languages: { id: LanguageId; label: string; judge0: number; file: string; starter: string }[] = [
  {
    id: 'python',
    label: 'Python',
    judge0: 100,
    file: 'main.py',
    starter: `# Welcome to the InfySkill Online Code Editor!
name = input("Enter your name: ")
print(f"Hello, {name}! Keep learning.")

for i in range(1, 6):
    print(i, "x 2 =", i * 2)
`,
  },
  {
    id: 'java',
    label: 'Java',
    judge0: 91,
    file: 'Main.java',
    starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.hasNextLine() ? sc.nextLine() : "student";
        System.out.println("Hello, " + name + "! Keep learning.");
    }
}
`,
  },
  {
    id: 'c',
    label: 'C',
    judge0: 103,
    file: 'main.c',
    starter: `#include <stdio.h>

int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("Sum = %d\\n", a + b);
    } else {
        printf("Enter two numbers in the input box.\\n");
    }
    return 0;
}
`,
  },
  {
    id: 'cpp',
    label: 'C++',
    judge0: 105,
    file: 'main.cpp',
    starter: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {5, 3, 8, 1};
    int total = 0;
    for (int n : nums) total += n;
    cout << "Total = " << total << endl;
    return 0;
}
`,
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    judge0: 97,
    file: 'main.js',
    starter: `// JavaScript (Node.js)
const skills = ["Python", "SQL", "React"];
skills.forEach((skill, i) => console.log(\`\${i + 1}. \${skill}\`));
`,
  },
  {
    // Runs in the browser with a live preview (see lib/web.ts); starts with index.html, style.css and script.js.
    id: 'web',
    label: 'Web: HTML, CSS, JS',
    judge0: 0,
    file: 'index.html',
    starter: '<!DOCTYPE html>\n<html>\n<body>\n  <h1>Hello!</h1>\n</body>\n</html>\n',
  },
];

export function findLanguage(id: string) {
  return languages.find(l => l.id === id);
}

/** Ready-made practice programs shown in the editor's "Examples" menu. */
export const examples: Record<LanguageId, { name: string; code: string; stdin?: string }[]> = {
  web: [], // web examples are multi-file projects (lib/web.ts)
  python: [
    { name: 'Sum of two numbers', code: 'a = int(input())\nb = int(input())\nprint("Sum =", a + b)\n', stdin: '12\n30' },
    { name: 'Check prime number', code: 'n = int(input())\nis_prime = n > 1 and all(n % i for i in range(2, int(n ** 0.5) + 1))\nprint(n, "is prime" if is_prime else "is not prime")\n', stdin: '29' },
    { name: 'Reverse a string', code: 's = input()\nprint(s[::-1])\n', stdin: 'infyskill' },
    { name: 'Star pattern', code: 'n = 5\nfor i in range(1, n + 1):\n    print("* " * i)\n' },
  ],
  java: [
    { name: 'Sum of two numbers', code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        System.out.println("Sum = " + (a + b));\n    }\n}\n', stdin: '12 30' },
    { name: 'Factorial', code: 'public class Main {\n    public static void main(String[] args) {\n        int n = 5;\n        long fact = 1;\n        for (int i = 2; i <= n; i++) fact *= i;\n        System.out.println(n + "! = " + fact);\n    }\n}\n' },
    { name: 'Reverse an array', code: 'import java.util.Arrays;\n\npublic class Main {\n    public static void main(String[] args) {\n        int[] a = {1, 2, 3, 4, 5};\n        for (int i = 0, j = a.length - 1; i < j; i++, j--) {\n            int t = a[i]; a[i] = a[j]; a[j] = t;\n        }\n        System.out.println(Arrays.toString(a));\n    }\n}\n' },
  ],
  c: [
    { name: 'Sum of two numbers', code: '#include <stdio.h>\n\nint main() {\n    int a, b;\n    scanf("%d %d", &a, &b);\n    printf("Sum = %d\\n", a + b);\n    return 0;\n}\n', stdin: '12 30' },
    { name: 'Even or odd', code: '#include <stdio.h>\n\nint main() {\n    int n;\n    scanf("%d", &n);\n    printf("%d is %s\\n", n, n % 2 == 0 ? "even" : "odd");\n    return 0;\n}\n', stdin: '7' },
    { name: 'Fibonacci series', code: '#include <stdio.h>\n\nint main() {\n    int a = 0, b = 1;\n    for (int i = 0; i < 10; i++) {\n        printf("%d ", a);\n        int t = a + b; a = b; b = t;\n    }\n    return 0;\n}\n' },
  ],
  cpp: [
    { name: 'Sum of two numbers', code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n    cout << "Sum = " << a + b << endl;\n    return 0;\n}\n', stdin: '12 30' },
    { name: 'Sort a vector', code: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {5, 2, 9, 1, 7};\n    sort(v.begin(), v.end());\n    for (int x : v) cout << x << " ";\n    return 0;\n}\n' },
    { name: 'Largest element', code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {4, 19, 7, 23, 11};\n    int mx = a[0];\n    for (int x : a) if (x > mx) mx = x;\n    cout << "Largest = " << mx << endl;\n    return 0;\n}\n' },
  ],
  javascript: [
    { name: 'Array methods', code: 'const marks = [72, 88, 95, 61, 80];\nconst avg = marks.reduce((a, b) => a + b, 0) / marks.length;\nconsole.log("Average:", avg);\nconsole.log("Above 80:", marks.filter(m => m > 80));\n' },
    { name: 'Palindrome check', code: 'const word = "level";\nconst isPal = word === [...word].reverse().join("");\nconsole.log(word, isPal ? "is a palindrome" : "is not a palindrome");\n' },
    { name: 'FizzBuzz', code: 'for (let i = 1; i <= 15; i++) {\n  console.log(i % 15 === 0 ? "FizzBuzz" : i % 3 === 0 ? "Fizz" : i % 5 === 0 ? "Buzz" : i);\n}\n' },
  ],
};
