import type { Part, Stage } from "./types";

const list: Part[] = [
  { id: "users", name: "Users", tone: "network", purpose: "Apps and browsers that call the service over HTTPS." },
  { id: "dns", name: "Route 53", tone: "network", purpose: "Turns the domain name into the address of the entry point.", mine: "DNS records and custom domains for APIs." },
  { id: "api", name: "API Gateway", tone: "cloud", purpose: "Checks API keys, limits request rates and forwards valid calls.", mine: "Ran it as the API front door, then migrated that layer to Apache APISIX." },
  { id: "waf", name: "AWS WAF", tone: "network", purpose: "Filters malicious requests. It is attached to the API Gateway, not a separate stop on the route.", mine: "Configured web request filtering for APIs." },
  { id: "igw", name: "Internet gateway", tone: "network", purpose: "The VPC's connection to the internet. Public subnets have a route to it.", mine: "Part of the VPC networking I designed and managed." },
  { id: "alb", name: "Load balancer", tone: "network", purpose: "Spreads requests over healthy servers in both zones and stops sending to any that fail health checks.", mine: "Configured Application Load Balancers for deployed applications." },
  { id: "nat", name: "NAT gateway", tone: "network", purpose: "Lets private servers download updates without being reachable from outside.", mine: "Part of the VPC networking I designed and managed." },
  { id: "rt", name: "Route tables", tone: "network", purpose: "Decide where each subnet's traffic may go: the internet gateway for public subnets, the NAT gateway for private ones.", mine: "Part of the VPC networking I designed and managed." },
  { id: "sg", name: "Security groups", tone: "network", purpose: "A firewall around each server. Here, servers accept traffic only from the load balancer.", mine: "Configured for application servers." },
  { id: "asg", name: "Auto Scaling Group", tone: "automation", purpose: "Keeps the right number of servers running. It replaces failed ones and adds more when load rises.", mine: "Set up with launch templates, so every new server starts the same way." },
  { id: "ec2", name: "EC2 server", tone: "cloud", purpose: "Runs the application in a private subnet, with no public address.", mine: "Deployed Flask APIs with Nginx, Gunicorn and systemd." },
  { id: "s3", name: "S3", tone: "cloud", purpose: "Stores files and artifacts outside the servers, so a server can be replaced without losing data.", mine: "Object storage for applications." },
  { id: "cw", name: "CloudWatch", tone: "automation", purpose: "Collects logs and metrics, and raises alarms when something needs attention.", mine: "Set up monitoring, logs and metrics." },
];

export const parts = Object.fromEntries(list.map((part) => [part.id, part])) as Record<string, Part>;

export type ScenarioId = "normal" | "failure" | "peak";

/** "later" replaces "text" once Auto Scaling has reacted. */
export const scenarios: { id: ScenarioId; label: string; text: string; later?: string }[] = [
  { id: "normal", label: "Normal traffic", text: "One server in each zone shares the load." },
  {
    id: "failure",
    label: "A server fails",
    text: "Zone B's server fails its health check. The load balancer sends everything to zone A.",
    later: "Auto Scaling has started a replacement from the launch template. Zone B is serving again.",
  },
  {
    id: "peak",
    label: "Traffic rises",
    text: "Load climbs on both servers.",
    later: "Auto Scaling has added a server in each zone. The load balancer now spreads requests over four.",
  },
];

export const stages: Stage[] = [
  { id: "push", name: "Git push", tone: "network", built: true, text: "A commit lands on the dev or main branch. The branch decides which server gets the release.", log: "push to main" },
  { id: "actions", name: "GitHub Actions", tone: "automation", built: true, text: "The push starts the workflow for that branch.", log: "workflow started" },
  { id: "image", name: "Docker image", tone: "automation", built: false, text: "The code is built into an image, so every environment runs the same package. I use Docker to package services.", log: "image built" },
  { id: "ssh", name: "SSH", tone: "network", built: true, text: "The workflow connects to the server that matches the branch.", log: "connected to production server" },
  { id: "deploy", name: "Deploy", tone: "cloud", built: true, text: "The new version goes live: dev on the dev server, main on production.", log: "new version running" },
  { id: "health", name: "Health check", tone: "network", built: false, text: "The load balancer sends traffic only once the new version responds.", log: "target healthy" },
  { id: "watch", name: "Monitoring", tone: "automation", built: false, text: "Logs and metrics confirm that the release behaves as expected.", log: "metrics normal" },
];
