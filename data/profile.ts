/**
 * Set to true to name the bank on the site. Off by default because project
 * notes say not to name the client publicly.
 */
const NAME_CLIENT: boolean = false;

export const clientApp = NAME_CLIENT
  ? "State Bank of India's YONO app"
  : "a large Indian bank's mobile app";

export const profile = {
  name: "Brajesh Kumar Saxena",
  role: "DevOps & Cloud Infrastructure Engineer",
  tagline: "Building, automating and maintaining scalable cloud infrastructure.",
  intro:
    "I deploy and secure infrastructure on AWS and OpenStack, from API gateways and GPU servers to the pipelines that ship to them.",
  location: "Patna, Bihar, India",
  availability: "Available to relocate and join immediately",
  email: "brajeshbuzz@gmail.com",
  phone: "+91-8340762814",
  links: {
    linkedin: "https://www.linkedin.com/in/brajesh-saxena/",
    github: "https://github.com/brajeshsaxena01",
    leetcode: "https://leetcode.com/u/brajeshsaxena01/",
  },
  resume: "/resume/Brajesh-Kumar-Saxena-DevOps-Resume.pdf",
};

export const about = [
  "I have 4+ years of experience at Visioapps Technology, where I moved from building web applications to running the infrastructure under them. Today that means AWS, OpenStack, Linux servers, API gateways and CI/CD.",
  "Having built the applications first helps. When a deployment fails, I can read the code, the service and the network path to find which one is at fault.",
];

export const facts = [
  { value: "4+ years", label: "of professional experience" },
  { value: "AWS and OpenStack", label: "public and government cloud" },
  { value: "20,000+ users", label: "the concurrency my systems are designed for" },
];

export const journey = [
  { when: "2012 – 2016", title: "Mechanical engineering", text: "B.Tech at Neelkanth Institute of Technology, Meerut." },
  { when: "2021 – 2022", title: "Into software", text: "Web development at Masai School, Bengaluru." },
  { when: "2022 – 2024", title: "Application developer", text: "Built and deployed web platforms at Visioapps, with APIs on AWS." },
  { when: "2024 – now", title: "DevOps and AI infrastructure", text: "Senior Software Engineer working on cloud, gateways, GPU servers and CI/CD." },
];

export const principles = [
  { title: "Infrastructure comes first", code: "systemctl enable --now app", text: "An application is only as dependable as the network, servers and access rules under it." },
  { title: "Automate the second time", code: "on: { push: { branches: [dev, main] } }", text: "If a deployment step is done twice by hand, it belongs in a pipeline." },
  { title: "Refuse bad traffic early", code: "if count > limit then return 429 end", text: "Check keys, routes and rates at the edge, before a request costs any compute." },
  { title: "Monitoring ships with the service", code: "journalctl -u app -f", text: "Logs, metrics and alarms are part of the deployment, not a later task." },
  { title: "Give the least access that works", code: "chmod 600 deploy_key", text: "Scoped roles and allow-lists keep one mistake from becoming many." },
  { title: "Keep improving it", code: "pip-audit && bandit -r .", text: "Scan, patch and lock dependencies as routine work, not after an incident." },
];
