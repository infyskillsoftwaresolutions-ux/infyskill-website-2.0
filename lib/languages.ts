// Languages offered in the Online Code Editor, with their Judge0 language IDs.

export type LanguageId = 'python' | 'java' | 'c' | 'cpp' | 'javascript';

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
];

export function findLanguage(id: string) {
  return languages.find(l => l.id === id);
}
