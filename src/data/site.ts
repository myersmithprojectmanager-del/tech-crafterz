// Site-wide content. Copy comes from the current techcrafterz.com unless marked otherwise.

export const site = {
  name: 'Tech Crafterz',
  legalName: 'Tech Crafterz LLC',
  url: 'https://www.techcrafterz.com',
  tagline: 'Exclusively customized design services.',
  intro:
    'Tech Crafterz is the team you need to amplify all your professional and digital needs. From high-end development to top-notch marketing, we craft solutions for creative progress with excellence and skill.',
  phone: { display: '(734) 415-6924', tel: '+17344156924' },
  sales: { display: '(517) 994-1695', tel: '+15179941695' },
  email: 'info@techcrafterz.com',
  address: { street: '1098 Ann Arbor Rd', city: 'West Plymouth', region: 'MI', zip: '48170', country: 'US' },
  // TODO: the current site's social links are broken templates. Add the real profile URLs here.
  social: { facebook: '', twitter: '', linkedin: '' },
  // Forms post to our own Vercel function, which emails the details (see src/lib/mail.ts).
  trustpilot: 'https://www.trustpilot.com/review/techcrafterz.com',
  formEndpoint: '/api/form',
  // Live chat: paste the chatbot's link or embed hook here later. Until then the chat button shows a placeholder.
  chatUrl: '',
  stats: [
    { value: 5000, label: 'Projects delivered', display: '5k+' },
    { value: 3000, label: 'Clients satisfied', display: '3k+' },
    { value: 90, label: 'Clients returned', display: '90%' },
  ],
  guarantees: ['24/7 customer support', '100% ownership rights', 'Money back guarantee', 'Timely deliveries'],
};

export type Service = {
  slug: string;
  name: string;
  short: string;
  menu: string;
  icon: string; // svg path data, 24x24 stroke icon
  art: string; // key for ServiceArt
  title: string;
  heading: string;
  body: string;
  features: string[];
  extra?: { heading: string; body: string; features: string[] }[];
  portfolio: string[]; // portfolio categories to show
  packages: string[]; // package category keys
  seo: string;
};

export const services: Service[] = [
  {
    slug: 'website-design',
    name: 'Website design',
    menu: 'Custom sites built to convert',
    short: 'Custom websites designed around your business, built to load fast and turn visitors into clients.',
    icon: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8"/>',
    art: 'web',
    title: 'Web design and development',
    heading: 'Websites that turn your business into a branding masterpiece',
    body:
      'Our aim is simple: to build customer-centric, creative and client-focused websites that turn your business into a branding masterpiece. With excellence in web development and design, our digital minds curate innovative solutions daily to uplift your website into a bright and successful venture. Your website speaks for your brand image and markets you day and night. With easy, accessible layouts and full development and design services, our professionals are the one-stop place to get your job done on time, with creative output and a personalized design fit for your niche.',
    features: [
      'Minimum loading time with a user-friendly layout',
      'Highly responsive on all devices',
      'Browser compatibility with optimized content',
      'Clear and effective calls to action',
      'Highly shareable with top-notch layouts',
    ],
    portfolio: ['web'],
    packages: ['website'],
    seo: 'Custom website design and development by Tech Crafterz. Fast, responsive, conversion-focused websites for businesses in Michigan and worldwide.',
  },
  {
    slug: 'app-development',
    name: 'App development',
    menu: 'iOS, Android and web apps',
    short: 'Flexible, efficient and innovative custom apps that feel effortless to use.',
    icon: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    art: 'app',
    title: 'App design and development',
    heading: 'Flexible, efficient and innovative custom applications',
    body:
      'Tech Crafterz is a team of highly professional people who are all about crafting ease and innovation. From iOS to Android applications, we are deep in both the design and development side. With high-end technical knowledge and creative flair, we understand the significance of your project and craft new ideas to elevate your brand through top-notch strategy and graphic placement. From a focused, feasible layout to excellent response times, we have the professionals you need to make your app stand out.',
    features: [
      'Compatibility with all screen sizes',
      'Smooth functionality with A/B testing',
      'Optimized for peak performance',
      'Built for top-performing Android OS versions',
      'Ongoing support and maintenance',
    ],
    portfolio: ['mobile'],
    packages: ['custom'],
    seo: 'Custom iOS, Android and web app development by Tech Crafterz, with A/B testing, performance optimization and ongoing support.',
  },
  {
    slug: 'logo-design',
    name: 'Logo design',
    menu: 'Marks and full branding',
    short: 'Custom logos that reshape your brand identity.',
    icon: '<path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/>',
    art: 'logo',
    title: 'Custom logo design',
    heading: 'Custom logo design services to reshape your brand identity',
    body:
      'We offer custom logo designs that exude creativity and innovation. Our logo designers work in tandem with you to create completely customized pieces of art that resonate with your brand. Our professional designers have helped hundreds of businesses reshape their brand identity, with highly creative, unique and adaptive logo concepts that complement your brand goals and steer you towards success.',
    features: [
      'Designed from scratch, 100% unique',
      'Multiple concepts to choose from',
      'Unlimited revisions on most packages',
      'All file formats (AI, EPS, JPEG, PNG)',
      '100% ownership rights',
    ],
    portfolio: ['logo', 'branding'],
    packages: ['logo', 'collateral'],
    seo: 'Custom logo design and branding from $35. Unique concepts, unlimited revisions and full ownership rights from Tech Crafterz.',
  },
  {
    slug: 'animation',
    name: 'Animation',
    menu: '2D, 3D and video editing',
    short: 'Storytelling 2D and 3D animation that gives your brand a visual life.',
    icon: '<rect x="3" y="5" width="13" height="14" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    art: 'video',
    title: '2D and 3D animation',
    heading: 'Give your brand a visual life',
    body:
      'Instantly gather the attention of your customers through storytelling animation. Flat and 2D visuals don’t have to be boring, and we have the artistic team you need. From high-end visual branding to animation crafting, the team at Tech Crafterz designs high-end yet creatively indulgent animations. We consider every aspect that makes an impact: concept, layout and animatic visuals. Quality is our top priority, and we pay attention to every detail with vivid yet balanced designs.',
    features: [
      'Realistic and innovative 2D designs',
      'Balanced lighting, reflection and rendering quality',
      'Cost savings with security and swift delivery',
      'High-end professional output',
      'Support from all ends on your animations',
    ],
    extra: [
      {
        heading: 'Premium, visually appealing 3D animation',
        body:
          'Tell your creative story with visualization, depth and attention to every detail. From keyframes to color coordinates, we are committed to high-end results, and we follow the latest industry trends to keep innovating our animation services.',
        features: [
          'High-end reusable 3D animation characters',
          'Appealing and creative movements',
          'Out-of-the-box designs',
          'Storytelling layouts for customized branding',
          'Prompt editing, creativity and rendering',
        ],
      },
    ],
    portfolio: ['video'],
    packages: ['video'],
    seo: '2D and 3D animation, explainer videos and video editing by Tech Crafterz. Storytelling visuals from $149.',
  },
  {
    slug: 'e-commerce',
    name: 'E-commerce',
    menu: 'Online stores that sell',
    short: 'Sales and marketing made easy with an e-commerce website built to scale.',
    icon: '<path d="M4 7h16l-1.5 11a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    art: 'shop',
    title: 'E-commerce development',
    heading: 'Sales and marketing made easy with our e-commerce websites',
    body:
      'Grow your online business through professional e-commerce development and make your brand extraordinary. User experience and ease are what matter, and we are the experts you need for design, development and functionality. From a seamless design to a secure platform, we consider every detail of functionality and optimization. With a prime focus on customer retention and brand reliability, our crafterz are equipped to scale your store.',
    features: [
      'Website optimization for performance',
      'Easily manageable inventory',
      'Open and functional layout',
      'Custom programming and integrations',
      'In-house e-commerce development experts',
    ],
    portfolio: ['ecommerce'],
    packages: ['ecommerce', 'custom'],
    seo: 'E-commerce website development by Tech Crafterz. Custom online stores with secure checkout, easy inventory and room to scale. From $550.',
  },
  {
    slug: 'digital-marketing',
    name: 'Digital marketing',
    menu: 'SEO, PPC and content',
    short: 'SEO, ads and campaigns that raise engagement on every platform and bring in more sales.',
    icon: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    art: 'marketing',
    title: 'Digital marketing',
    heading: 'Connect with your customers in an instant',
    body:
      'Targeting your market and building a brand personality can take years. The digital era has changed the game, and our systematic approach makes sure you get the right results on time. With customer acquisition and strategy, we refresh your current marketing and elevate it for excellent customer retention. Invest in your brand with the right marketing approach.',
    features: [
      'Rightly targeted market and accurate channels',
      'Innovative strategies and creative designs',
      'Focused on customer conversion',
      'Increased revenue, traffic and engagement',
      'A focused audience for real results',
    ],
    extra: [
      {
        heading: 'All-rounder services',
        body:
          'The online community keeps expanding, and digital marketing reaches audiences in every niche. Our professionals are hands-on in SEO, content marketing, video production, PPC and social media marketing.',
        features: [
          'Strategies built on the latest trends and events',
          'Marketing that captures attention',
          'Quality content for unified results',
          'An in-house professional marketing team',
          'Fast delivery and valuable results',
        ],
      },
    ],
    portfolio: [],
    packages: ['seo', 'smm'],
    seo: 'Digital marketing by Tech Crafterz: SEO, PPC, content marketing and social media campaigns that grow traffic and sales.',
  },
  {
    slug: 'social-media-marketing',
    name: 'Social media marketing',
    menu: 'Social media management',
    short: 'Consistent posting, ads and engagement across your social profiles.',
    icon: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    art: 'smm',
    title: 'Social media marketing',
    heading: 'Grow your followers, sales and engagement',
    body:
      'Social media advertising is one of the most effective ways to optimize your digital marketing. Whether you need to increase sales, grow your followers or build positive engagement with people, our team plans, posts and manages your profiles and campaigns for you.',
    features: [
      'Social media audit and marketing plan',
      'Account creation and optimization',
      'Up to 8 postings per week',
      'Ad campaign and reputation management',
      'Monthly progress reports',
    ],
    portfolio: [],
    packages: ['smm'],
    seo: 'Social media marketing and management by Tech Crafterz. Audits, posting, ad campaigns and reputation management from $450.',
  },
  {
    slug: 'hosting',
    name: 'Hosting',
    menu: 'Fast, managed hosting',
    short: 'Take your website live with the click of a button.',
    icon: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    art: 'hosting',
    title: 'Hosting service',
    heading: 'Taking your website live is as simple as a click',
    body:
      'Everything you need, provided in a clear way. Website speed can slow or grow your business. Our team of experts solves technical issues to get your website up and running, and our hosting servers come with a wide range of tools for advanced users and developers.',
    features: [
      'Fast servers that keep your site quick',
      'Experts who fix technical issues for you',
      'Tools for advanced users and developers',
      'Email accounts with website packages',
      '24/7 customer support',
    ],
    portfolio: [],
    packages: ['hosting'],
    seo: 'Managed website hosting by Tech Crafterz. Fast servers, expert support and tools for developers.',
  },
];

export const reviews = [
  {
    title: 'I highly recommend this team',
    body: 'My marketing game has changed since I connected with these guys. Their digital marketing team is competent and has increased engagement on all my media platforms and profiles. I was able to make double the sales in just three months of connecting with them.',
    tag: 'Digital marketing',
  },
  {
    title: 'Super satisfied with their work',
    body: 'These guys are the absolute best! I connected with Sean, and he was super communicative and understanding throughout. I didn’t know where to start with the development and design of my website, but they made sure I understood every aspect. Even with all the changes, they stayed patient.',
    tag: 'Website',
  },
  {
    title: 'Literally crafters of perfection',
    body: 'The team at Tech Crafterz is literally crafters of perfection and ensures high quality in every aspect. The whole team was very communicative and made sure all my changes and revisions were delivered on time. I am delighted with their services!',
    tag: 'Website',
  },
  {
    title: 'Patient, honest and creative',
    body: 'Thank you so much for what you did for me. I like your work, your flexibility, cooperation and creativity. You gave me different logos to choose from, which shows how patient you are. I liked your honesty, and you were ready to take my calls anytime.',
    tag: 'Logo design',
  },
  {
    title: 'Just like I wanted it',
    body: 'Great job Tech Crafterz! I now have the website just like I wanted it. I absolutely loved the customer service and of course, the creativity and skills of their team.',
    tag: 'Website',
  },
  {
    title: 'Better than my expectations',
    body: 'I loved that the team listened to my requests every time. Their design team is amazing. I got the logo for my photography studio and it looks even better than I expected. Thank you so much!',
    tag: 'Logo design',
  },
  {
    title: 'Done in less than a week',
    body: 'Tech Crafterz is really underrated. I hired them to design a website and they did such an amazing job. They included everything I wanted and completed the whole project in less than a week.',
    tag: 'Website',
  },
  {
    title: 'Delivers on all fronts',
    body: 'I bought their services to get a website and liked how they explained everything to me and asked what I wanted included. I loved the effort they put into my website, and they completed my project in the given time.',
    tag: 'Website',
  },
];

export const process = [
  { title: 'Project plan', body: 'Jot down a project plan with us.' },
  { title: 'Package and design brief', body: 'Discuss and design the brief with our professionals.' },
  { title: 'Receive concepts', body: 'We get to the core and do the job.' },
  { title: 'Send feedback', body: 'Share your feedback and finalize every detail.' },
  { title: 'Approve revisions', body: 'Check the edits and enjoy the finished work.' },
];

export const faqs = [
  { q: 'How quickly will you reply to my quote request?', a: 'We get back to every free quote request in under 6 hours.' },
  { q: 'Do I own the work you create?', a: 'Yes. You get 100% ownership rights to everything we deliver once the project is complete.' },
  { q: 'How many revisions do I get?', a: 'Most packages include unlimited revisions on the same concept and brief. Logo revisions take about 72 to 96 hours, and website revisions about 5 to 10 business days.' },
  { q: 'How long does delivery take?', a: 'Custom design orders are delivered by email within 7 to 10 days. You can get your first logo samples within 72 hours with immediate delivery, and most logo packages offer 24-hour rush delivery for $25.' },
  { q: 'What if I’m not happy with the result?', a: 'You send feedback and approve revisions at each step. Refunds follow our money back guarantee, which depends on when you ask. See our terms and conditions for details.' },
  { q: 'Can you market my business after launch?', a: 'Yes. Our digital marketing and social media team runs SEO, ads, content and your profiles after launch.' },
];

export const portfolioCats = [
  { key: 'web', label: 'Website' },
  { key: 'ecommerce', label: 'E-commerce' },
  { key: 'logo', label: 'Logo' },
  { key: 'branding', label: 'Branding' },
  { key: 'video', label: 'Animation' },
  { key: 'mobile', label: 'Mobile app' },
];

export const money = (n: number) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
