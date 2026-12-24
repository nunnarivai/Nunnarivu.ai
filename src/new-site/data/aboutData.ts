/** Content for /about. Every fact here is already published elsewhere by the company. */
export const ABOUT_DIVISIONS = [
  {
    title: 'AI Business Solutions',
    image: '/assets/images/AI Business Solutions.jpeg',
    text: 'AI strategy, automation, enterprise integration and AI agents that work with the CRM, documents and support systems you already run.',
  },
  {
    title: 'Generative AI Media',
    image: '/assets/images/Generative AI Media.jpeg',
    text: 'Films, advertising, product films, voice and campaign imagery, directed by people and produced with generative AI.',
  },
  {
    title: 'Flagship Products',
    image: '/assets/images/Flagship Products.jpeg',
    text: 'Our own AI software and platforms, built for businesses that want operations to run with less manual work.',
  },
] as const;

export const ABOUT_STAGES = [
  ['Discover', 'We look at how your business actually runs: data, people, bottlenecks and the decisions that take the most time.'],
  ['Strategize', 'You get a prioritised AI roadmap tied to revenue and cost.'],
  ['Integrate', 'We connect AI to the systems you already own, without a rip-and-replace.'],
  ['Automate', 'Workflows and AI agents take over repetitive work, with people supervising the exceptions.'],
  ['Scale', 'Subscription services and ongoing support keep the system improving as you grow.'],
] as const;

export const ABOUT_FOUNDER = { name: 'Anantha Ganesh', role: 'Founder & CEO' } as const;
