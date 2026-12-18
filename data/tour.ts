/** Stops on the scroll-driven flight through the hero scene, in camera order. */
export const tour = [
  {
    title: "Every request is checked first",
    text: "Bad keys, unknown routes and excess traffic stop at the gateway. I have run this layer on AWS API Gateway and Apache APISIX, and built a security proxy for it.",
  },
  {
    title: "Good traffic is spread out",
    text: "A load balancer shares requests between servers in separate zones, so losing one server doesn't take the service down.",
  },
  {
    title: "New versions arrive by pipeline",
    text: "I set up GitHub Actions so a push to the dev or main branch deploys to the matching server.",
  },
  {
    title: "Nothing runs unwatched",
    text: "Logs and metrics show how the system is behaving, and alarms say when it needs attention.",
  },
];

export const terminal = [
  { command: "whoami", output: "Brajesh Saxena" },
  { command: "current_role", output: "DevOps Engineer | AWS Cloud" },
  { command: "infrastructure", output: "EC2 | VPC | ALB | ASG | API Gateway" },
  { command: "automation", output: "CI/CD | Docker | Linux | Python" },
  { command: "monitoring", output: "CloudWatch | Logs | Metrics" },
];
