// Multi-file projects for the Online Code Editor: file rules per language, how to build and run
// them on the code runner, and ready-made system design starter projects.

import type { LanguageId } from './languages';
import { moreProjects } from './starters';
import { webProjects } from './web';

export type ProjectFile = { name: string; code: string };

export const MAX_FILES = 20;
export const MAX_PROJECT_SIZE = 60_000;

/** File extensions allowed per language (the first one is the default for new files). */
export const extensions: Record<LanguageId, string[]> = {
  java: ['.java', '.txt'],
  python: ['.py', '.txt', '.json', '.csv'],
  c: ['.c', '.h', '.txt'],
  cpp: ['.cpp', '.h', '.hpp', '.txt'],
  javascript: ['.js', '.json', '.txt'],
  web: ['.html', '.css', '.js', '.json', '.txt', '.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp'],
};

/** Which files can be the starting (MAIN) file. */
export const runnable: Record<LanguageId, string[]> = {
  java: ['.java'],
  python: ['.py'],
  c: ['.c'],
  cpp: ['.cpp'],
  javascript: ['.js'],
  web: ['.html'],
};

const NAME_RE = /^[A-Za-z_][A-Za-z0-9_-]{0,48}\.[A-Za-z]{1,5}$/;
const extOf = (name: string) => name.slice(name.lastIndexOf('.')).toLowerCase();

/** Returns a problem with the file name, or '' if it is fine. */
export function checkFileName(name: string, lang: LanguageId, others: string[]): string {
  if (!NAME_RE.test(name)) return 'Use letters, numbers and _ only, with an extension (for example Car.java).';
  if (!extensions[lang].includes(extOf(name))) return `Allowed file types: ${extensions[lang].join(', ')}`;
  if (others.some(o => o.toLowerCase() === name.toLowerCase())) return 'A file with this name already exists.';
  if (name === 'compile' || name === 'run') return 'This name is reserved.';
  return '';
}

/** Adds the default extension when the user types a name without one. */
export function withExtension(name: string, lang: LanguageId): string {
  const n = name.trim();
  return /\.[A-Za-z]{1,5}$/.test(n) ? n : n + extensions[lang][0];
}

export const canBeMain = (name: string, lang: LanguageId) => runnable[lang].includes(extOf(name));

/** Starting content for a newly created file. */
export function newFileCode(name: string, lang: LanguageId): string {
  const base = name.slice(0, name.lastIndexOf('.'));
  const ext = extOf(name);
  if (lang === 'java' && ext === '.java') return `public class ${base} {\n\n}\n`;
  if (ext === '.h' || ext === '.hpp') {
    const guard = `${base.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_H`;
    return `#ifndef ${guard}\n#define ${guard}\n\n\n\n#endif\n`;
  }
  if (lang === 'python' && ext === '.py') return `# ${name}\n`;
  if (lang === 'javascript' && ext === '.js') return `// ${name}\n\nmodule.exports = {};\n`;
  if (ext === '.c' || ext === '.cpp') return `// ${name}\n`;
  if (ext === '.html') {
    return `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${base}</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>${base}</h1>\n  <a href="index.html">← Home</a>\n</body>\n</html>\n`;
  }
  if (ext === '.css') return `/* ${name} */\n`;
  if (ext === '.js') return `// ${name}\n`;
  if (ext === '.svg') return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">\n  <circle cx="50" cy="50" r="40" fill="#4f6bff"/>\n</svg>\n`;
  return '';
}

/** Shell scripts that build and run a project on the code runner (Judge0 "multi-file program"). */
export function buildScripts(lang: LanguageId, main: string): { compile: string; run: string } {
  const base = main.slice(0, main.lastIndexOf('.'));
  switch (lang) {
    case 'java':
      return { compile: '#!/bin/bash\njavac -encoding UTF-8 *.java\n', run: `#!/bin/bash\njava -cp . ${base}\n` };
    case 'python':
      return { compile: '#!/bin/bash\ntrue\n', run: `#!/bin/bash\npython3 ${main}\n` };
    case 'c':
      return { compile: '#!/bin/bash\ngcc -O2 -o main *.c -lm\n', run: '#!/bin/bash\n./main\n' };
    case 'cpp':
      return { compile: '#!/bin/bash\ng++ -O2 -std=c++17 -o main *.cpp\n', run: '#!/bin/bash\n./main\n' };
    case 'javascript':
      return { compile: '#!/bin/bash\ntrue\n', run: `#!/bin/bash\nnode ${main}\n` };
    case 'web':
      throw new Error('Web projects run in the browser, not on the code runner.');
  }
}

export type StarterProject = { name: string; about: string; main: string; files: ProjectFile[]; stdin?: string };

const f = (name: string, code: string): ProjectFile => ({ name, code });

/** System design starter projects shown in the Examples menu. */
const baseProjects: Record<LanguageId, StarterProject[]> = {
  web: webProjects,
  java: [
    {
      name: 'Parking Lot',
      about: 'classes & inheritance',
      main: 'Main.java',
      files: [
        f('Main.java', `public class Main {
    public static void main(String[] args) {
        ParkingLot lot = new ParkingLot(3);
        lot.park(new Car("AP31 AB 1234"));
        lot.park(new Bike("AP31 CD 5678"));
        lot.park(new Car("AP39 EF 9012"));
        lot.park(new Car("TS09 GH 3456")); // lot is full
        lot.leave(1);
        lot.printStatus();
    }
}
`),
        f('ParkingLot.java', `import java.util.ArrayList;
import java.util.List;

public class ParkingLot {
    private final List<ParkingSlot> slots = new ArrayList<>();

    public ParkingLot(int size) {
        for (int i = 1; i <= size; i++) slots.add(new ParkingSlot(i));
    }

    public void park(Vehicle v) {
        for (ParkingSlot s : slots) {
            if (s.isFree()) {
                s.occupy(v);
                System.out.println(v.getType() + " " + v.getNumber() + " parked at slot " + s.getId());
                return;
            }
        }
        System.out.println("Sorry, no free slot for " + v.getNumber());
    }

    public void leave(int slotId) {
        ParkingSlot s = slots.get(slotId - 1);
        s.free();
        System.out.println("Slot " + slotId + " is now free");
    }

    public void printStatus() {
        long free = slots.stream().filter(ParkingSlot::isFree).count();
        System.out.println("Free slots: " + free + " of " + slots.size());
    }
}
`),
        f('ParkingSlot.java', `public class ParkingSlot {
    private final int id;
    private Vehicle vehicle;

    public ParkingSlot(int id) { this.id = id; }

    public int getId() { return id; }
    public boolean isFree() { return vehicle == null; }
    public void occupy(Vehicle v) { vehicle = v; }
    public void free() { vehicle = null; }
}
`),
        f('Vehicle.java', `public abstract class Vehicle {
    private final String number;

    protected Vehicle(String number) { this.number = number; }

    public String getNumber() { return number; }
    public abstract String getType();
}
`),
        f('Car.java', `public class Car extends Vehicle {
    public Car(String number) { super(number); }

    @Override
    public String getType() { return "Car"; }
}
`),
        f('Bike.java', `public class Bike extends Vehicle {
    public Bike(String number) { super(number); }

    @Override
    public String getType() { return "Bike"; }
}
`),
      ],
    },
    {
      name: 'Bank Account System',
      about: 'interfaces',
      main: 'Main.java',
      files: [
        f('Main.java', `public class Main {
    public static void main(String[] args) {
        Bank bank = new Bank();
        Account a = bank.open(new SavingsAccount("Ravi", 5000));
        Account b = bank.open(new CurrentAccount("Sita", 2000));
        a.deposit(1500);
        b.withdraw(3000);
        bank.transfer(a, b, 2500);
        bank.printAll();
    }
}
`),
        f('Account.java', `public interface Account {
    String owner();
    double balance();
    void deposit(double amount);
    boolean withdraw(double amount);
}
`),
        f('SavingsAccount.java', `public class SavingsAccount implements Account {
    private final String owner;
    private double balance;

    public SavingsAccount(String owner, double opening) { this.owner = owner; this.balance = opening; }

    public String owner() { return owner; }
    public double balance() { return balance; }
    public void deposit(double amount) { balance += amount; }

    public boolean withdraw(double amount) {
        if (amount > balance) {
            System.out.println(owner + ": not enough balance");
            return false;
        }
        balance -= amount;
        return true;
    }
}
`),
        f('CurrentAccount.java', `public class CurrentAccount implements Account {
    private static final double OVERDRAFT = 1000;
    private final String owner;
    private double balance;

    public CurrentAccount(String owner, double opening) { this.owner = owner; this.balance = opening; }

    public String owner() { return owner; }
    public double balance() { return balance; }
    public void deposit(double amount) { balance += amount; }

    public boolean withdraw(double amount) {
        if (amount > balance + OVERDRAFT) {
            System.out.println(owner + ": overdraft limit reached");
            return false;
        }
        balance -= amount;
        return true;
    }
}
`),
        f('Bank.java', `import java.util.ArrayList;
import java.util.List;

public class Bank {
    private final List<Account> accounts = new ArrayList<>();

    public Account open(Account a) {
        accounts.add(a);
        return a;
    }

    public void transfer(Account from, Account to, double amount) {
        if (from.withdraw(amount)) {
            to.deposit(amount);
            System.out.println("Moved " + amount + " from " + from.owner() + " to " + to.owner());
        }
    }

    public void printAll() {
        for (Account a : accounts) System.out.println(a.owner() + ": " + a.balance());
    }
}
`),
      ],
    },
  ],
  python: [
    {
      name: 'Library Management',
      about: 'modules & imports',
      main: 'main.py',
      files: [
        f('main.py', `from library import Library
from book import Book
from member import Member

lib = Library()
lib.add(Book("Clean Code", "Robert C. Martin"))
lib.add(Book("Python Crash Course", "Eric Matthes"))

asha = Member("Asha")
lib.borrow(asha, "Clean Code")
lib.borrow(asha, "Clean Code")  # already borrowed
lib.give_back(asha, "Clean Code")
lib.report()
`),
        f('book.py', `class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author
        self.borrowed_by = None

    def __str__(self):
        state = f"with {self.borrowed_by}" if self.borrowed_by else "available"
        return f"{self.title} by {self.author} ({state})"
`),
        f('member.py', `class Member:
    def __init__(self, name):
        self.name = name
        self.books = []

    def __str__(self):
        return self.name
`),
        f('library.py', `class Library:
    def __init__(self):
        self.books = {}

    def add(self, book):
        self.books[book.title] = book

    def borrow(self, member, title):
        book = self.books.get(title)
        if book is None or book.borrowed_by:
            print(f"Sorry {member}, '{title}' is not available")
            return
        book.borrowed_by = member.name
        member.books.append(book)
        print(f"{member} borrowed '{title}'")

    def give_back(self, member, title):
        book = self.books[title]
        book.borrowed_by = None
        member.books.remove(book)
        print(f"{member} returned '{title}'")

    def report(self):
        for book in self.books.values():
            print(" -", book)
`),
      ],
    },
    {
      name: 'URL Shortener',
      about: 'modules & hashing',
      main: 'main.py',
      files: [
        f('main.py', `from shortener import Shortener

s = Shortener("https://infy.sk/")
links = [
    "https://www.infyskill.in/academy",
    "https://www.infyskill.in/code-editor",
    "https://www.infyskill.in/academy",
]
for url in links:
    print(s.shorten(url), "<-", url)

code = s.shorten(links[1]).rsplit("/", 1)[1]
print("Open", code, "->", s.expand(code))
`),
        f('shortener.py', `from encoder import encode
from store import Store


class Shortener:
    def __init__(self, domain):
        self.domain = domain
        self.store = Store()

    def shorten(self, url):
        code = self.store.find_code(url)
        if code is None:
            code = encode(self.store.next_id())
            self.store.save(code, url)
        return self.domain + code

    def expand(self, code):
        return self.store.get(code) or "not found"
`),
        f('encoder.py', `ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


def encode(number):
    """Turn a number into a short base-62 code."""
    number += 100000  # start with 3-letter codes
    code = ""
    while number:
        number, rest = divmod(number, 62)
        code = ALPHABET[rest] + code
    return code
`),
        f('store.py', `class Store:
    def __init__(self):
        self.by_code = {}
        self.by_url = {}

    def next_id(self):
        return len(self.by_code) + 1

    def save(self, code, url):
        self.by_code[code] = url
        self.by_url[url] = code

    def get(self, code):
        return self.by_code.get(code)

    def find_code(self, url):
        return self.by_url.get(url)
`),
      ],
    },
  ],
  c: [
    {
      name: 'Student Records',
      about: 'header & source files',
      main: 'main.c',
      files: [
        f('main.c', `#include <stdio.h>
#include "student.h"

int main() {
    Student list[] = {
        make_student(1, "Kiran", 82.5f),
        make_student(2, "Meena", 91.0f),
        make_student(3, "Rahul", 67.0f),
    };
    int n = sizeof(list) / sizeof(list[0]);

    for (int i = 0; i < n; i++) print_student(&list[i]);
    printf("Class average: %.2f\\n", average(list, n));
    return 0;
}
`),
        f('student.h', `#ifndef STUDENT_H
#define STUDENT_H

typedef struct {
    int id;
    char name[32];
    float marks;
} Student;

Student make_student(int id, const char *name, float marks);
void print_student(const Student *s);
float average(const Student *list, int n);

#endif
`),
        f('student.c', `#include <stdio.h>
#include <string.h>
#include "student.h"

Student make_student(int id, const char *name, float marks) {
    Student s;
    s.id = id;
    strncpy(s.name, name, sizeof(s.name) - 1);
    s.name[sizeof(s.name) - 1] = '\\0';
    s.marks = marks;
    return s;
}

void print_student(const Student *s) {
    printf("%d. %-6s %.1f %s\\n", s->id, s->name, s->marks, s->marks >= 75 ? "(distinction)" : "");
}

float average(const Student *list, int n) {
    float total = 0;
    for (int i = 0; i < n; i++) total += list[i].marks;
    return n ? total / n : 0;
}
`),
      ],
    },
  ],
  cpp: [
    {
      name: 'Shapes (polymorphism)',
      about: 'header & source files',
      main: 'main.cpp',
      files: [
        f('main.cpp', `#include <iostream>
#include <memory>
#include <vector>
#include "shapes.h"
using namespace std;

int main() {
    vector<unique_ptr<Shape>> shapes;
    shapes.push_back(make_unique<Circle>(2.0));
    shapes.push_back(make_unique<Rectangle>(3.0, 4.0));

    double total = 0;
    for (const auto& s : shapes) {
        cout << s->name() << " area = " << s->area() << endl;
        total += s->area();
    }
    cout << "Total area = " << total << endl;
    return 0;
}
`),
        f('shapes.h', `#ifndef SHAPES_H
#define SHAPES_H

#include <string>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
    virtual std::string name() const = 0;
};

class Circle : public Shape {
    double r;
public:
    explicit Circle(double r);
    double area() const override;
    std::string name() const override;
};

class Rectangle : public Shape {
    double w, h;
public:
    Rectangle(double w, double h);
    double area() const override;
    std::string name() const override;
};

#endif
`),
        f('shapes.cpp', `#include "shapes.h"

Circle::Circle(double r) : r(r) {}
double Circle::area() const { return 3.14159 * r * r; }
std::string Circle::name() const { return "Circle"; }

Rectangle::Rectangle(double w, double h) : w(w), h(h) {}
double Rectangle::area() const { return w * h; }
std::string Rectangle::name() const { return "Rectangle"; }
`),
      ],
    },
  ],
  javascript: [
    {
      name: 'Task Manager',
      about: 'modules with require',
      main: 'main.js',
      files: [
        f('main.js', `const TaskStore = require("./store");

const store = new TaskStore();
store.add("Finish DSA sheet", "high");
store.add("Update resume", "medium");
store.add("Watch React class", "low");
store.complete(1);

console.log("Pending tasks:");
store.pending().forEach(t => console.log(" -", t.toString()));
console.log("Done:", store.done().length);
`),
        f('task.js', `class Task {
  constructor(id, title, priority) {
    this.id = id;
    this.title = title;
    this.priority = priority;
    this.done = false;
  }

  toString() {
    return \`#\${this.id} \${this.title} [\${this.priority}]\`;
  }
}

module.exports = Task;
`),
        f('store.js', `const Task = require("./task");
const { byPriority } = require("./sort");

class TaskStore {
  constructor() {
    this.tasks = [];
  }

  add(title, priority) {
    const task = new Task(this.tasks.length + 1, title, priority);
    this.tasks.push(task);
    return task;
  }

  complete(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) task.done = true;
  }

  pending() {
    return this.tasks.filter(t => !t.done).sort(byPriority);
  }

  done() {
    return this.tasks.filter(t => t.done);
  }
}

module.exports = TaskStore;
`),
        f('sort.js', `const order = { high: 0, medium: 1, low: 2 };

function byPriority(a, b) {
  return order[a.priority] - order[b.priority];
}

module.exports = { byPriority };
`),
      ],
    },
  ],
};

/** All starter projects per language, as listed in the Examples menu. */
export const starterProjects = Object.fromEntries(
  (Object.keys(baseProjects) as LanguageId[]).map(id => [id, [...baseProjects[id], ...moreProjects[id]]]),
) as Record<LanguageId, StarterProject[]>;
