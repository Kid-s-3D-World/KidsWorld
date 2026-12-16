// World 9: Cosmic World & Funny Space Lab (6 3D Deep-Space Wonders + Funny Gravity Jump Lab + Cosmic Quiz — Bilingual EN/BN)
import * as THREE from 'three';
import { state, recordDiscovery } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import {
  WorldViewport,
  createStarfield,
  createFresnelGlowMesh,
  createAmbientMotes,
  createPlanetTexture,
} from '../core/three-utils.js';
import { createStudioShell, renderInspectorCard, renderQuizDrawer } from '../components/StudioLayout.js';

const COSMIC_WONDERS = [
  {
    id: 'blackhole',
    name: 'Black Hole',
    bnName: 'ব্ল্যাক হোল',
    nickname: 'The Hungry Cosmic Vacuum Cleaner!',
    bnNickname: 'মহাকাশের ক্ষুধার্ত ভ্যাকুয়াম ক্লিনার!',
    color: '#f59e0b',
    stats: [
      { label: 'Gravity', value: 'Super-Duper!' },
      { label: 'Light Escape?', value: 'Nope! 0%' },
      { label: 'Nickname', value: 'Space Vacuum' },
      { label: 'Nearest', value: '1,560 ly away' },
    ],
    bnStats: [
      { label: 'মাধ্যাকর্ষণ', value: 'সুপার শক্তিশালী!' },
      { label: 'আলো পালায়?', value: 'একদম না!' },
      { label: 'ডাকনাম', value: 'স্পেস ভ্যাকুয়াম' },
      { label: 'নিরাপদ?', value: 'অনেক দূরে!' },
    ],
    funnyEn: 'Funny Fact: If you dropped your math homework near a black hole, gravity would stretch it into a giant noodle called "spaghettification"!',
    funnyBn: 'মজার তথ্য: ব্ল্যাক হোলের কাছে তোমার হোমওয়ার্ক পড়ে গেলে সেটি টেনে লম্বা নুডলসের মতো হয়ে যাবে—বিজ্ঞানীরা এর নাম দিয়েছেন "স্প্যাগেটিফিকেশন"!',
    factsJunior: [
      'A Black Hole is a spot in space where gravity pulls SO hard that not even a flashlight beam can escape!',
      'Do not worry—the closest Black Hole is trillions of kilometers away, so Earth is 100% safe!',
      'The bright golden ring around it is super-hot glowing space dust spinning like water going down a bathtub drain!',
    ],
    factsExplorer: [
      'Black holes form when gigantic stars collapse at the end of their lives, packing huge mass into a tiny point.',
      'The glowing golden ring is an accretion disk of gas heating up to millions of degrees before crossing the Event Horizon.',
      'Gravity near a black hole is so strong it actually slows down time—1 hour there can equal years on Earth!',
    ],
    factsBn: [
      'ব্ল্যাক হোল হলো মহাকাশের এমন এক জায়গা যার টান এত বেশি যে আলো পর্যন্ত বের হতে পারে না!',
      'ভয় পেও না—সবচেয়ে কাছের ব্ল্যাক হোলও পৃথিবী থেকে লক্ষ কোটি কিলোমিটার দূরে, আমরা ১০০% নিরাপদ!',
      'চারপাশের উজ্জ্বল সোনালি বলয় হলো গরম মহাজাগতিক ধূলিকণা, যা বাথটাবের পানির মতো বনবন করে ঘুরছে!',
    ],
  },
  {
    id: 'galaxy',
    name: 'Milky Way Galaxy',
    bnName: 'মিল্কিওয়ে গ্যালাক্সি',
    nickname: 'Our Giant Spinning Star Pinwheel!',
    bnNickname: 'আমাদের বিশাল তারার চরকি!',
    color: '#6366f1',
    stats: [
      { label: 'Total Stars', value: '200 Billion+' },
      { label: 'Shape', value: 'Spiral Pinwheel' },
      { label: 'One Spin', value: '230M years' },
      { label: 'Our Address', value: 'Orion Arm' },
    ],
    bnStats: [
      { label: 'মোট তারা', value: '২০ হাজার কোটি+' },
      { label: 'আকার', value: 'ঘূর্ণায়মান চরকি' },
      { label: 'এক পাক ঘুরতে', value: '২৩ কোটি বছর' },
      { label: 'আমাদের ঠিকানা', value: 'ওরায়ন বাহু' },
    ],
    funnyEn: 'Funny Fact: Even though it is called the "Milky Way", it is NOT made of milkshakes—ancient stargazers thought its glowing white band looked like spilled milk in the sky!',
    funnyBn: 'মজার তথ্য: নাম "মিল্কিওয়ে" (দুধের পথ) হলেও ওখানে কিন্তু কোনো মিল্কশেক নেই! আকাশে সাদা দুধ ছড়ানো রাস্তার মতো দেখায় বলেই এমন নাম!',
    factsJunior: [
      'A galaxy is a giant city of stars! Our Sun and Earth live inside the Milky Way Galaxy.',
      'It holds over 200 BILLION stars spinning slowly together like a sparkly cosmic pinwheel!',
      'Look closely—the bright glowing center has the oldest, brightest stars packed together.',
    ],
    factsExplorer: [
      'Our entire Solar System zooms around the center of the Milky Way at 828,000 km/h—yet one full cosmic year takes 230 million years!',
      'The last time our Solar System was in this exact spot of the galaxy, the very first dinosaurs were just appearing on Earth!',
      'Scientists estimate there are more than 2 TRILLION other galaxies out in the universe.',
    ],
    factsBn: [
      'গ্যালাক্সি হলো কোটি কোটি তারার বিশাল শহর! আমাদের সূর্য আর পৃথিবী এই মিল্কিওয়ে গ্যালাক্সিতে থাকে।',
      'এতে ২০ হাজার কোটিরও বেশি তারা একটি ঝলমলে চরকির মতো ধীরে ধীরে ঘুরছে!',
      'আমাদের সৌরজগত শেষবার গ্যালাক্সির এই জায়গায় ছিল যখন পৃথিবীতে প্রথম ডাইনোসর এসেছিল!',
    ],
  },
  {
    id: 'nebula',
    name: 'Rainbow Nebula',
    bnName: 'রংধনু নীহারিকা',
    nickname: 'Giant Cotton-Candy Star Nursery!',
    bnNickname: 'তারাদের তুলতুলে হাওয়াই-মিঠাই নার্সারি!',
    color: '#ec4899',
    stats: [
      { label: 'Made Of', value: 'Gas & Stardust' },
      { label: 'Job', value: 'Makes Baby Stars' },
      { label: 'Colors', value: 'Pink, Cyan, Gold' },
      { label: 'Size', value: 'Light-Years Wide' },
    ],
    bnStats: [
      { label: 'কী দিয়ে তৈরি', value: 'গ্যাস ও ধূলিকণা' },
      { label: 'কাজ', value: 'ছোট্ট তারা বানানো' },
      { label: 'রং', value: 'গোলাপি, নীল, সোনালি' },
      { label: 'আকার', value: 'অনেক আলোকবর্ষ!' },
    ],
    funnyEn: 'Funny Fact: A nebula looks like giant colorful cotton candy, and it is literally a cosmic daycare where brand-new baby stars are born!',
    funnyBn: 'মজার তথ্য: নীহারিকা দেখতে বিশাল রঙিন হাওয়াই-মিঠাইয়ের মতো—আর এর ভেতরেই নতুন ছোট্ট বেবি তারার জন্ম হয়!',
    factsJunior: [
      'Nebulae are gigantic glowing clouds of colorful space gas and glittery dust.',
      'Inside these clouds, gravity gently hugs gas together until a brand-new baby star switches on and shines!',
      'Different gases glow in different rainbow colors—pink for hydrogen and turquoise for oxygen!',
    ],
    factsExplorer: [
      'Our own Sun and Earth were born inside a giant stellar nursery nebula about 4.6 billion years ago!',
      'Space telescopes like James Webb peek right through dusty nebula curtains using infrared light to photograph newborn stars.',
      'Some nebulae stretch hundreds of light-years wide—millions of times bigger than our whole Solar System.',
    ],
    factsBn: [
      'নীহারিকা হলো রঙিন গ্যাস ও চকচকে মহাজাগতিক ধুলোর বিশাল মেঘ।',
      'এই মেঘের ভেতর গ্যাস জমাট বেঁধে একসময় নতুন ছোট্ট তারা জ্বলে ওঠে!',
      'আমাদের সূর্য আর পৃথিবীর জন্মও হয়েছিল প্রায় ৪৬০ কোটি বছর আগে এমনই এক নীহারিকার ভেতর!',
    ],
  },
  {
    id: 'supernova',
    name: 'Supernova',
    bnName: 'সুপারনোভা',
    nickname: 'The Universe’s Biggest Fireworks!',
    bnNickname: 'মহাবিশ্বের সবচেয়ে বড় আতশবাজি!',
    color: '#fb7185',
    stats: [
      { label: 'Brightness', value: '1 Billion Suns!' },
      { label: 'Creates', value: 'Gold & Iron' },
      { label: 'Speed', value: '30,000 km/s' },
      { label: 'Sound?', value: 'Silent in Space!' },
    ],
    bnStats: [
      { label: 'উজ্জ্বলতা', value: '১০০ কোটি সূর্য!' },
      { label: 'তৈরি করে', value: 'সোনা ও লোহা!' },
      { label: 'বেগ', value: '৩০,০০০ কিমি/সে.' },
      { label: 'শব্দ হয়?', value: 'মহাকাশে শব্দ নেই!' },
    ],
    funnyEn: 'Funny Fact: Even though a Supernova is the biggest explosion in the universe, it makes ZERO sound because space has no air to carry sound waves—silent glittery fireworks!',
    funnyBn: 'মজার তথ্য: সুপারনোভা মহাবিশ্বের সবচেয়ে বড় বিস্ফোরণ হলেও এতে কোনো "ধুম" শব্দ হয় না! কারণ মহাকাশে বাতাস নেই—একদম নীরব ঝলমলে আতশবাজি!',
    factsJunior: [
      'When a super-giant star runs out of fuel, it throws the universe’s biggest glittery fireworks party—called a Supernova!',
      'For a few weeks, one exploding star can shine brighter than an entire galaxy of stars!',
      'Supernovas scatter shiny stardust that later makes new planets, gold rings, and even the iron in your blood!',
    ],
    factsExplorer: [
      'Almost every heavy element on Earth—including gold, silver, calcium in your bones, and iron in your blood—was forged inside ancient stars and supernovas.',
      'You are literally made of recycled stardust!',
      'After the explosion, the star’s core can become a super-dense Neutron Star or even a Black Hole.',
    ],
    factsBn: [
      'বিশাল কোনো তারার জ্বালানি ফুরিয়ে গেলে সেটি দারুণ এক আতশবাজির মতো বিস্ফোরিত হয়—একেই বলে সুপারনোভা!',
      'আমাদের হাড়ের ক্যালসিয়াম, রক্তের লোহা, আর গয়নার সোনা—সব তৈরি হয়েছে প্রাচীন সুপারনোভার ভেতর!',
      'মানে তুমি আর আমি সত্যিই তারার ধুলো (Stardust) দিয়ে তৈরি!',
    ],
  },
  {
    id: 'comet',
    name: 'Sparkly Comet',
    bnName: 'ঝলমলে ধূমকেতু',
    nickname: 'A Giant Dirty Snowball with a Tail!',
    bnNickname: 'লম্বা লেজওয়ালা উড়ন্ত বরফের বল!',
    color: '#38bdf8',
    stats: [
      { label: 'Core', value: 'Ice & Dust' },
      { label: 'Tail Length', value: 'Millions of km!' },
      { label: 'Famous One', value: 'Halley’s Comet' },
      { label: 'Tail Points', value: 'Away from Sun' },
    ],
    bnStats: [
      { label: 'কী দিয়ে তৈরি', value: 'বরফ ও ধুলো' },
      { label: 'লেজের দৈর্ঘ্য', value: 'লক্ষ লক্ষ কিমি!' },
      { label: 'বিখ্যাত', value: 'হ্যালির ধূমকেতু' },
      { label: 'লেজের দিক', value: 'সূর্যের উল্টো দিকে' },
    ],
    funnyEn: 'Funny Fact: A comet is basically a giant freezer snowball flying through space—when it gets close to the warm Sun, it starts melting and grows a sparkly million-kilometer ponytail!',
    funnyBn: 'মজার তথ্য: ধূমকেতু হলো মহাকাশে উড়ে বেড়ানো এক বিশাল বরফের লাড্ডু! সূর্যের কাছে এলেই বরফ গলে পেছনে লম্বা ঝলমলে লেজ তৈরি হয়!',
    factsJunior: [
      'Comets are icy snowballs mixed with space dust and rocks from the cold outer edge of our Solar System.',
      'When a comet swings near the warm Sun, its ice turns into glowing gas and forms two bright tails!',
      'A comet’s tail ALWAYS points away from the Sun—pushed back like hair blowing in the wind!',
    ],
    factsExplorer: [
      'Halley’s Comet visits Earth’s sky roughly every 76 years—it will return next in 2061!',
      'Comets actually grow TWO separate tails: a straight blue ion gas tail and a gently curved golden dust tail.',
      'Scientists believe icy comets hitting young Earth billions of years ago helped bring water to our oceans!',
    ],
    factsBn: [
      'ধূমকেতু হলো সৌরজগতের ঠান্ডা প্রান্ত থেকে আসা বরফ আর ধুলোর তৈরি বিশাল বল।',
      'সূর্যের রোদে গরম হলে এর পেছনে নীল গ্যাস আর সোনালি ধুলোর দুটি উজ্জ্বল লেজ তৈরি হয়!',
      'বিখ্যাত হ্যালির ধূমকেতু প্রতি ৭৬ বছর পরপর আমাদের আকাশে বেড়াতে আসে—আবার আসবে ২০৬১ সালে!',
    ],
  },
  {
    id: 'station',
    name: 'Space Station',
    bnName: 'স্পেস স্টেশন',
    nickname: 'Astronaut Floating Treehouse!',
    bnNickname: 'নভোচারীদের ভাসমান বাড়ি!',
    color: '#22c55e',
    stats: [
      { label: 'Speed', value: '28,000 km/h' },
      { label: 'Sunrises/Day', value: '16 Sunrises!' },
      { label: 'Orbit Height', value: '400 km up' },
      { label: 'Gravity', value: 'Floaty Zero-G!' },
    ],
    bnStats: [
      { label: 'গতি', value: '২৮,০০০ কিমি/ঘণ্টা' },
      { label: 'প্রতিদিন সূর্যোদয়', value: '১৬ বার!' },
      { label: 'উচ্চতা', value: '৪০০ কিমি উপরে' },
      { label: 'অভিকর্ষ', value: 'শূন্য-গ্র্যাভিটি!' },
    ],
    funnyEn: 'Funny Fact: Astronauts on the Space Station sleep zipped inside sleeping bags clipped to the WALL so they don’t accidentally float into the ceiling while dreaming!',
    funnyBn: 'মজার তথ্য: স্পেস স্টেশনে নভোচারীরা দেয়ালের সাথে স্লিপিং ব্যাগ আটকে ঘুমায়—নইলে ঘুমের মধ্যে ভাসতে ভাসতে ছাদে ধাক্কা খেত!',
    factsJunior: [
      'The International Space Station is a giant flying science house where astronauts live and float in space!',
      'It zooms around Earth so fast that astronauts see 16 sunrises and 16 sunsets EVERY SINGLE DAY!',
      'Its shiny golden wings are giant solar panels that catch sunlight to power the lights and computers.',
    ],
    factsExplorer: [
      'Orbiting 400 km above Earth at 28,000 km/h, the Space Station completes one full lap around our planet every 90 minutes.',
      'Because astronauts float in microgravity, their spines stretch slightly—making them up to 5 cm taller while living in space!',
      'Scientists aboard grow real space lettuce and test robotics to prepare for future Moon and Mars bases.',
    ],
    factsBn: [
      'আন্তর্জাতিক স্পেস স্টেশন হলো মহাকাশে ভাসমান এক দারুণ বিজ্ঞান-বাড়ি যেখানে নভোচারীরা থাকেন!',
      'এটি পৃথিবীর চারপাশে এত জোরে ঘোরে যে নভোচারীরা দিনে ১৬ বার সূর্যোদয় আর ১৬ বার সূর্যাস্ত দেখেন!',
      'মহাকাশে ভেসে থাকার কারণে নভোচারীরা কয়েক সেন্টিমিটার লম্বাও হয়ে যান!',
    ],
  },
];

const GRAVITY_WORLDS = [
  {
    id: 'earth',
    name: 'Earth',
    bnName: 'পৃথিবী',
    g: 1.0,
    jumpM: 0.5,
    padColor: '#2589f5',
    ringColor: '#38bdf8',
    funnyEn: 'Normal Earth hop! Gravity hugs your sneakers right back to the playground grass.',
    funnyBn: 'স্বাভাবিক লাফ! পৃথিবীর মাধ্যাকর্ষণ তোমাকে আদর করে আবার মাটিতে নামিয়ে আনে।',
  },
  {
    id: 'moon',
    name: 'The Moon',
    bnName: 'চাঁদ',
    g: 0.165,
    jumpM: 3.0,
    padColor: '#94a3b8',
    ringColor: '#e2e8f0',
    funnyEn: 'BOING!! 6× lighter! You float in super slow-motion and can dunk on a basketball hoop twice as tall!',
    funnyBn: 'বইং!! ৬ গুণ হালকা! চাঁদে এক লাফে তুমি বিশাল গাছের ডালে পৌঁছে যাবে!',
  },
  {
    id: 'mars',
    name: 'Mars',
    bnName: 'মঙ্গল গ্রহ',
    g: 0.38,
    jumpM: 1.3,
    padColor: '#e06d3b',
    ringColor: '#fb923c',
    funnyEn: 'Superhero trampoline hops! Nearly 3× lighter—perfect for bouncing over dusty red Martian rocks!',
    funnyBn: 'সুপারহিরো লাফ! প্রায় ৩ গুণ হালকা—মঙ্গলের লাল পাথরের ওপর দিয়ে লাফিয়ে চলা দারুণ মজা!',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    bnName: 'বৃহস্পতি',
    g: 2.53,
    jumpM: 0.2,
    padColor: '#d97706',
    ringColor: '#fbbf24',
    funnyEn: 'WHOA—Heavy Pancake Boots! You weigh 2.5× MORE here—even jumping over a tiny pebble feels like lifting a couch!',
    funnyBn: 'উফ! এখানে তোমার ওজন আড়াই গুণ বেশি! সামান্য লাফ দিতেই মনে হবে পিঠে একটা সোফা বাঁধা!',
  },
  {
    id: 'pluto',
    name: 'Pluto',
    bnName: 'প্লুটো',
    g: 0.063,
    jumpM: 7.5,
    padColor: '#38bdf8',
    ringColor: '#a5f3fc',
    funnyEn: 'WHOOSH!! 16× lighter! One tiny hop sends you soaring higher than a 2-story house—don’t sneeze too hard!',
    funnyBn: 'উইশ!! ১৬ গুণ হালকা! প্লুটোতে ছোট্ট একটা লাফ দিলেই দোতলা বাড়ির ছাদ ছাড়িয়ে উড়ে যাবে!',
  },
];

const JUMPERS = [
  { id: 'kid', name: 'Me (30 kg Kid)', bnName: 'আমি (৩০ কেজি)', kg: 30, color: '#ff6b4a' },
  { id: 'puppy', name: 'Puppy (10 kg)', bnName: 'কুকুরছানা (১০ কেজি)', kg: 10, color: '#f5a623' },
  { id: 'elephant', name: 'Elephant (5,000 kg)', bnName: 'হাতি (৫,০০০ কেজি)', kg: 5000, color: '#6366f1' },
  { id: 'pizza', name: 'Giant Pizza (1 kg)', bnName: 'বড় পিৎজা (১ কেজি)', kg: 1, color: '#18a96b' },
];

function getCosmicQuiz() {
  if (state.lang === 'bn') {
    return [
      {
        question: 'মহাকাশের কোন জিনিসটির টান এত বেশি যে আলোও পালাতে পারে না?',
        options: ['ধূমকেতু', 'ব্ল্যাক হোল', 'সূর্যমুখী', 'চাঁদ'],
        answerIndex: 1,
        highlightId: 'blackhole',
        hint: 'একে মহাকাশের ক্ষুধার্ত ভ্যাকুয়াম ক্লিনার বলে!',
        explain: 'ব্ল্যাক হোলের মাধ্যাকর্ষণ এতই প্রবল যে আলোও বের হতে পারে না!',
      },
      {
        question: 'আমাদের সূর্য আর পৃথিবী কোন গ্যালাক্সিতে থাকে?',
        options: ['চকলেট ওয়ে', 'মিল্কিওয়ে গ্যালাক্সি', 'পিজ্জা গ্যালাক্সি', 'ডাইনো গ্যালাক্সি'],
        answerIndex: 1,
        highlightId: 'galaxy',
        hint: 'এর নামে দুধের (Milky) কথা আছে!',
        explain: 'আমরা মিল্কিওয়ে গ্যালাক্সিতে থাকি—যেখানে ২০ হাজার কোটিরও বেশি তারা আছে!',
      },
      {
        question: 'চাঁদে তোমার ওজন পৃথিবীর চেয়ে কেমন হয়?',
        options: ['৬ গুণ হালকা—অনেক উঁচুতে লাফ দেওয়া যায়!', '১০০ গুণ ভারী', 'একদম একই থাকে', 'শূন্য হয়ে উড়ে যায়'],
        answerIndex: 0,
        highlightId: 'station',
        hint: 'চাঁদের মাধ্যাকর্ষণ পৃথিবীর চেয়ে ৬ ভাগের ১ ভাগ!',
        explain: 'চাঁদে ওজন ৬ গুণ কমে যায়, তাই নভোচারীরা অনেক উঁচুতে লাফিয়ে হাঁটতে পারে!',
      },
      {
        question: 'বিশাল সুপারনোভা বিস্ফোরণে মহাকাশে কেমন শব্দ হয়?',
        options: ['কান ফাটানো ধুম শব্দ', 'কোনো শব্দই হয় না (একদম নীরব!)', 'ড্রামের মতো শব্দ', 'ঘণ্টার শব্দ'],
        answerIndex: 1,
        highlightId: 'supernova',
        hint: 'মহাকাশে বাতাস আছে কি?',
        explain: 'মহাকাশে বাতাস না থাকায় শব্দ চলাচল করতে পারে না—তাই সুপারনোভা একদম নীরব আতশবাজি!',
      },
      {
        question: 'সূর্যের কাছে এলে বরফ গলে কার পেছনে লম্বা ঝলমলে লেজ তৈরি হয়?',
        options: ['ধূমকেতু (Comet)', 'ব্ল্যাক হোল', 'স্পেস স্টেশন', 'পৃথিবী'],
        answerIndex: 0,
        highlightId: 'comet',
        hint: 'একে মহাকাশের উড়ন্ত বরফের বল বলে!',
        explain: 'ধূমকেতু বরফ আর ধুলো দিয়ে তৈরি—সূর্যের তাপে এর পেছনে লম্বা উজ্জ্বল লেজ তৈরি হয়!',
      },
    ];
  }
  return [
    {
      question: 'Which cosmic wonder pulls SO hard that not even a flashlight beam can escape?',
      options: ['Sparkly Comet', 'Black Hole', 'Rainbow Nebula', 'Space Station'],
      answerIndex: 1,
      highlightId: 'blackhole',
      hint: 'Its funny nickname is the Hungry Cosmic Vacuum Cleaner!',
      explain: 'A Black Hole has super-strong gravity—not even light can escape its Event Horizon!',
    },
    {
      question: 'Which giant spinning galaxy is home to our Sun and Earth?',
      options: ['The Chocolate Way', 'The Milky Way Galaxy', 'The Pizza Spiral', 'The Dino Wheel'],
      answerIndex: 1,
      highlightId: 'galaxy',
      hint: 'Ancient stargazers thought it looked like spilled milk across the night sky!',
      explain: 'We live inside the Milky Way Galaxy alongside 200+ billion stars!',
    },
    {
      question: 'How loud is a gigantic Supernova star explosion in outer space?',
      options: ['Louder than 1,000 jets', 'Completely SILENT (zero sound!)', 'Like a giant drum', 'Like a barking dog'],
      answerIndex: 1,
      highlightId: 'supernova',
      hint: 'Remember: sound waves need air to travel—does space have air?',
      explain: 'Space has no air, so even the biggest fireworks in the universe are 100% silent!',
    },
    {
      question: 'If you weigh 30 kg on Earth, how high can you jump on the Moon?',
      options: ['6× higher in slow-motion!', 'You cannot lift your feet at all', 'Exactly the same as Earth', 'Only 1 millimeter'],
      answerIndex: 0,
      highlightId: 'station',
      hint: 'The Moon has only 1/6th of Earth’s gravity!',
      explain: 'Moon gravity is 6× weaker, making astronauts bounce like superheroes!',
    },
    {
      question: 'Which icy "dirty snowball" grows a glowing million-kilometer tail near the Sun?',
      options: ['Space Station', 'Sparkly Comet', 'Black Hole', 'Supernova'],
      answerIndex: 1,
      highlightId: 'comet',
      hint: 'Halley’s famous visitor is one of these!',
      explain: 'Comets melt in sunlight and grow twin blue gas and golden dust tails!',
    },
  ];
}

export function mountCosmicWorld(container) {
  let mode = 'wonders'; // 'wonders' | 'gravity' | 'quiz'
  let selectedId = 'blackhole';
  let selectedGravityId = 'moon';
  let selectedJumperId = 'kid';
  let paused = false;
  let viewport = null;
  let jumpBoostTime = 0;

  const isBn = state.lang === 'bn';

  const studio = createStudioShell(container, {
    worldTitle: isBn ? 'কসমিক জগত ও মজার মহাকাশ' : 'Cosmic World & Funny Space',
    themeClass: 'theme-cosmic',
    activeMode: mode,
    modes: [
      { id: 'wonders', label: isBn ? 'কসমিক বিস্ময়' : 'Cosmic Wonders' },
      { id: 'gravity', label: isBn ? 'মজার স্পেস লাফ!' : 'Funny Space Jumps!' },
      { id: 'quiz', label: t('quizMode'), isQuiz: true },
    ],
    showLabels: false,
    initialPrompt: isBn
      ? 'ব্ল্যাক হোল, গ্যালাক্সি ও ধূমকেতু ৩ডি-তে ঘোরাও—অথবা চাঁদে লাফ দিয়ে মজা দেখো!'
      : 'Spin a 3D Black Hole, Galaxy, Nebula & Comet—or jump in the Funny Space Gravity Lab!',
    onModeChange: (m) => {
      mode = m;
      rebuildMode();
    },
    onZoomIn: () => viewport?.zoomBy(0.8),
    onZoomOut: () => viewport?.zoomBy(1.25),
    onReset: () => {
      if (mode === 'gravity') viewport?.flyTo([0, 2.3, 6.8], [0, 0.7, 0], 0.8);
      else viewport?.flyTo([0, 2.2, 7.0], [0, 0, 0], 0.8);
    },
    onTogglePause: () => {
      paused = !paused;
      return paused;
    },
  });

  viewport = new WorldViewport(studio.canvasMount, {
    cameraPos: [0, 2.2, 7.0],
    target: [0, 0, 0],
    minDistance: 3.0,
    maxDistance: 15,
    envIntensity: 0.42,
  });

  const stars = createStarfield(2000, 140);
  const ambient = new THREE.HemisphereLight(0xdbeafe, 0x312e81, 0.9);
  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
  keyLight.position.set(6, 9, 7);
  const rimLight = new THREE.DirectionalLight(0xa855f7, 0.85);
  rimLight.position.set(-7, -3, -6);
  viewport.scene.add(stars, ambient, keyLight, rimLight);

  const wonderRoot = new THREE.Group();
  const gravityRoot = new THREE.Group();
  // Periodic shooting star streaking across deep space!
  const meteor = new THREE.Mesh(
    new THREE.ConeGeometry(0.06, 1.4, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
  );
  meteor.rotation.z = Math.PI / 2 + 0.35;
  viewport.scene.add(wonderRoot, gravityRoot, meteor);

  let animHook = () => {};

  function clearGroup(grp) {
    while (grp.children.length) {
      const ch = grp.children[0];
      grp.remove(ch);
      ch.traverse?.((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
    }
  }

  // =========================================================================
  // 1. Build 6 Dramatic 3D Cosmic Wonders
  // =========================================================================
  function buildWonder(id) {
    clearGroup(wonderRoot);
    animHook = () => {};

    if (id === 'blackhole') {
      const grp = new THREE.Group();
      const horizon = new THREE.Mesh(
        new THREE.SphereGeometry(1.12, 48, 48),
        new THREE.MeshBasicMaterial({ color: 0x02040a })
      );
      const lensGlow = createFresnelGlowMesh(1.24, 0xfbbf24, 1.35, 2.0);
      const outerLens = createFresnelGlowMesh(1.52, 0xf97316, 0.72, 2.8);

      // Glowing swirled accretion disk + vertical Einstein gravitational lensing arc!
      const diskInner = new THREE.Mesh(
        new THREE.RingGeometry(1.32, 2.45, 96),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
      );
      diskInner.rotation.x = Math.PI / 2 - 0.25;

      const diskOuter = new THREE.Mesh(
        new THREE.RingGeometry(2.25, 3.35, 96),
        new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
      );
      diskOuter.rotation.x = Math.PI / 2 - 0.25;

      const lensRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.42, 0.08, 16, 80),
        new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.78 })
      );

      // Polar relativistic energy jets
      const jetMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const jetTop = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.8, 20, 1, true), jetMat);
      jetTop.position.y = 2.4;
      jetTop.rotation.x = Math.PI;
      const jetBot = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.8, 20, 1, true), jetMat);
      jetBot.position.y = -2.4;

      // Spiraling cosmic snacks / rocky asteroids orbiting the horizon!
      const swirlGrp = new THREE.Group();
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const r = 1.65 + (i % 5) * 0.35;
        const rock = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.08 + (i % 3) * 0.03),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0xfde047 : 0xfb923c,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.6,
          })
        );
        rock.position.set(Math.cos(a) * r, Math.sin(a * 2) * 0.12, Math.sin(a) * r);
        swirlGrp.add(rock);
      }
      swirlGrp.rotation.x = -0.25;

      grp.add(horizon, lensGlow, outerLens, diskInner, diskOuter, lensRing, jetTop, jetBot, swirlGrp);
      wonderRoot.add(grp);

      animHook = (dt, elapsed) => {
        swirlGrp.rotation.y += dt * 1.45;
        diskInner.rotation.z -= dt * 0.7;
        diskOuter.rotation.z -= dt * 0.45;
        lensRing.rotation.y = elapsed * 0.4;
      };
    } else if (id === 'galaxy') {
      const galaxyGrp = new THREE.Group();
      const count = 2400;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const cols = new Float32Array(count * 3);
      const innerCol = new THREE.Color('#fef3c7');
      const midCol = new THREE.Color('#60a5fa');
      const outerCol = new THREE.Color('#c084fc');

      for (let i = 0; i < count; i++) {
        const arm = i % 4;
        const r = Math.pow(Math.random(), 0.72) * 3.45;
        const spinAngle = r * 1.65 + (arm / 4) * Math.PI * 2;
        const spread = (Math.random() - 0.5) * (0.28 + r * 0.2);
        const spreadZ = (Math.random() - 0.5) * (0.28 + r * 0.2);
        const y = (Math.random() - 0.5) * (0.48 * Math.exp(-r * 0.55));

        pos[i * 3] = Math.cos(spinAngle) * r + spread;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = Math.sin(spinAngle) * r + spreadZ;

        const tNorm = r / 3.45;
        const c = tNorm < 0.45 ? innerCol.clone().lerp(midCol, tNorm / 0.45) : midCol.clone().lerp(outerCol, (tNorm - 0.45) / 0.55);
        cols[i * 3] = c.r;
        cols[i * 3 + 1] = c.g;
        cols[i * 3 + 2] = c.b;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));

      const spiralPts = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 0.11,
          vertexColors: true,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );

      const bulge = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0xfffbeb })
      );
      const bulgeGlow = createFresnelGlowMesh(0.95, 0xfde68a, 1.1, 2.0);
      galaxyGrp.rotation.x = 0.48;
      galaxyGrp.add(spiralPts, bulge, bulgeGlow);
      wonderRoot.add(galaxyGrp);

      animHook = (dt) => {
        galaxyGrp.rotation.y += dt * 0.24;
      };
    } else if (id === 'nebula') {
      const nebGrp = new THREE.Group();
      const cloudDefs = [
        [0, 0, 0, 1.35, 0xec4899, 0.34],
        [-0.95, 0.45, 0.35, 1.15, 0x38bdf8, 0.3],
        [1.05, -0.35, -0.25, 1.2, 0xa855f7, 0.32],
        [0.35, 0.75, -0.5, 0.95, 0xfbbf24, 0.26],
        [-0.55, -0.65, 0.5, 1.05, 0x2dd4bf, 0.28],
      ];
      const clouds = cloudDefs.map(([x, y, z, r, col, op]) => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(r, 28, 28),
          new THREE.MeshBasicMaterial({
            color: col,
            transparent: true,
            opacity: op,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        m.position.set(x, y, z);
        m.scale.set(1.25, 0.85, 1.1);
        nebGrp.add(m);
        return m;
      });

      // Newborn sparkling baby stars inside the nursery!
      const babyStars = [];
      for (let i = 0; i < 14; i++) {
        const s = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.1 + (i % 3) * 0.04),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffffff : 0xfef08a })
        );
        s.position.set((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.8);
        s.userData.phase = Math.random() * Math.PI * 2;
        nebGrp.add(s);
        babyStars.push(s);
      }

      const dust = createAmbientMotes(90, { x: 2.8, y: 2.2, z: 2.8 }, ['#f472b6', '#38bdf8', '#fde047', '#c084fc'], 0.22);
      nebGrp.add(dust);
      wonderRoot.add(nebGrp);

      animHook = (dt, elapsed) => {
        nebGrp.rotation.y += dt * 0.16;
        clouds.forEach((c, i) => {
          c.scale.setScalar(1 + Math.sin(elapsed * 1.1 + i) * 0.07);
        });
        babyStars.forEach((s) => {
          const tw = 0.75 + Math.sin(elapsed * 4.5 + s.userData.phase) * 0.4;
          s.scale.setScalar(tw);
          s.rotation.y += dt * 2;
        });
      };
    } else if (id === 'supernova') {
      const snGrp = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 36, 36),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      const coreGlow = createFresnelGlowMesh(1.15, 0xfb7185, 1.35, 1.8);

      const wave1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.6, 0.09, 16, 80),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.82 })
      );
      wave1.rotation.x = Math.PI / 2 - 0.3;

      const wave2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.15, 0.06, 16, 80),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
      );
      wave2.rotation.set(0.6, 0.5, 0.2);

      // Bursting firework stardust rays
      const sparks = [];
      for (let i = 0; i < 42; i++) {
        const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
        const spark = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.09),
          new THREE.MeshBasicMaterial({ color: [0xfef08a, 0xfb7185, 0x38bdf8, 0xc084fc][i % 4] })
        );
        spark.userData.dir = dir;
        spark.userData.phase = Math.random();
        snGrp.add(spark);
        sparks.push(spark);
      }

      snGrp.add(core, coreGlow, wave1, wave2);
      wonderRoot.add(snGrp);

      animHook = (dt, elapsed) => {
        const pulse = 1 + Math.sin(elapsed * 4.5) * 0.14;
        core.scale.setScalar(pulse);
        wave1.rotation.z += dt * 0.8;
        wave2.rotation.y -= dt * 0.65;
        sparks.forEach((sp) => {
          const p = (elapsed * 0.45 + sp.userData.phase) % 1;
          sp.position.copy(sp.userData.dir).multiplyScalar(0.8 + p * 2.7);
          sp.scale.setScalar(Math.sin(p * Math.PI) * 1.25);
        });
      };
    } else if (id === 'comet') {
      const cometGrp = new THREE.Group();
      const iceCore = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.62, 1),
        new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.25, clearcoat: 0.8 })
      );
      iceCore.position.set(-1.35, 0.2, 0);
      const coma = createFresnelGlowMesh(0.96, 0x38bdf8, 1.1, 2.0);
      coma.position.copy(iceCore.position);

      // Twin glowing tails streaming behind!
      const ionTail = new THREE.Mesh(
        new THREE.ConeGeometry(0.72, 4.4, 28, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      ionTail.rotation.z = Math.PI / 2;
      ionTail.position.set(0.95, 0.28, 0);

      const dustTail = new THREE.Mesh(
        new THREE.ConeGeometry(0.92, 3.8, 28, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfde68a,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      dustTail.rotation.z = Math.PI / 2 - 0.18;
      dustTail.position.set(0.8, -0.08, 0.1);

      // Streaming tail glitter particles
      const tailDots = [];
      for (let i = 0; i < 36; i++) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 8, 8),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x7dd3fc : 0xfef08a })
        );
        dot.userData.phase = Math.random();
        dot.userData.spreadY = (Math.random() - 0.5) * 0.75;
        dot.userData.spreadZ = (Math.random() - 0.5) * 0.75;
        cometGrp.add(dot);
        tailDots.push(dot);
      }

      cometGrp.add(iceCore, coma, ionTail, dustTail);
      wonderRoot.add(cometGrp);

      animHook = (dt, elapsed) => {
        iceCore.rotation.y += dt * 0.9;
        iceCore.rotation.x += dt * 0.5;
        tailDots.forEach((d) => {
          const p = (elapsed * 0.7 + d.userData.phase) % 1;
          d.position.set(-1.1 + p * 4.1, 0.2 + d.userData.spreadY * p, d.userData.spreadZ * p);
          d.scale.setScalar((1 - p) * 1.1);
        });
      };
    } else {
      // Modular 3D Space Station + Waving Floating Mini Astronaut!
      const iss = new THREE.Group();
      const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.2, clearcoat: 0.85 });
      const goldSolar = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.22 });
      const blueGlass = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.08, clearcoat: 1.0, emissive: 0x0284c7, emissiveIntensity: 0.3 });

      const mainHub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.2, 24), whiteMat);
      mainHub.rotation.z = Math.PI / 2;
      const crossMod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.5, 20), whiteMat);
      const cupola = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), blueGlass);
      cupola.position.set(0, 0.78, 0);

      // 4 Golden Solar Wing Arrays
      [-1.45, -0.95, 0.95, 1.45].forEach((xPos) => {
        [-1.35, 1.35].forEach((zPos) => {
          const panel = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 1.55), goldSolar);
          panel.position.set(xPos, 0, zPos);
          iss.add(panel);
        });
      });

      // Cute floating mini astronaut tethered beside the station!
      const astro = new THREE.Group();
      const aBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.22, 10, 16), whiteMat);
      const aHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 18), whiteMat);
      aHead.position.y = 0.32;
      const aVisor = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 14), goldSolar);
      aVisor.position.set(0, 0.32, 0.11);
      astro.add(aBody, aHead, aVisor);
      astro.position.set(1.6, 0.95, 0.9);

      iss.add(mainHub, crossMod, cupola, astro);
      wonderRoot.add(iss);

      animHook = (dt, elapsed) => {
        iss.rotation.y += dt * 0.22;
        iss.rotation.z = Math.sin(elapsed * 0.8) * 0.06;
        astro.position.y = 0.95 + Math.sin(elapsed * 2.2) * 0.18;
        astro.rotation.z = Math.sin(elapsed * 1.8) * 0.22;
      };
    }
  }

  // =========================================================================
  // 2. Build Funny Space Gravity Jump Lab (3D Bouncing Astronaut + Planet Pad!)
  // =========================================================================
  const padMat = new THREE.MeshPhysicalMaterial({
    map: createPlanetTexture(['#e2e8f0', '#cbd5e1', '#94a3b8'], 'cratered'),
    color: 0x94a3b8,
    roughness: 0.65,
    clearcoat: 0.2,
  });
  const padMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 0.38, 48), padMat);
  padMesh.position.y = -1.55;
  const padRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.04, 14, 72), padRingMat);
  padRing.rotation.x = Math.PI / 2;
  padRing.position.y = -1.36;

  // Height ruler pole next to jumper (shows 1m, 2m, 3m markers!)
  const rulerPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 4.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, metalness: 0.7, roughness: 0.25 })
  );
  rulerPole.position.set(-1.75, 0.7, -0.4);
  for (let m = 0; m < 4; m++) {
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.04, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    tick.position.set(-1.6, -0.6 + m * 1.05, -0.4);
    gravityRoot.add(tick);
  }

  // Cute 3D Jumping Astronaut Figure
  const jumperGrp = new THREE.Group();
  const suitMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.18, clearcoat: 0.85 });
  const packMat = new THREE.MeshPhysicalMaterial({ color: 0xff6b4a, roughness: 0.28, clearcoat: 0.6 });
  const visorGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.16 });

  const jBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.44, 14, 24), suitMat);
  jBody.position.y = 0.62;
  const jHead = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 24), suitMat);
  jHead.position.y = 1.24;
  const jVisor = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 20), visorGold);
  jVisor.position.set(0, 1.25, 0.2);
  const jPack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.22), packMat);
  jPack.position.set(0, 0.68, -0.32);
  const jArmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.34, 10, 14), suitMat);
  jArmL.position.set(-0.44, 0.72, 0);
  jArmL.rotation.z = 0.55;
  const jArmR = jArmL.clone();
  jArmR.position.x = 0.44;
  jArmR.rotation.z = -0.55;
  const jLegL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 10, 14), packMat);
  jLegL.position.set(-0.15, 0.18, 0);
  const jLegR = jLegL.clone();
  jLegR.position.x = 0.15;
  jumperGrp.add(jBody, jHead, jVisor, jPack, jArmL, jArmR, jLegL, jLegR);
  jumperGrp.position.y = -1.36;

  gravityRoot.add(padMesh, padRing, rulerPole, jumperGrp);

  function selectWonder(id) {
    const w = COSMIC_WONDERS.find((x) => x.id === id) || COSMIC_WONDERS[0];
    selectedId = w.id;
    recordDiscovery(`cosmic:${w.id}`, isBn ? w.bnName : w.name);
    buildWonder(w.id);

    studio.bottomDock.querySelectorAll('[data-cosmic-id]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.cosmicId === id);
    });

    const title = isBn ? w.bnName : w.name;
    const sub = isBn ? w.bnNickname : w.nickname;
    const stats = isBn ? w.bnStats : w.stats;
    const facts = isBn ? w.factsBn : state.level === 'junior' ? w.factsJunior : w.factsExplorer;
    const funny = isBn ? w.funnyBn : w.funnyEn;

    renderInspectorCard(studio.drawerContent, {
      eyebrow: isBn ? 'কসমিক বিস্ময়' : 'Deep-Space Cosmic Wonder',
      title,
      subtitle: sub,
      stats,
      facts,
      speechText: `${title}. ${sub}. ${facts.join(' ')} ${funny}`,
      extraHTML: `
        <div class="funny-fact-box">
          <div class="funny-fact-badge">${isBn ? 'হাসির মজার তথ্য!' : 'Funny Giggle Fact!'}</div>
          <p>${funny}</p>
        </div>
      `,
    });
  }

  function renderWondersDock() {
    studio.bottomDock.innerHTML = `
      <div class="dock-bar" role="listbox" aria-label="Choose a cosmic wonder">
        ${COSMIC_WONDERS.map(
          (w) => `
          <button type="button" class="dock-chip ${selectedId === w.id ? 'is-active' : ''}" data-cosmic-id="${w.id}">
            <span class="dock-chip-dot" style="background:${w.color}"></span>
            <span>${isBn ? w.bnName : w.name}</span>
          </button>`
        ).join('')}
      </div>
    `;
    studio.bottomDock.querySelectorAll('[data-cosmic-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('discover');
        selectWonder(btn.dataset.cosmicId);
      });
    });
  }

  function renderGravityLab() {
    const gw = GRAVITY_WORLDS.find((x) => x.id === selectedGravityId) || GRAVITY_WORLDS[1];
    const jumper = JUMPERS.find((x) => x.id === selectedJumperId) || JUMPERS[0];
    recordDiscovery('cosmic:gravity-lab', isBn ? 'মজার স্পেস লাফ ল্যাব' : 'Funny Space Gravity Lab');

    padMat.color.set(gw.padColor);
    padRingMat.color.set(gw.ringColor);
    packMat.color.set(jumper.color);
    jumpBoostTime = 0.01;

    const spaceWeight = Math.max(0.1, Number((jumper.kg * gw.g).toFixed(1)));
    const funnyText = isBn ? gw.funnyBn : gw.funnyEn;

    studio.bottomDock.innerHTML = `
      <div class="dock-bar" role="listbox" aria-label="Choose a gravity world">
        ${GRAVITY_WORLDS.map(
          (g) => `
          <button type="button" class="dock-chip ${selectedGravityId === g.id ? 'is-active' : ''}" data-grav-id="${g.id}">
            <span class="dock-chip-dot" style="background:${g.padColor}"></span>
            <span>${isBn ? g.bnName : g.name}</span>
          </button>`
        ).join('')}
      </div>
    `;
    studio.bottomDock.querySelectorAll('[data-grav-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('discover');
        selectedGravityId = btn.dataset.gravId;
        renderGravityLab();
      });
    });

    renderInspectorCard(studio.drawerContent, {
      eyebrow: isBn ? 'মজার মাধ্যাকর্ষণ পরীক্ষা' : 'Funny Space Gravity Lab',
      title: isBn ? `${gw.bnName}-এ লাফ দাও!` : `Jump on ${gw.name}!`,
      subtitle: isBn
        ? `${jumper.bnName} → এখানে ওজন মাত্র ${spaceWeight} কেজি!`
        : `${jumper.name} weighs ${spaceWeight} kg on ${gw.name}!`,
      stats: [
        { label: isBn ? 'পৃথিবীতে ওজন' : 'Earth Weight', value: `${jumper.kg} kg` },
        { label: isBn ? `${gw.bnName}-এ ওজন` : `On ${gw.name}`, value: `${spaceWeight} kg` },
        { label: isBn ? 'লাফের উচ্চতা' : 'Jump Height', value: `${gw.jumpM} m` },
        { label: isBn ? 'মাধ্যাকর্ষণ' : 'Gravity', value: `${gw.g}×` },
      ],
      facts: [funnyText],
      speechText: `${isBn ? gw.bnName : gw.name}. ${funnyText}`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">${isBn ? 'কে লাফ দেবে বেছে নাও!' : 'Pick Who Jumps!'}</div>
          <div class="toggle-grid">
            ${JUMPERS.map(
              (j) => `
              <button type="button" class="toggle-pill-btn ${selectedJumperId === j.id ? 'is-active' : ''}" data-jumper-id="${j.id}">
                ${isBn ? j.bnName : j.name}
              </button>`
            ).join('')}
          </div>
          <button type="button" class="btn-primary" id="btn-cosmic-jump" style="width:100%;margin-top:6px;">
            ${isBn ? 'বড় একটা লাফ দাও! 🚀' : 'BIG COSMIC JUMP! 🚀'}
          </button>
        </div>
      `,
    });

    studio.drawerContent.querySelectorAll('[data-jumper-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        selectedJumperId = btn.dataset.jumperId;
        renderGravityLab();
      });
    });
    studio.drawerContent.querySelector('#btn-cosmic-jump').addEventListener('click', () => {
      playChime('correct');
      jumpBoostTime = 1.25;
      viewport.spawnClickBurst(new THREE.Vector3(0, -1.2, 0), 0x38bdf8);
    });
  }

  function rebuildMode() {
    if (mode === 'gravity') {
      wonderRoot.visible = false;
      gravityRoot.visible = true;
      viewport.flyTo([0, 2.3, 6.8], [0, 0.7, 0], 0.8);
      studio.setPrompt(
        isBn
          ? 'গ্রহ বদলে দেখো—চাঁদে আর প্লুটোতে তোমার নভোচারী কত উঁচুতে লাফায়!'
          : 'Switch worlds below to see how high our 3D astronaut bounces in real space gravity!'
      );
      renderGravityLab();
    } else if (mode === 'quiz') {
      wonderRoot.visible = true;
      gravityRoot.visible = false;
      viewport.flyTo([0, 2.2, 7.0], [0, 0, 0], 0.8);
      studio.bottomDock.innerHTML = '';
      studio.setPrompt(
        isBn
          ? 'মজার কসমিক কুইজ: সঠিক উত্তর দিয়ে +২টি তারা জিতে নাও!'
          : 'Funny Cosmic Quiz: Pick the right answer to earn +2 Explorer Stars!'
      );
      renderQuizDrawer(studio.drawerContent, getCosmicQuiz(), (hid) => {
        buildWonder(hid);
      });
    } else {
      wonderRoot.visible = true;
      gravityRoot.visible = false;
      viewport.flyTo([0, 2.2, 7.0], [0, 0, 0], 0.8);
      studio.setPrompt(
        isBn
          ? 'ব্ল্যাক হোল, গ্যালাক্সি, নীহারিকা বা ধূমকেতু বেছে নিয়ে ৩ডি-তে ঘোরাও!'
          : 'Spin a glowing 3D Black Hole, Milky Way Galaxy, Rainbow Nebula, Supernova & Comet!'
      );
      renderWondersDock();
      selectWonder(selectedId);
    }
  }

  viewport.onUpdate = (dt, elapsed) => {
    if (!paused) {
      stars.rotation.y += dt * 0.018;
      // Shooting star gliding smoothly across the cosmic backdrop every ~5.5 seconds
      const mCycle = (elapsed * 0.18) % 1;
      if (mCycle < 0.24) {
        const mp = mCycle / 0.24;
        meteor.visible = true;
        meteor.position.set(14 - mp * 28, 7 - mp * 9, -12);
        meteor.material.opacity = Math.sin(mp * Math.PI) * 0.9;
      } else {
        meteor.visible = false;
      }

      if (mode === 'gravity') {
        const gw = GRAVITY_WORLDS.find((x) => x.id === selectedGravityId) || GRAVITY_WORLDS[1];
        if (jumpBoostTime > 0) jumpBoostTime = Math.max(0, jumpBoostTime - dt);
        // Continuous fun gravity-accurate bounce curve + celebratory flip on manual jump!
        const speed = THREE.MathUtils.clamp(Math.sqrt(gw.g) * 2.2, 0.65, 3.6);
        const maxH = THREE.MathUtils.clamp(gw.jumpM * 0.62, 0.22, 3.05);
        const cycle = (elapsed * speed) % Math.PI;
        const h = Math.sin(cycle) * maxH;
        jumperGrp.position.y = -1.36 + h;
        jumperGrp.rotation.y = jumpBoostTime > 0 ? jumperGrp.rotation.y + dt * 7.5 : Math.sin(elapsed * 0.9) * 0.35;
        // Stretch joyfully on takeoff, raise arms in air!
        const airNorm = h / Math.max(0.1, maxH);
        jArmL.rotation.z = 0.45 + airNorm * 1.45;
        jArmR.rotation.z = -0.45 - airNorm * 1.45;
        const squash = h < 0.06 ? 0.88 : 1 + airNorm * 0.06;
        jumperGrp.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      } else {
        animHook(dt, elapsed);
      }
    }
  };

  rebuildMode();

  return () => {
    viewport.dispose();
  };
}
