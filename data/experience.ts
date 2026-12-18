import { clientApp } from "./profile";
import type { Role } from "./types";

export const company = "Visioapps Technology Pvt Ltd";

export const roles: Role[] = [
  {
    title: "Senior Software Engineer (DevOps & AI Infrastructure)",
    period: "May 2024 – Present",
    summary: `Infrastructure, deployment and security, including Louie, an AI voice assistant for ${clientApp}.`,
    points: [
      { area: "OpenStack", text: "Deployed Louie to UAT on CDAC Meghdoot, across RHEL 9 GPU (NVIDIA H100) and CPU instances." },
      { area: "Gateway", text: "Migrated from AWS API Gateway to Apache APISIX while keeping existing API-key authentication." },
      { area: "Proxy", text: "Built LouieGate, a Node.js security proxy for API-key validation, route allow-listing and rate limiting." },
      { area: "Redis", text: "Implemented sliding-window rate limiting with Lua scripts and tuned connection pooling." },
      { area: "CI/CD", text: "Set up GitHub Actions to deploy the dev and main branches to dev and production servers over SSH." },
      { area: "Packages", text: "Installed Python and npm packages through JFrog Artifactory on restricted servers." },
      { area: "Security", text: "Fixed vulnerabilities using pip-audit and bandit, addressed OWASP Top 10 issues and locked dependencies with uv." },
      { area: "Linux", text: "Hardened the RHEL 9 TLS policy and managed services with systemd." },
      { area: "AWS", text: "Managed API Gateway, WAF, IAM, Auto Scaling and monitoring." },
    ],
  },
  {
    title: "Full Stack Web Developer",
    period: "Aug 2022 – May 2024",
    summary: "Built web platforms and designed the AWS architecture behind them.",
    points: [
      { area: "Platform", text: "Built and deployed LouieVoiceSDK, with backend APIs on AWS and the frontend on Firebase." },
      { area: "AWS", text: "Designed AWS architecture for text-to-speech model serving and SDK distribution to Android and iOS." },
      { area: "Security", text: "Built role-based web apps with encrypted file upload and download." },
    ],
  },
];
