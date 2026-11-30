import type { Guide } from '@/lib/guides';

const guide: Guide = {
  slug: 'java-developer-roadmap',
  category: 'roadmap',
  title: 'Java Developer Roadmap 2026: Core Java to Spring Boot',
  cardTitle: 'Java\nDeveloper',
  summary: 'Core Java, OOP, collections, SQL and Spring Boot in five clear phases, the most hired fresher skill set in India.',
  description: 'Java Developer roadmap for students: Core Java, OOP, collections, JDBC, SQL, Spring Boot and REST APIs in 5 months, with projects and free resources.',
  updated: '2026-11-30',
  readMinutes: 12,
  duration: '5 months',
  level: 'Beginner',
  branches: [],
  years: [2, 3, 4],
  featured: true,
  keywords: ['java', 'spring boot', 'backend', 'oop', 'hibernate', 'microservices'],
  facts: [
    ['Duration', '5 months'],
    ['Level', 'Beginner'],
    ['Daily time', '2 hours'],
    ['Best for', 'Any branch · 2nd–4th year'],
    ['Job roles', 'Java Developer · Backend'],
  ],
  before: {
    who: 'Students targeting service and product companies that hire Java developers in large numbers.',
    prerequisites: 'No coding experience needed. A laptop with JDK and an IDE (IntelliJ IDEA Community or VS Code).',
  },
  sections: [
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The roadmap',
      phases: [
        {
          title: 'Core Java',
          when: 'Weeks 1–4',
          summary: 'Language basics and problem solving.',
          tasks: ['JDK setup, compile and run', 'Data types, operators, conditions, loops', 'Methods, arrays and strings', 'Solve 30 basic programs (patterns, numbers, strings)'],
          resources: [
            { label: 'dev.java: Learn Java', href: 'https://dev.java/learn/', kind: 'docs' },
            { label: 'Practise in InfySkill Code Editor', href: '/code-editor', kind: 'tool' },
          ],
        },
        {
          title: 'OOP & exceptions',
          when: 'Weeks 5–8',
          summary: 'The concepts every Java interview starts with.',
          tasks: ['Classes, objects, constructors', 'Inheritance, polymorphism, abstraction, encapsulation', 'Interfaces and abstract classes', 'Exception handling', 'Build: library or bank management console app'],
        },
        {
          title: 'Collections, streams & DSA',
          when: 'Weeks 9–12',
          summary: 'Work with data efficiently and clear coding rounds.',
          tasks: ['List, Set, Map and when to use each', 'Generics and lambdas', 'Streams API', 'Basic DSA in Java', 'Multithreading basics'],
          resources: [{ label: 'DSA from scratch guide', href: '/guides/dsa-from-scratch', kind: 'docs' }],
        },
        {
          title: 'SQL & JDBC',
          when: 'Weeks 13–15',
          summary: 'Store and query data from Java programs.',
          tasks: ['SQL: CRUD, joins, group by, subqueries', 'JDBC: connect and run queries', 'Build: student records app with MySQL'],
          resources: [{ label: 'SQLBolt interactive lessons', href: 'https://sqlbolt.com/', kind: 'practice' }],
        },
        {
          title: 'Spring Boot & REST APIs',
          when: 'Weeks 16–20',
          summary: 'Build real back-end services the way companies do.',
          tasks: ['Spring Boot project setup', 'REST controllers and request handling', 'Spring Data JPA with a database', 'Validation, error handling and basic security', 'Build: a full REST API project and deploy it'],
          resources: [
            { label: 'Spring guides', href: 'https://spring.io/guides', kind: 'docs' },
            { label: 'InfySkill Resume Builder', href: '/resume-builder', kind: 'tool' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Jumping to Spring Boot without strong OOP and collections.',
    'Ignoring SQL. Almost every Java role needs it.',
    'Only learning theory. Write code every day.',
  ],
  faqs: [
    ['Is Java still in demand for freshers?', 'Yes. Java with Spring Boot remains one of the most hired skill sets in Indian service and product companies.'],
    ['Java or Python first?', 'If you aim for backend or service-company roles, Java is a strong choice. For data and AI roles, start with Python.'],
    ['Do I need to learn front end too?', 'Not for backend roles. To become a full stack Java developer, add React after this roadmap.'],
  ],
  related: ['full-stack-developer-roadmap', 'dsa-from-scratch', 'tcs-nqt-exam-pattern'],
  course: { title: 'Programming in Java', text: 'Learn Core Java, OOP and problem solving live with a trainer, built for placements.' },
};

export default guide;
