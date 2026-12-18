import { clientApp } from "./profile";
import type { Project } from "./types";

export const projects: Project[] = [
  {
    id: "louie-openstack",
    title: "Louie voice assistant on OpenStack",
    context: "Government cloud, GPU servers",
    overview: `Deployment of an AI voice assistant for ${clientApp} on Meghdoot, CDAC's OpenStack cloud.`,
    problem:
      "The assistant needed GPU servers inside a government cloud, on restricted servers that couldn't install packages straight from the internet.",
    contribution: [
      "Deployed the stack across GPU and CPU instances on RHEL 9.",
      "Set up package installs through JFrog Artifactory.",
      "Hardened the TLS policy and ran services under systemd.",
    ],
    challenges: [
      {
        problem: "Restricted servers couldn't reach public package registries.",
        solution: "Pulled Python and npm packages through JFrog Artifactory.",
      },
      {
        problem: "Code and dependencies had to meet banking security standards.",
        solution: "Fixed issues using pip-audit and bandit, then locked versions with uv.",
      },
    ],
    outcome: "Deployed to the UAT environment.",
    stack: ["OpenStack", "RHEL 9", "NVIDIA H100", "systemd", "JFrog Artifactory", "Python"],
    diagram: [
      [{ name: "Mobile app", note: "voice assistant" }],
      [{ name: "API gateway", note: "Apache APISIX", tone: "network" }],
      [
        { name: "CPU servers", note: "RHEL 9", tone: "cloud" },
        { name: "GPU servers", note: "NVIDIA H100", tone: "cloud" },
      ],
      [{ name: "JFrog Artifactory", note: "supplies packages", tone: "automation", feedsBack: true }],
    ],
  },
  {
    id: "gateway",
    title: "API gateway migration and LouieGate",
    context: "Traffic control and API security",
    overview: "A move from AWS API Gateway to Apache APISIX, plus a custom security proxy that screens requests.",
    problem:
      "The gateway had to move off AWS without breaking existing clients, and requests needed strict checks before reaching the application.",
    contribution: [
      "Migrated the gateway layer to Apache APISIX.",
      "Built LouieGate in Node.js and Express.",
      "Wrote the Redis rate limiter and tuned its connection pool.",
    ],
    challenges: [
      {
        problem: "Existing clients depended on their current API keys.",
        solution: "Kept the same API-key authentication working through the migration.",
      },
      {
        problem: "Counting requests across several processes can let extra traffic through.",
        solution: "Used Lua scripts, which Redis runs atomically, for a sliding-window limit.",
      },
    ],
    outcome: "Existing API-key authentication was preserved. Designed for 20,000+ users.",
    stack: ["Apache APISIX", "API Gateway", "Node.js", "Express", "Redis", "Lua"],
    diagram: [
      [{ name: "Client apps", note: "same API keys" }],
      [
        { name: "Apache APISIX", note: "API gateway", tone: "network" },
        { name: "LouieGate", note: "key, route and rate checks", tone: "network" },
      ],
      [
        { name: "Application", note: "approved requests", tone: "cloud" },
        { name: "Redis", note: "sliding-window counts", tone: "automation" },
      ],
    ],
  },
  {
    id: "whisper",
    title: "Speech-to-text service on AWS",
    context: "Model serving on Auto Scaling servers",
    overview: "A Flask API serving OpenAI's Whisper Large-v2 model on AWS, behind a load balancer and API Gateway.",
    problem: "Applications needed transcription from a large speech model through a controlled, monitored API.",
    contribution: [
      "Set up EC2 with launch templates and Auto Scaling Groups.",
      "Configured the load balancer, API Gateway and WAF.",
      "Deployed the Flask API with Nginx, Gunicorn and systemd.",
    ],
    challenges: [
      {
        problem: "Every new server must start with the same configuration.",
        solution: "Defined servers in launch templates used by the Auto Scaling Group.",
      },
      {
        problem: "Model servers shouldn't take unfiltered public traffic.",
        solution: "Put API Gateway, WAF and security groups in front of them.",
      },
    ],
    outcome: "Transcription available to applications as an API, monitored in CloudWatch.",
    stack: ["EC2", "Auto Scaling", "Application Load Balancer", "API Gateway", "AWS WAF", "Flask", "Whisper", "CloudWatch"],
    diagram: [
      [{ name: "API Gateway", note: "with AWS WAF", tone: "network" }],
      [{ name: "Load balancer", note: "health checks", tone: "network" }],
      [
        { name: "EC2", note: "Flask + Whisper", tone: "cloud" },
        { name: "EC2 (scaled)", note: "Flask + Whisper", tone: "cloud" },
      ],
      [{ name: "CloudWatch", note: "logs and metrics", tone: "automation" }],
    ],
  },
  {
    id: "louievoicesdk",
    title: "LouieVoiceSDK platform",
    context: "Secure SDK distribution",
    overview: "A platform for managing a voice SDK and distributing it to Android and iOS clients.",
    problem: "Admins, employees and clients needed different access to SDK files, and those files had to stay protected.",
    contribution: [
      "Built and deployed the platform.",
      "Ran the backend APIs on AWS and the frontend on Firebase.",
      "Designed the AWS architecture for SDK distribution.",
    ],
    challenges: [
      {
        problem: "Three kinds of user share one platform.",
        solution: "Gave admin, employee and client roles separate panels and permissions.",
      },
      { problem: "SDK files are sensitive.", solution: "Encrypted file uploads and downloads." },
    ],
    outcome: "SDK distribution for both Android and iOS from one platform.",
    stack: ["AWS", "Firebase", "Node.js", "Express", "React"],
    diagram: [
      [{ name: "Role panels", note: "admin, employee, client" }],
      [{ name: "Web app", note: "React on Firebase", tone: "network" }],
      [{ name: "Backend APIs", note: "Node.js on AWS", tone: "cloud" }],
      [
        { name: "Android SDK", note: "encrypted files", tone: "automation" },
        { name: "iOS SDK", note: "encrypted files", tone: "automation" },
      ],
    ],
    link: { label: "Visit louievoice.com", href: "https://louievoice.com/" },
  },
];
