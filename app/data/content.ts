/**
 * All project titles, subtitles, and content.
 * Edit this file to update character and project details.
 */

export type ProjectEntry = {
  image: string;
  title: string;
  subtitle: string;
  content: string; // placeholder for future detailed content
  slug: string;
  description: string;
  demoUrl?: string;
  demoLabel?: string;
  /** When true, card links to demoUrl instead of project page */
  externalLinkOnly?: boolean;
  devpostUrl?: string;
  devpostLabel?: string;
  hackathonAwards?: string;
  /** Short one-line pitch shown under the title on the project page */
  tagline?: string;
  /** Headline numbers shown as a stat row on the project page */
  stats?: { value: string; label: string }[];
  /** Awards / recognition shown as a list on the project page */
  awards?: string[];
  /** Override aspect ratio for thumbnail, e.g. "1141/720" (default: "1141/652") */
  aspectRatio?: string;
};

export type CharacterEntry = {
  id: number;
  name: string;
  slug: string;
  projectsFolder: string;
  image: string;
  banner: string;
  color: string;
  secondaryColor: string;
  thirdColor: string;
  titleImage: string;
  projects: ProjectEntry[];
};

export const uiStrings = {
  selectCharacter: "Select your Ethan",
  clickToEnter: "[Click to enter]",
};

export const characters: CharacterEntry[] = [
  {
    id: 1,
    name: "adventurer",
    slug: "adventurer",
    projectsFolder: "adventure",
    image: "/adventurer.png",
    banner: "/adventurer-banner.png",
    color: "#CBBEFF",
    secondaryColor: "#FFE8BE",
    thirdColor: "#FE4A01",
    titleImage: "/adventurer-title.png",
    projects: [
      {
        image: "/projects/adventure/mount-kilimanjaro/thumbnail.JPG",
        title: "Mount Kilimanjaro",
        subtitle: "Summiting the tallest peak in Africa",
        content: "",
        slug: "mount-kilimanjaro",
        aspectRatio: "1000/1000",
        description: "A seven-day summit of Uhuru Peak, the highest point in Africa at 5,895 meters. The climb traversed five climate zones from rainforest to arctic summit.",
        demoUrl: "https://www.instagram.com/p/DPDJk9MEZPx/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
        externalLinkOnly: true,
      },
      {
        image: "/projects/adventure/japan/thumbnail.jpg",
        title: "Japan",
        subtitle: "Connecting with nature and culture",
        content: "",
        slug: "japan",
        aspectRatio: "1000/1200",
        description: "Spent 2 weeks in Japan exploring Kyoto and Tokyo. Ate lots of ramen and japanese curry. Spent every night with locals. Was on Japanese National Television.",
        demoUrl: "https://www.instagram.com/p/DFolC-fSof1/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
        externalLinkOnly: true,
      },
      {
        image: "/projects/adventure/china/thumbnail.jpeg",
        title: "China",
        subtitle: "2 week solo trip",
        content: "",
        slug: "china",
        description: "Exploring the Great Wall and the diverse landscapes and cultures of China.",
        demoUrl: "https://www.instagram.com/p/DGE3m_4Jwzm/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
        externalLinkOnly: true,
      },
      {
        image: "/projects/adventure/free-diving/thumbnail.webp",
        title: "Free Diving",
        subtitle: "Dove 70 feet down on a single breath",
        content: "",
        slug: "free-diving",
        description: "Exploring underwater worlds on a single breath. Training and diving in various locations.",
        demoUrl: "https://www.youtube.com/watch?v=re4HLHSIwW8",
        externalLinkOnly: true,
      },
      {
        image: "/projects/adventure/bucket-list/thumbnail.jpg",
        title: "And more...",
        subtitle: "Check out my bucket list",
        content: "",
        slug: "bucket-list",
        description: "My bucket list of adventures and experiences.",
        demoUrl: "https://melodic-mistake-784.notion.site/Bucket-List-6d33ce8d01bd4875be5e7eda05067515?source=copy_link",
        externalLinkOnly: true,
      },
    ],
  },
  {
    id: 2,
    name: "engineer",
    slug: "engineer",
    projectsFolder: "engineer",
    image: "/engineer.png",
    banner: "/engineer-banner.png",
    color: "#4300DE",
    secondaryColor: "#FFE8BE",
    thirdColor: "#FFE8BE",
    titleImage: "/engineer-title.png",
    projects: [
      {
        image: "/projects/engineer/chatdb/thumbnail.png",
        title: "ChatDB",
        subtitle: "Turn your data into a chat dashboard",
        content: "",
        slug: "chatdb",
        description:
          "Upload a CSV or SQLite database and just ask for the charts, tables, and answers you want, then pin and rearrange them into a live dashboard. No code needed, and your dashboards also work inside AI assistants like Claude and ChatGPT.",
        demoUrl: "https://www.chatdb.io/",
        demoLabel: "Try It",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/memes-business/thumbnail.png",
        title: "Memes.Business",
        subtitle: "Create, share, and battle memes in seconds",
        content: "",
        slug: "memes-business",
        aspectRatio: "1200/630",
        description:
          "Describe a situation and AI turns it into a meme, or let it pick a template for you. Then send memes into battle, where people vote for the funnier one.",
        demoUrl: "https://www.memes.business/",
        demoLabel: "Make a Meme",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/access-ai/thumbnail.png",
        title: "Access AI",
        subtitle: "Best use of TinyFish and Yutori in Creative Corner hackathon",
        content: "",
        slug: "access-ai",
        description:
          "The internet is broken for 1.3 billion people. 96% of the top 1 million homepages fail basic accessibility standards. AccessAI autonomously browses like a visually impaired user, identifies violations, and exports findings to Linear—fixing the problem before a human even notices.",
        demoUrl: "https://tryaccessai.com",
        demoLabel: "Try Product",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/science-of-everything/thumbnail.png",
        title: "Science of Everything",
        subtitle: "Full production site for a paid contract",
        content: "",
        slug: "science-of-everything",
        description: "Full production website for a paid contract. A comprehensive platform.",
        demoUrl: "https://thescienceofeverything.vercel.app/",
        demoLabel: "View Website",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/interview-ai/thumbnail.png",
        title: "Interview AI",
        subtitle: "200+ Users, spread through word of mouth",
        content: "",
        slug: "interview-ai",
        description: "AI-powered mock interview practice platform. Sharpen your interview skills with realistic AI-driven technical and behavioral interviews.",
        demoUrl: "https://dontbombtheinterview.vercel.app",
        demoLabel: "Try It",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/sound-search/thumbnail.png",
        title: "Sound Search",
        subtitle: "50+ Users, spread through Berkeley clubs, music production tool",
        content: "",
        slug: "sound-search",
        description: "Search for sounds using AI-powered similarity matching. Find the perfect sound for your project.",
        demoUrl: "https://sound-search.vercel.app",
        demoLabel: "Try it",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/beat-the-market/thumbnail.png",
        title: "Beat the Market",
        subtitle: "Prediction Market betting game",
        content: "",
        slug: "beat-the-market",
        description:
          "Test your prediction skills against real market data. A game where you predict market outcomes and compete on the leaderboard.",
        demoUrl: "https://beatthemarket.xyz/",
        demoLabel: "Play Now",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/sketchy-business/thumbnail.png",
        title: "Sketchy Business",
        subtitle: "A fast-paced drawing and guessing game",
        content: "",
        slug: "sketchy-business",
        description: "A multiplayer drawing and guessing game where players sketch prompts and race to guess what others are drawing.",
        demoUrl: "https://sketchybusiness.vercel.app/",
        demoLabel: "Play Now",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/scribble-ai/thumbnail.jpg",
        title: "Scribble AI",
        subtitle: "20,000+ Downloads, #4 Product of the Day on Product Hunt, $15,000 in grants awarded",
        content: "",
        slug: "scribble-ai",
        tagline: "Bridging the accessibility gap in generative AI.",
        stats: [
          { value: "20K+", label: "Downloads" },
          { value: "800K+", label: "Pieces of content generated" },
          { value: "#4", label: "Product of the Day on Product Hunt" },
          { value: "$15K", label: "In grants awarded" },
        ],
        awards: [
          "Admitted to Berkeley SkyDeck Pad-13 (Batch 16)",
          "3rd Place, UC Launch Final Demo Day (Spring 2023)",
          "Haas Seed Fund winner",
          "Named one of Poets&Quants' 2023 Most Disruptive Business School Startups",
          "#4 Product of the Day on Product Hunt",
        ],
        description: `Scribble AI is live on iOS and Android, with over 20,000 downloads and 800,000 pieces of content generated so far.

Scribble AI gives people a mobile interface to generate customized text in 20+ pre-built formats, styles, and languages, without ever having to write a prompt. Our pre-optimized prompt engineering runs in the app's backend, so non-technical users can generate and share content in seconds with just three taps.

For people who write a lot every day, whether that's an influencer writing DMs or a sales rep making a quick pitch, the premium version tailors the pre-built prompts to their needs, delivering higher-quality content than ChatGPT, faster and cheaper.`,
        demoUrl: "https://apps.apple.com/us/app/scribble-ai/id1662081018",
        demoLabel: "Download the app now",
      },
      {
        image: "/projects/engineer/show-and-tell/thumbnail.png",
        title: "Show and Tell",
        subtitle: "Treehacks Grand Prize Winner - Most Creative Hack and Best Team",
        aspectRatio: "1132/1608",
        content: "",
        slug: "show-and-tell",
        description: "Enabling emotion and expression for the hard of hearing. A project that bridges communication gaps.",
        demoUrl: "https://devpost.com/software/show-and-tell-capturing-emotion-in-sign-language",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/enable/thumbnail.png",
        title: "Enable",
        subtitle: "Audience Choice and Best Use of OpenAI at Scale AI Hackathon",
        aspectRatio: "16/9",
        content: "",
        slug: "enable",
        description: "Enabling prosthetic development in the comfort of your own home. Making accessible medical device technology for amputees.",
        demoUrl: "https://devpost.com/software/enable-automated-generation-of-prosthetic-devices",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/tic-tac-tobot/thumbnail.png",
        title: "Tic Tac Tobot",
        subtitle: "Made a robot that physically plays tic tac toe with you using motors and magnets",
        content: "",
        slug: "tic-tac-tobot",
        description: "Made a robot that physically plays tic tac toe with you using motors and magnets.",
        demoUrl: "https://www.youtube.com/watch?v=vvE1xocyev0",
        demoLabel: "Watch Video",
        externalLinkOnly: true,
      },
      {
        image: "/projects/engineer/spotter/thumbnail.jpeg",
        title: "Spotter",
        subtitle: "Machine learning powered tool for first responders",
        aspectRatio: "3/4",
        content: "",
        slug: "spotter",
        description: "Machine learning powered tool for first responders. Helping emergency personnel with AI-assisted situational awareness.",
        demoUrl: "https://devpost.com/software/spotter-revolutionizing-disaster-relief",
        externalLinkOnly: true,
      },
    ],
  },
  {
    id: 3,
    name: "artist",
    slug: "artist",
    projectsFolder: "artist",
    image: "/artist.png",
    banner: "/artist-banner.png",
    color: "#EFFFBE",
    secondaryColor: "#800001",
    thirdColor: "#800001",
    titleImage: "/artist-title.png",
    projects: [
      {
        image: "/projects/artist/tiny-dorm/thumbnail.png",
        title: "Tiny Dorm",
        subtitle: "Bringing musicians closer together at Berkeley",
        content: "",
        slug: "tiny-dorm",
        aspectRatio: "7/4",
        description: "A collaborative music space and community at Berkeley, bringing musicians together for jam sessions and creative exchange.",
        demoUrl: "https://www.instagram.com/c.u.bclub/",
        demoLabel: "View Instagram",
        externalLinkOnly: true,
      },
      {
        image: "/projects/artist/seamonkeys/thumbnail.jpeg",
        title: "Seamonkeys",
        subtitle: "The best high school band",
        content: "",
        slug: "seamonkeys",
        aspectRatio: "1678/1594",
        description: "The best high school band. A musical project with friends.",
        demoUrl: "https://www.instagram.com/the.seamonkeys/",
        demoLabel: "View Instagram",
        externalLinkOnly: true,
      },
    ],
  },
  {
    id: 4,
    name: "misc dude",
    slug: "misc-dude",
    projectsFolder: "misc",
    image: "/misc-dude.png",
    banner: "/misc-dude-banner.png",
    color: "#FF5100",
    secondaryColor: "#FFE8BE",
    thirdColor: "#FFE8BE",
    titleImage: "/misc-dude-title.png",
    projects: [
      {
        image: "/projects/misc/freeppekc/thumbnail.jpeg",
        title: "Freeppekc",
        subtitle: "Medical non-profit supplying 3D-printed equipment to healthcare workers",
        content: "",
        slug: "freeppekc",
        aspectRatio: "1141/780",
        description: "Medical non-profit supplying 3D-printed equipment to healthcare workers. Supporting frontline workers with accessible medical equipment.",
        demoUrl: "https://freeppekc.wixsite.com/freeppekc",
        demoLabel: "View Website",
        externalLinkOnly: true,
      },
      {
        image: "/projects/misc/writings/thumbnail.png",
        title: "Writings",
        subtitle: "My essays and thoughts on Medium",
        content: "",
        slug: "writings",
        description: "My essays and thoughts on Medium.",
        demoUrl: "https://medium.com/@ethanjags1",
        demoLabel: "Read on Medium",
        externalLinkOnly: true,
      },
      {
        image: "/projects/misc/thoughts-on-life/thumbnail.png",
        title: "My thoughts on life",
        subtitle: "My podcast episode on The Magnus Effect",
        content: "",
        slug: "thoughts-on-life",
        description: "My podcast episode on The Magnus Effect",
        demoUrl: "https://open.spotify.com/episode/5DDIIZFkrtr5R65uXbHuw8?si=cc55ecdad2104847",
        demoLabel: "Listen on Spotify",
        externalLinkOnly: true,
      },
    ],
  },
];
