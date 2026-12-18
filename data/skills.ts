import type { SkillGroup } from "./types";

/** Only tools from the resume, or that Brajesh listed as work experience. */
export const skillGroups: SkillGroup[] = [
  {
    id: "cloud",
    title: "Cloud",
    tone: "cloud",
    skills: [
      { name: "API Gateway", icon: "gateway", brand: "#e7157b", use: "API front door and custom domains" },
      { name: "EC2", icon: "server", brand: "#ed7100", use: "Application and model servers" },
      { name: "Auto Scaling", icon: "scaling", brand: "#ed7100", use: "Groups and launch templates" },
      { name: "VPC", icon: "network", brand: "#8c4fff", use: "Subnets, route tables, NAT and internet gateways" },
      { name: "IAM", icon: "key", brand: "#dd344c", use: "Roles and access policies" },
      { name: "S3", icon: "bucket", brand: "#7aa116", use: "Object storage" },
      { name: "Route 53", icon: "route", brand: "#8c4fff", use: "DNS" },
      { name: "CloudWatch", icon: "activity", brand: "#e7157b", use: "Logs, metrics and monitoring" },
      { name: "OpenStack", icon: "openstack", brand: "#ed1944", use: "Government cloud (CDAC Meghdoot)" },
      { name: "GCP", icon: "googlecloud", brand: "#4285f4", use: "Cloud instances" },
    ],
  },
  {
    id: "gateways",
    title: "Gateways and load balancing",
    tone: "network",
    skills: [
      { name: "Apache APISIX", icon: "apache", brand: "#d22128", use: "Replaced AWS API Gateway" },
      { name: "Application Load Balancer", icon: "split", brand: "#8c4fff", use: "Routing and health checks" },
      { name: "AWS WAF", icon: "shield", brand: "#dd344c", use: "Web request filtering" },
      { name: "Nginx", icon: "nginx", brand: "#009639", use: "Web server in front of Python APIs" },
    ],
  },
  {
    id: "delivery",
    title: "Containers and CI/CD",
    tone: "automation",
    skills: [
      { name: "GitHub Actions", icon: "githubactions", brand: "#2088ff", use: "Branch-based auto-deploy over SSH" },
      { name: "Docker", icon: "docker", brand: "#2496ed", use: "Packaging services" },
      { name: "JFrog Artifactory", icon: "jfrog", brand: "#40be46", use: "npm and Python packages for restricted servers" },
      { name: "Git", icon: "git", brand: "#f05032", use: "Version control" },
    ],
  },
  {
    id: "systems",
    title: "Linux and operations",
    tone: "automation",
    skills: [
      { name: "RHEL 9", icon: "redhat", brand: "#ee0000", use: "GPU and CPU servers, TLS policy hardening" },
      { name: "Ubuntu", icon: "ubuntu", brand: "#e95420", use: "Server administration" },
      { name: "systemd", icon: "systemd", brand: "#30d475", use: "Service management" },
      { name: "Gunicorn", icon: "gunicorn", brand: "#499848", use: "Serving Flask APIs" },
    ],
  },
  {
    id: "security",
    title: "Security",
    tone: "network",
    skills: [
      { name: "OWASP Top 10", icon: "owasp", brand: "#5b7cfa", use: "Finding and fixing issues" },
      { name: "pip-audit and bandit", icon: "scan", brand: "#14b8a6", use: "Dependency and code scanning" },
      { name: "RSA + AES-GCM", icon: "lock", brand: "#8b5cf6", use: "Encryption and key rotation" },
    ],
  },
  {
    id: "code",
    title: "Data and code",
    tone: "cloud",
    skills: [
      { name: "Redis", icon: "redis", brand: "#dc382d", use: "Lua rate limiting, connection pooling, TLS" },
      { name: "MongoDB", icon: "mongodb", brand: "#00c355", use: "Application data" },
      { name: "Python", icon: "python", brand: "#3776ab", use: "APIs and tooling" },
      { name: "Node.js", icon: "nodedotjs", brand: "#5fa04e", use: "Security proxy and backend APIs" },
      { name: "TypeScript and JavaScript", icon: "typescript", brand: "#3178c6", use: "Backend services" },
    ],
  },
];
