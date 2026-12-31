/* Everything you are likely to edit: words, links and images. */

/** The hero photo, cut out of its background. Only the flowers turn to colour, on hover and scroll. */
export const PORTRAIT = {
  muted: './aishvi-mono.webp',
  flowers: './flowers-colour.webp',
  alt: 'Aishvi Rajput with a big smile, holding a bouquet of white, pink and purple flowers',
};

export const NAV = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export const HERO = {
  /* One half sits on each side of her. */
  heading: ["Hi, I'm", 'Aishvi'],
  statement: 'I design for all: every age, every body, every ability.',
  details: ['UX/UI Designer', 'Purdue University', 'Open to Summer 2027 internships'],
};

export const EMAIL = 'aishviwork@gmail.com';

/** Two lines that slide past each other as you scroll. */
export const STRIPS = [['Design for all'], ['Every age', 'Every body', 'Every ability']];

export const ABOUT_TEXT =
  "I'm studying UX Design at Purdue University, with a strong interest in accessibility technology. I want my designs to work well and be a pleasure to look at. I also love connecting with people over a good conversation.";

/** The scrapbook under it. Pictures are in public/me. */
export const STORY = {
  title: 'I’ve always lived outside my comfort zone.',
  text: 'I moved out of home at 13 to live at a residential school. Then I moved abroad for my undergraduate degree.',
  learnTitle: 'I’m always learning something new.',
  learnText: 'I have a lot of hobbies, and I like making all sorts of things. These are the ones I keep coming back to.',
  hobbies: ['Art', 'Crochet', 'Guitar'],
  photos: {
    yellow: { src: './me/yellow.webp', alt: 'Aishvi in a yellow embroidered shirt on a wide lawn, a hand raised to her ear', caption: 'Go on, I’m listening.' },
    rangoli: { src: './me/rangoli.webp', alt: 'Aishvi lighting small oil lamps beside a large pink, yellow and white rangoli', caption: 'Rangoli and diyas' },
    balloon: { src: './me/balloon.webp', alt: 'Aishvi smiling and holding up a green balloon dog', caption: 'One balloon dog' },
  },
};

/** Each skill shows a piece of real work and opens the project it came from. */
export const SKILLS = [
  { id: 'research', name: 'User research', text: 'Listening first, then sorting what I hear into what matters.', project: 'voyni', from: 'Voyni' },
  { id: 'access', name: 'Accessible design', text: 'Big targets, high contrast, support for every body.', project: 'avts', from: 'the transfer system' },
  { id: 'proto', name: 'Wireframes and prototypes', text: 'From gray boxes to something you can tap.', project: 'voyni', from: 'Voyni' },
  { id: 'concept', name: 'Product concepts', text: 'Pencil first, then critique, then again.', project: 'dentiq', from: 'DentIQ' },
];
export const HANDMADE = [
  { big: '10 ft', what: 'totem pole', how: 'Carved and painted alone, over six months.' },
  { big: '30 x 30 ft', what: 'sand sculpture', how: 'Led a team of 20 for a week.' },
  { big: 'Under 6 hours', what: 'wire and organza garment', how: 'Team of three. Judges’ Special Mention.' },
];
export const TOOLS = ['Figma', 'FigJam', 'Qualtrics', 'Tableau', 'Excel', 'HTML', 'CSS', 'JavaScript', 'Python'];

/** The end of the page. Paste a full web address between the quotes and its button appears. */
export const CONTACT = { heading: 'Let’s talk', text: 'I’m looking for a Summer 2027 internship in UX or product design. Say hello.', place: 'West Lafayette, Indiana' };
export const LINKEDIN = '';
export const RESUME = '';

/** image: swap the drawing for your own picture, for example './my-photo.jpg' placed in the public folder.
    href: add a link and a "Live Project" button appears. */
export interface Sketch { src: string; alt: string; back: string | string[] }

export interface Project {
  name: string; category: string; href: string; text: string; points: string[];
  /** Used in the web address: small letters only. */
  id: string;
  /** The project's colour. Its whole page is mixed from it. */
  tone: string;
  /** Which flower it grows from: red, mint or gold (public/flowers). */
  flower: string;
  /** The picture on its card, and the one short line under its name. */
  cover: string; line: string;
  image?: string; alt?: string;
  /** Three or five sketches (the first is tall), or four phone screens, laid out as a collage. "back" is what shows when one flips.
      */
  sketches?: Sketch[];
}

export const PROJECTS: Project[] = [
  {
    name: 'Adaptive Vehicle Transfer System', id: 'avts', tone: '#d9607a', flower: 'red', cover: './art/avts-model.webp', line: 'From wheelchair to car seat, without being carried.',
    category: 'Assistive product', href: '',
    sketches: [
      { src: './art/avts-page.webp', alt: 'Pencil sketches of the wheelchair from the front and the side, with handwritten labels for the handles, backrest, hand rest, push bar, PTFE-covered bench that moves out like a drawer, auto-deploy stable legs, rear wheels, actuator lifting system, stable platform and foot rests',
        back: ['Wheelchair handles', 'Backrest', 'Hand rest', 'Seat cushion', 'Push bar', 'PTFE-covered bench', 'Auto-deploy stable legs', 'Rear wheels', 'Actuator lifting system', 'Stable platform for lifts', 'Foot rests'] },
      { src: './art/avts-ink.webp', alt: 'Ink sketch of the wheelchair with its bench slid out to the side', back: 'The bench moves out like a drawer.' },
      { src: './art/avts-transfer.webp', alt: 'Pencil sketch of the bench reaching from the wheelchair to a car seat', back: 'It reaches from the wheelchair to the car seat.' },
    ],
    text: 'A concept for moving from a wheelchair into a vehicle, refined through research and critique.',
    points: ['Pivot arm bridge platform', 'Scissor-lift column', 'Hip guide rails', 'Rear grab bar', 'Stabilizer legs'],
  },
  {
    name: 'DentIQ', id: 'dentiq', tone: '#4fae9c', flower: 'mint', cover: './art/card-dentiq.webp', line: 'A smart toothbrush and app that show what you missed.',
    category: 'Product and app', href: '',
    sketches: [
      { src: './art/dentiq-app.webp', alt: 'Pencil sketch of the toothbrush with AI sensors, linked by arrows to four app screens: a smile score of 88 with brushing duration and coverage, a tooth map marking a potential cavity and where flossing is required, a recharge screen, and a parent screen with a score for each child',
        back: ['AI sensors', 'Smile score', 'Brushing duration', 'Coverage', 'Potential cavity alerts', 'Flossing reminders', 'Recharge status', 'Parent controls'] },
      { src: './art/dentiq-marker.webp', alt: 'Marker drawing of the toothbrush cut open, showing the paste pod in the handle, a tube running up to the brush head, and floss at the base', back: 'Paste travels from the pod in the handle up to the brush head.' },
      { src: './art/dentiq-parts.webp', alt: 'Pencil sketch of the toothbrush twisting apart into head and handle, with a close-up of the spring-loaded push mechanism', back: 'The handle twists apart, and a push sends the paste up.' },
    ],
    text: 'An AI-powered sustainable toothbrush with a companion app for oral health.',
    points: ['AI sensor chip', 'Foam paste pod', 'Lightweight metal body', 'Built-in floss slot'],
  },
  {
    name: 'Voyni', id: 'voyni', tone: '#c99a5b', flower: 'gold', cover: './art/card-voyni.webp', line: 'A calm companion for traveling India alone.',
    category: 'Travel app', href: '',
    sketches: [
      { src: './art/voyni-home.webp', alt: 'Wireframe of the home screen: location, date and a good morning greeting above cards for the trip', back: 'Good morning: your place, date and trip at a glance.' },
      { src: './art/voyni-status.webp', alt: 'Wireframe of the current status screen, which reads: You are in a calm zone', back: 'Current status: know when you’re in a calm zone.' },
      { src: './art/voyni-story.webp', alt: 'Wireframe of the screen titled Your story so far, Rishikesh, day 3, with the Memories tab open', back: 'Your story so far: memories kept day by day.' },
      { src: './art/voyni-budget.webp', alt: 'Wireframe of the screen titled Today’s spending, Rishikesh, day 3, with the Budget tab open', back: 'Today’s spending, one tab away.' },
    ],
    text: 'A calm companion app for people traveling India alone.',
    points: ['Safety', 'Budget', 'Memories'],
  },
];
