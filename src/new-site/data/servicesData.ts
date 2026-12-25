import type { ContactServiceOption } from './enterpriseData';

export interface ServicePageData {
  slug: string;
  /** Name used in links, schema and breadcrumbs. */
  name: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  /** Short, direct answer to "what is this service?" Quoted by answer engines. */
  answer: string;
  image: string;
  imageAlt: string;
  imageSize: [number, number];
  contactService: ContactServiceOption;
  deliverables: string[];
  steps: [string, string][];
  workSlugs: string[];
  faqs: { question: string; answer: string }[];
}

const MEDIA = '/assets/new-site/enterprise/media-v2/images';

const CREATIVE_STEPS: [string, string][] = [
  ['Discover and brief', 'We agree the references, script, locations and brand guidelines before anything is generated.'],
  ['Characters and worlds', 'Characters, costumes, props and places are fixed on reference sheets so they stay the same in every shot.'],
  ['Production', 'We generate the video, images and audio, with an art director checking the work at each stage.'],
  ['Finishing', 'Colour, sound and final checks, then export in the sizes you need.'],
];

const BUSINESS_STEPS: [string, string][] = [
  ['Discover', 'We look at how your business runs: data, people, bottlenecks and the decisions that take the most time.'],
  ['Strategize', 'You get a prioritised AI roadmap tied to revenue and cost.'],
  ['Integrate', 'We connect AI to the systems you already own, without a rip-and-replace.'],
  ['Automate', 'Workflows and AI agents take over repetitive work, with people supervising the exceptions.'],
  ['Scale', 'Subscription services and ongoing support keep the system improving as you grow.'],
];

const PRICING = {
  question: 'How is the price decided?',
  answer:
    'Price depends on the scope, so we quote after a scoping conversation. We work on fixed-scope projects and on ongoing subscriptions. Send your brief through the enquiry form to start.',
};

const OWNERSHIP = {
  question: 'Who owns the finished work?',
  answer:
    'Ownership of the approved deliverables, and of any brand material you supply, is defined in the terms of each engagement before work starts.',
};

/** Every statement here restates something already published on the site. Do not add unverified claims. */
export const SERVICE_PAGES: ServicePageData[] = [
  {
    slug: 'ai-video-production',
    name: 'AI Video Production',
    h1: 'AI video production for brands',
    metaTitle: 'AI Video Production Company in India & UK | Nunnarivu.ai',
    metaDescription:
      'AI video production for commercials, product films and social campaigns, directed by people. Nunnarivu.ai works from Thiruchi, India and Manchester, UK.',
    answer:
      'AI video production means making commercials, product films and campaign videos with generative AI instead of a full physical shoot. At Nunnarivu.ai, people write, direct and approve every shot, and AI generates the footage. You receive finished videos with colour and sound, ready for wide, square and vertical screens.',
    image: `${MEDIA}/poster-courtyard-v3.webp`,
    imageAlt: 'Frame from a Nunnarivu.ai generated video of martial arts practice in a sunlit courtyard',
    imageSize: [1280, 720],
    contactService: 'AI Video Generation',
    deliverables: [
      'Commercials and product launch videos',
      'Social campaign cuts in 16:9, 1:1 and 9:16',
      'Shot lists and storyboards agreed before production',
      'Colour grading, sound finishing and a human quality check',
    ],
    steps: CREATIVE_STEPS,
    workSlugs: ['bizznet-commercial-ad', 'luxury-jewelry-editorial-fashion', 'historical-courtyard-martial-arts', 'agriculture-drone-heritage'],
    faqs: [
      {
        question: 'What kinds of video can you make with AI?',
        answer:
          'We make commercials, product films, brand stories, action sequences and vertical social videos. Published examples include a 40-second commercial for Bizznet and a jewellery advertisement.',
      },
      {
        question: 'Can characters and products stay the same in every shot?',
        answer:
          'Yes. We prepare reference sheets for faces, costumes, props and locations before production, and use them to keep each shot consistent.',
      },
      {
        question: 'Which formats do you deliver?',
        answer: 'Videos are exported for 16:9 widescreen, 1:1 square and 9:16 vertical, so one production can serve websites, feeds and mobile stories.',
      },
      PRICING,
    ],
  },
  {
    slug: 'ai-image-generation',
    name: 'AI Image Generation',
    h1: 'AI images for campaigns and products',
    metaTitle: 'AI Image Generation Services for Brands | Nunnarivu.ai',
    metaDescription:
      'Product images, campaign visuals and consistent character sheets made with AI under human art direction. See the work and send Nunnarivu.ai your brief.',
    answer:
      'AI image generation creates photographs, product shots and illustrated worlds from a written brief and reference images. Nunnarivu.ai uses it to produce campaign visuals, product imagery and character sheets. An art director guides the lighting, colour and composition so the whole set looks like one brand.',
    image: `${MEDIA}/img-char-sheet-v2.webp`,
    imageAlt: 'Character reference sheet showing one person from several angles and with several expressions',
    imageSize: [1400, 934],
    contactService: 'AI Image Generation',
    deliverables: [
      'Product images with studio-style lighting',
      'Campaign key art and editorial images',
      'Character sheets showing several angles and expressions',
      'Location, costume and prop boards for film and video',
    ],
    steps: CREATIVE_STEPS,
    workSlugs: ['character-continuity-studio', 'luxury-jewelry-editorial-fashion', 'agriculture-drone-heritage'],
    faqs: [
      {
        question: 'Can you create images of our own product?',
        answer:
          'Yes. Send us reference photos and your brand guidelines. We use them to set the lighting, palette and composition before producing the full set.',
      },
      {
        question: 'What is a character sheet?',
        answer:
          'A character sheet shows one character from the front, side, back and three-quarter view, with several expressions. It keeps the same face and costume across images and video.',
      },
      OWNERSHIP,
      PRICING,
    ],
  },
  {
    slug: 'ai-voice-generation',
    name: 'AI Voice Generation',
    h1: 'AI voiceovers in Tamil and English',
    metaTitle: 'AI Voiceover in Tamil & English | Nunnarivu.ai',
    metaDescription:
      'AI voiceovers for films, commercials and training in Tamil and English, checked by human editors for pace, clarity and tone. Hear samples from Nunnarivu.ai.',
    answer:
      'AI voice generation turns a written script into natural-sounding narration. Nunnarivu.ai produces voiceovers for films, commercials and training modules, with published samples in Tamil and English. A human editor reviews the pace, clarity and tone, and the volume is balanced before delivery.',
    image: '/assets/new-site/enterprise/images/voice-studio.webp',
    imageAlt: 'Studio microphone beside an audio waveform',
    imageSize: [1376, 768],
    contactService: 'AI Voice Generation',
    deliverables: [
      'Narration for documentaries and films',
      'Commercial and brand voiceovers',
      'Voice tracks for training and explainer videos',
      'Balanced audio matched to your video edit',
    ],
    steps: [
      ['Script', 'We settle the wording, pace and pauses with you.'],
      ['Voice', 'You choose a voice and style, such as documentary, storytelling or commercial.'],
      ['Review', 'A human editor checks pronunciation, clarity and tone.'],
      ['Finish', 'We balance the volume and match the narration to your video.'],
    ],
    workSlugs: ['nunnarivu-original-ai-short-film', 'chola-maritime-heritage-film'],
    faqs: [
      {
        question: 'Which languages can I hear samples in?',
        answer:
          'The samples on our home page are in Tamil and English, with male and female voices. If you need another language, tell us in your enquiry and we will confirm what is possible.',
      },
      {
        question: 'Is the voice checked by a person?',
        answer: 'Yes. A human editor reviews the pacing, clarity and brand tone of every voice track.',
      },
      {
        question: 'Can you add the voice to our existing video?',
        answer: 'Yes. We can time the narration and sound to a finished edit, or produce the video and voice together.',
      },
      PRICING,
    ],
  },
  {
    slug: 'ai-film-production',
    name: 'AI Film Production',
    h1: 'AI film production, from script to screen',
    metaTitle: 'AI Film Production Studio, Tamil Nadu & UK | Nunnarivu.ai',
    metaDescription:
      'Short films and heritage stories made with generative AI, from script and characters to colour and sound. Watch films by Nunnarivu.ai and discuss yours.',
    answer:
      'AI film production uses generative AI to create the scenes of a short film while people handle the story, direction and editing. Nunnarivu.ai runs a six-stage process: concept, script, world, characters, camera and final frame. It makes historical and large-scale scenes possible without building sets or travelling to locations.',
    image: `${MEDIA}/img-tiger-fleet-v2.webp`,
    imageAlt: 'Chola ships with tiger flags sailing through a storm, from a Nunnarivu.ai film',
    imageSize: [1400, 788],
    contactService: 'AI Movie Creation',
    deliverables: [
      'Short films from concept to final cut',
      'Historical, mythological and brand stories',
      'Characters and locations that stay consistent between scenes',
      'Colour grading, sound design and final exports',
    ],
    steps: [
      ['Concept and script', 'We shape the idea, write the script and plan the shots.'],
      ['World and characters', 'Places, costumes and faces are fixed on reference sheets.'],
      ['Camera', 'We direct the angles, movement and lighting of every shot.'],
      ['Final frame', 'Editing, colour and sound turn the shots into a finished film.'],
    ],
    workSlugs: ['chola-maritime-heritage-film', 'mahabharata-ai-prompt-engineering', 'nunnarivu-original-ai-short-film', 'chennai-cricket-storytelling', 'sk-super-tmt-exam-film'],
    faqs: [
      {
        question: 'Can AI make a complete short film?',
        answer:
          'AI generates the footage, and people do the writing, directing, editing and quality checks. Our Chola heritage film runs for almost two minutes and our introduction film for just over two minutes.',
      },
      {
        question: 'Can you bring our own script to the screen?',
        answer: 'Yes. You can bring a finished script or only an idea. We agree the script and shot list with you before production starts.',
      },
      OWNERSHIP,
      PRICING,
    ],
  },
  {
    slug: 'ai-automation',
    name: 'AI Automation',
    h1: 'AI automation for everyday business work',
    metaTitle: 'AI Automation & AI Agents for Business | Nunnarivu.ai',
    metaDescription:
      'Nunnarivu.ai builds AI automation and AI agents that work with your CRM, documents and support tools, with people supervising the exceptions.',
    answer:
      'AI automation uses AI agents and connected workflows to handle repetitive business tasks, such as moving information between systems or sorting support requests. Nunnarivu.ai connects these workflows to the CRM, document and support tools you already use. People stay in charge of exceptions and approvals.',
    image: '/assets/new-site/enterprise/images/ai-business-solutions-v1.webp',
    imageAlt: 'Colleagues working at computers in an office',
    imageSize: [1200, 800],
    contactService: 'AI Automation',
    deliverables: [
      'A review of which tasks are worth automating',
      'AI agents and workflows built around your process',
      'Connections to your CRM, documents and support tools',
      'Human approval steps and ongoing support',
    ],
    steps: BUSINESS_STEPS,
    workSlugs: ['student-mentorship-innovation'],
    faqs: [
      {
        question: 'Will it work with the software we already use?',
        answer:
          'That is the aim. We connect AI to your existing CRM, documentation, support and operational systems, so you do not have to replace them.',
      },
      {
        question: 'What is an AI agent?',
        answer:
          'An AI agent is software that can take a goal, use tools such as your CRM or documents, and complete several steps by itself. It passes anything unusual to a person.',
      },
      {
        question: 'Where should we start?',
        answer:
          'Start with one repetitive task that takes your team a lot of time. The Discover stage finds these tasks and ranks them by value before anything is built.',
      },
      PRICING,
    ],
  },
  {
    slug: 'enterprise-ai-solutions',
    name: 'Enterprise AI & Custom Software',
    h1: 'Enterprise AI and custom software',
    metaTitle: 'Enterprise AI Solutions & Custom Software | Nunnarivu.ai',
    metaDescription:
      'AI strategy, system integration and custom AI software for companies, from first roadmap to ongoing support. Talk to Nunnarivu.ai in India or the UK.',
    answer:
      'Enterprise AI solutions bring AI strategy, integration and custom software together for a whole company rather than one task. Nunnarivu.ai starts with a roadmap tied to revenue and cost, builds what your existing tools cannot do, and supports it after launch. Your files and brand assets are handled only by the people assigned to your project.',
    image: '/assets/new-site/enterprise/images/flagship-products-v1.webp',
    imageAlt: 'Illustration representing Nunnarivu.ai software products',
    imageSize: [1200, 800],
    contactService: 'Enterprise AI Solutions',
    deliverables: [
      'An AI roadmap ranked by business value',
      'Custom AI software and internal tools',
      'Integration with the systems you already run',
      'Team training through Nunnarivu.ai Academy',
    ],
    steps: BUSINESS_STEPS,
    workSlugs: ['student-mentorship-innovation'],
    faqs: [
      {
        question: 'How is this different from AI automation?',
        answer:
          'AI automation takes over a specific task or workflow. Enterprise AI covers the full picture: strategy, integration, custom software, training and support across the company.',
      },
      {
        question: 'How do you protect our data?',
        answer:
          'Files are exchanged over encrypted connections, access is limited to the staff assigned to your project, and work is reviewed by people before delivery.',
      },
      {
        question: 'Can you train our team as well?',
        answer: 'Yes. Nunnarivu.ai Academy runs practical workshops on generative media, prompt writing and AI automation, adapted to your team.',
      },
      PRICING,
    ],
  },
];
