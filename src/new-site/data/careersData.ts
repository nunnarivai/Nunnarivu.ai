import { CONTACT_EMAILS } from './enterpriseData';

export interface CareerRole {
  id: string;
  title: string;
  summary: string;
  work: string[];
  bring: string;
}

export interface CareerGroup {
  title: string;
  /** Which part of the company the roles belong to */
  team: string;
  roles: CareerRole[];
}

/** Terms shared by every role below. Update datePosted when roles are re-advertised. */
export const JOB_TERMS = {
  datePosted: '2026-12-24',
  facts: [
    ['Type', 'Internship'],
    ['Place', 'Thiruchi office, Tamil Nadu'],
    ['Stipend', 'Decided after discussion'],
    ['Start', 'Urgent, apply now'],
  ],
} as const;

/** Open roles on /careers and the homepage. Delete a role here to close it everywhere. */
export const CAREER_GROUPS: CareerGroup[] = [
  {
    title: 'AI and software solutions',
    team: 'Nunnarivu.ai',
    roles: [
      {
        id: 'ai-engineer',
        title: 'AI Engineer',
        summary: 'Build AI features into software that companies use every day.',
        work: [
          'Connect language, vision and speech models to business software',
          "Build assistants that answer from a company's own documents",
          'Test answers for accuracy, speed and cost',
        ],
        bring: 'An AI project you built, with a link or code.',
      },
      {
        id: 'agentic-ai-workflow-engineer',
        title: 'Agentic AI Engineer',
        summary: 'Build AI agents that plan and finish multi-step work, with a person in charge.',
        work: [
          'Design agents that use tools, data and approvals',
          'Connect agents to email, CRM and internal systems',
          'Add checks, logs and human review',
        ],
        bring: 'An agent, automation or tool you built.',
      },
      {
        id: 'ai-automation-engineer',
        title: 'AI Automation Engineer',
        summary: 'Take repetitive work off industry teams by automating how it flows.',
        work: [
          'Map how a team works today',
          'Build automations with APIs, scripts and AI models',
          'Keep them running and measure the hours saved',
        ],
        bring: 'A workflow you automated, and what it replaced.',
      },
      {
        id: 'machine-learning-engineer',
        title: 'Machine Learning Engineer',
        summary: 'Train and test models on real industry data, from images to sensor readings.',
        work: [
          'Prepare and label data',
          'Train, compare and tune models',
          'Put working models behind an API',
        ],
        bring: 'A model or notebook you made, with its results.',
      },
      {
        id: 'full-stack-developer-ai',
        title: 'Full Stack Developer, AI Products',
        summary: "Build the web apps and dashboards that put our AI in people's hands.",
        work: [
          'Build interfaces with React',
          'Write APIs and work with databases',
          'Ship, monitor and improve live products',
        ],
        bring: 'A live app or a GitHub link.',
      },
      {
        id: 'prompt-engineer',
        title: 'Prompt Engineer',
        summary: 'Write and test the instructions that make AI give reliable results.',
        work: [
          'Design prompts for business tasks',
          'Compare models and score their answers',
          'Build prompt libraries that teams can reuse',
        ],
        bring: 'Three prompts you are proud of, with their results.',
      },
    ],
  },
  {
    title: 'AI training',
    team: 'Nunnarivu.ai Academy',
    roles: [
      {
        id: 'ai-trainer',
        title: 'AI Trainer',
        summary: 'Teach students and working teams to use AI on real tasks.',
        work: [
          'Run hands-on AI workshops',
          'Guide learners through real projects',
          'Answer questions in Tamil and English',
        ],
        bring: 'A short video of you explaining one AI topic.',
      },
      {
        id: 'ai-curriculum-developer',
        title: 'AI Curriculum Developer',
        summary: 'Turn fast-moving AI tools into clear lessons and projects.',
        work: [
          'Plan courses for students and industry teams',
          'Write lessons, exercises and project briefs',
          'Update material as tools change',
        ],
        bring: 'One lesson or tutorial you wrote.',
      },
      {
        id: 'industry-ai-program-coordinator',
        title: 'Industry AI Program Coordinator',
        summary: 'Connect companies and colleges with the AI training they need.',
        work: [
          'Learn what skills each company or college needs',
          'Plan batches, schedules and trainers',
          'Track learner progress and feedback',
        ],
        bring: 'An event, course or team you organised.',
      },
    ],
  },
];

export const CAREER_ROLES = CAREER_GROUPS.flatMap((g) => g.roles);

export const careerTeam = (id: string) =>
  CAREER_GROUPS.find((g) => g.roles.some((r) => r.id === id))?.team ?? 'Nunnarivu.ai';

const template = (role: string) =>
  [`Role: ${role}`, 'Name:', 'City:', 'Phone:', 'Project, GitHub or work link:', 'Can start from:', '', 'About me:', ''];

export function applyLinks(role: string) {
  const subject = `Application: ${role}`;
  return {
    email: `mailto:${CONTACT_EMAILS.join(',')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(template(role).join('\r\n'))}`,
    whatsapp: `https://wa.me/917305484337?text=${encodeURIComponent([subject, '', ...template(role).slice(1)].join('\n'))}`,
  };
}
