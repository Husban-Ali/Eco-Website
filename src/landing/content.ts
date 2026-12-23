/** Every word on the landing page. Only real product facts. */

export const DISEASES = [
  'Apple Scab', 'Black Rot', 'Cedar Apple Rust', 'Powdery Mildew', 'Gray Leaf Spot', 'Common Rust',
  'Northern Leaf Blight', 'Esca (Black Measles)', 'Citrus Greening', 'Bacterial Spot', 'Early Blight',
  'Late Blight', 'Leaf Mold', 'Septoria Leaf Spot', 'Spider Mites', 'Target Spot',
  'Yellow Leaf Curl Virus', 'Tomato Mosaic Virus', 'Leaf Scorch', 'Isariopsis Leaf Spot',
]

export const CROPS = [
  'Apple', 'Blueberry', 'Cherry', 'Corn', 'Grape', 'Orange', 'Peach',
  'Bell Pepper', 'Potato', 'Raspberry', 'Soybean', 'Squash', 'Strawberry', 'Tomato',
]

const en = {
  nav: { detect: 'Detect', jobs: 'Jobs', expert: 'Expert', weather: 'Weather', download: 'Download', getApp: 'Get the app' },
  hero: {
    eyebrow: 'A farming app for Pakistan',
    title: ['Every leaf', 'tells a story.'],
    lead: 'Scan a leaf, find farm work, ask an expert and get weather alerts — in one app, in English and Urdu.',
    primary: 'Download for Android',
    secondary: 'Watch the leaf',
    scroll: 'Scroll — follow the leaf',
  },
  numbers: [
    { value: '14', label: 'crops it knows' },
    { value: '38', label: 'leaf conditions' },
    { value: '2', label: 'languages, English & Urdu' },
    { value: '7 AM', label: 'daily weather alert' },
  ],
  problem: {
    index: '01',
    label: 'The problem',
    title: 'It starts as one small spot.',
    body: 'Blight, rust and mildew spread from leaf to leaf in days. By the time a whole plant looks sick, the field is already losing yield.',
    points: ['A brown patch with a yellow ring', 'Spores carried by wind and water', 'A week later, the next row'],
  },
  detect: {
    index: '02',
    label: 'Disease detection',
    title: 'Point. Scan. Know.',
    body: 'Take a clear photo of one leaf. EcoFarm’s model compares it with 38 healthy and diseased leaf types across 14 crops.',
    scanning: 'Scanning leaf',
    steps: ['Photo of a single leaf, in daylight', 'The model reads it in seconds', 'You get the result in English or Urdu'],
  },
  result: {
    index: '03',
    label: 'The answer',
    crop: 'Tomato',
    disease: 'Late Blight',
    confidence: 'Confidence',
    severity: 'Severity',
    high: 'High',
    cause: 'Cause: water mold — Phytophthora infestans',
    symptoms: 'Symptoms',
    symptomList: ['Large greasy, grey-green to brown patches', 'White fuzzy growth under leaves in humid weather'],
    organic: 'Organic treatment',
    organicText: 'Remove and destroy infected leaves; spray a copper-based fungicide in the evening.',
    note: 'Every result also lists chemical treatment and prevention, and keeps a history of your scans.',
  },
  expert: {
    index: '04',
    label: 'Ask an expert',
    title: 'Not sure? Ask a person.',
    body: 'One tap sends your scan and your question to the EcoFarm expert team. When they reply, your phone gets a notification.',
    question: 'My tomato leaves have brown patches after the rain. What should I spray?',
    answerBy: 'EcoFarm expert',
    answer: 'This matches late blight. Remove the worst leaves today, keep water off the leaves, and use a copper spray every 7 days.',
    heal: 'Treated in time, the next leaves grow back clean.',
  },
  jobs: {
    index: '05',
    label: 'Farm work',
    title: 'Work, close to home.',
    farmers: { tag: 'For farmers', title: 'Find nearby jobs', list: ['Harvesting, sowing, spraying and more', 'Apply with one tap', 'Chat with the landowner in the app'] },
    owners: { tag: 'For landowners', title: 'Hire the right hands', list: ['Post a job with a photo and location', 'Review applicants and accept', 'Mark the job complete and rate the work'] },
  },
  weather: {
    index: '06',
    label: 'Weather',
    title: 'Weather that warns you.',
    body: 'Set your field’s location once. Every morning at 7 AM you get an alert if rain, heat, frost, storms or strong wind are coming.',
    days: ['Today', 'Tue', 'Wed', 'Thu', 'Fri'],
    alerts: ['Frost tonight', 'Heavy rain', 'Heatwave', 'Strong wind'],
    credit: 'Forecasts by Open-Meteo',
  },
  community: {
    index: '07',
    label: 'Community',
    title: 'Learn from farmers near you.',
    body: 'Post photos from your field, ask questions, like and reply. Follow farmers whose work you trust and message them directly.',
    features: ['Posts with photos', 'Comments & replies', 'Follow & message', 'Save posts for later'],
  },
  library: { title: 'Diseases EcoFarm can recognise' },
  download: {
    title: ['Grow with', 'EcoFarm.'],
    body: 'Free for Android. Works in English and Urdu.',
    button: 'Download for Android',
    soon: 'The download link is being prepared.',
  },
  footer: { line: 'Built as a Final Year Project in Pakistan.', admin: 'Admin' },
}


export const CONTENT = en
