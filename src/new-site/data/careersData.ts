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
    title: 'Story and screenplay',
    roles: [
      {
        id: 'story-writer',
        title: 'Story Writer',
        summary: 'Find the idea, the characters and the ending for short films and ad films.',
        work: ['Pitch concepts and loglines', 'Develop characters and story worlds', 'Shape brand briefs into stories people remember'],
        bring: 'Two or three original stories, in Tamil or English.',
      },
      {
        id: 'screenplay-writer',
        title: 'Screenplay Writer',
        summary: 'Turn a story into scenes, dialogue and a shot list that an AI production can follow.',
        work: ['Write scenes and dialogue', 'Break scripts into shots', 'Revise with the director as shots come back'],
        bring: 'One screenplay sample, any length.',
      },
    ],
  },
  {
    title: 'Direction and ad shoots',
    roles: [
      {
        id: 'ai-film-director',
        title: 'AI Film Director',
        summary: 'Direct short films made with generative AI, from first storyboard to final cut.',
        work: ['Set the look, pace and performance', 'Direct camera, light and blocking shot by shot', 'Keep characters and locations consistent'],
        bring: 'A film, reel or storyboard you directed.',
      },
      {
        id: 'ad-shoot-cinematographer',
        title: 'Ad Shoot Cinematographer',
        summary: 'Shoot products, people and places for ad films, and plates that we extend with AI.',
        work: ['Plan and light ad shoots', 'Capture live-action footage and plates', 'Match real footage with AI-generated shots'],
        bring: 'A showreel or a few finished ads.',
      },
    ],
  },
  {
    title: 'AI film-making',
    roles: [
      {
        id: 'ai-video-artist',
        title: 'AI Video Artist',
        summary: 'Create the shots: characters, environments and motion made with generative tools.',
        work: ['Build character and location references', 'Generate and refine video shots', 'Fix continuity between shots'],
        bring: 'AI video or image work, with a note on how you made it.',
      },
      {
        id: 'agentic-ai-workflow-engineer',
        title: 'Agentic AI Workflow Engineer',
        summary: 'Build AI agents that take repetitive production work off the film team.',
        work: ['Automate steps from script to shot list to edit', 'Connect AI models, storage and review tools', 'Keep a person in charge of every creative decision'],
        bring: 'An automation, agent or tool you built.',
      },
    ],
  },
  {
    title: 'Edit and sound',
    roles: [
      {
        id: 'video-editor',
        title: 'Video Editor',
        summary: 'Cut short films, ads and vertical videos that hold attention to the last frame.',
        work: ['Edit AI-generated and live-action footage', 'Colour, titles and finishing', 'Deliver for cinema, YouTube and Reels'],
        bring: 'A reel or three finished edits.',
      },
      {
        id: 'audio-engineer',
        title: 'Audio Engineer',
        summary: 'Give the film its voice: dialogue, sound design, music and the final mix.',
        work: ['Record and clean voices', 'Design sound effects and ambience', 'Mix and master for every platform'],
        bring: 'Mixes or sound design samples.',
      },
    ],
  },
];

export const CAREER_ROLES = CAREER_GROUPS.flatMap((g) => g.roles);

const template = (role: string) =>
  [`Role: ${role}`, 'Name:', 'City:', 'Phone:', 'Portfolio or work link:', 'Can start from:', '', 'About me:', ''];

export function applyLinks(role: string) {
  const subject = `Application: ${role}`;
  return {
    email: `mailto:${CONTACT_EMAILS.join(',')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(template(role).join('\r\n'))}`,
    whatsapp: `https://wa.me/917305484337?text=${encodeURIComponent([subject, '', ...template(role).slice(1)].join('\n'))}`,
  };
}
