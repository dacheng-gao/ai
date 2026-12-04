---
name: aws-cloud
description: >-
  On-demand router for 24 installed AWS skills: IAM, CDK, CloudFormation, EC2, EKS/ECS/Fargate, Lambda/Serverless, RDS/Aurora/DynamoDB, S3/EFS/EBS, VPC/CloudFront/Route 53, Bedrock, SageMaker, SQS/SNS/EventBridge, Security/Observability, Billing/Cost, AWS SDKs (JS/Python/Swift), and `aws login`. Load this skill first for any AWS task, then read the matching child skill.
---

# AWS Cloud Skill Router

Routes AWS requests to the installed child skills without keeping all 24 skill descriptions in every session's prompt.

## Protocol

1. Match the user request to the **1–2** most relevant child skills in the index below.
2. Immediately load each matched child skill using `read_file` (expand `~` to the user home directory so the path is absolute).
3. Follow the child skill instructions faithfully, including any `references/` or scripts inside that child skill directory. If a child skill delegates to another specialized skill in this table, read that target skill as well.
4. Do not answer from memory when a matching child skill exists in the table.

## Installed AWS Skills (24)

| Skill | When to use | Path |
| :--- | :--- | :--- |
| `amazon-bedrock` | Builds generative AI applications on Amazon Bedrock. Covers model invocation (Converse API, InvokeModel), RAG with Knowledge Bases, Bedrock Agents, Guardrails, and… | `~/.agents/skills-library/amazon-bedrock/SKILL.md` |
| `aws-ai-ml` | Selects, deploys, and customizes AI models on Amazon SageMaker. Training or Processing jobs, fine-tuning (SFT/DPO/RLVR/RLAIF), model selection, dataset preparation… | `~/.agents/skills-library/aws-ai-ml/SKILL.md` |
| `aws-auth` | Adds user authentication to web and mobile apps with Amazon Cognito (user pools and identity pools) and the AWS Amplify client auth libraries. | `~/.agents/skills-library/aws-auth/SKILL.md` |
| `aws-billing-and-cost-management` | Analyze AWS costs, find savings, manage budgets, evaluate Savings Plans and Reserved Instances, right-size EC2/Lambda/RDS/EBS with Compute Optimizer, look up service… | `~/.agents/skills-library/aws-billing-and-cost-management/SKILL.md` |
| `aws-blocks` | Guides building full-stack applications with AWS Blocks — an Infrastructure-from-Code framework. | `~/.agents/skills-library/aws-blocks/SKILL.md` |
| `aws-cdk` | Authors, deploys, and troubleshoots AWS infrastructure using CDK with TypeScript or Python. Covers best practices, stack architecture, and construct patterns. | `~/.agents/skills-library/aws-cdk/SKILL.md` |
| `aws-cloudformation` | Authors, validates, and troubleshoots AWS CloudFormation templates. Covers template authoring with secure defaults, local validation with either cfn-lint or… | `~/.agents/skills-library/aws-cloudformation/SKILL.md` |
| `aws-compute` | Provisions, scales, and operates Amazon EC2 virtual-machine workloads: instance-type selection (Graviton/Arm64, burstable T credits, GPU, instance store vs EBS), launch… | `~/.agents/skills-library/aws-compute/SKILL.md` |
| `aws-containers` | Builds, deploys, debugs, and optimizes containerized workloads on Amazon EKS, ECS, Fargate, ECR, and Elastic Beanstalk. Covers EKS operations and add-ons; | `~/.agents/skills-library/aws-containers/SKILL.md` |
| `aws-database` | Routes any task involving AWS databases — choosing, comparing, recommending, getting started with, or operating a database — to the correct service-specific skill. | `~/.agents/skills-library/aws-database/SKILL.md` |
| `aws-deployment` | Configures CI/CD pipelines using AWS CodePipeline, CodeBuild, CodeDeploy, CodeConnections, and CodeArtifact. | `~/.agents/skills-library/aws-deployment/SKILL.md` |
| `aws-iam` | Provides verified corrections for IAM behaviors that AI agents frequently get wrong — policy evaluation edge cases, trust policy gotchas, STS session limits… | `~/.agents/skills-library/aws-iam/SKILL.md` |
| `aws-messaging-and-streaming` | Guides general use of AWS messaging and streaming services. Covers Amazon SQS, Amazon SNS, Amazon EventBridge, Amazon MQ, Amazon Kinesis Data Streams, Amazon Data… | `~/.agents/skills-library/aws-messaging-and-streaming/SKILL.md` |
| `aws-networking` | Routes AWS networking requests to the correct service skill for implementation. Covers Route 53 (DNS, health checks, routing policies, Resolver, DNS Firewall)… | `~/.agents/skills-library/aws-networking/SKILL.md` |
| `aws-observability` | Builds, configures, debugs, and optimizes AWS observability - operator-symptom questions and detecting Omni vs classic CloudWatch. | `~/.agents/skills-library/aws-observability/SKILL.md` |
| `aws-sdk-js-v3-usage` | AWS SDK for JavaScript v3 development patterns. Use when writing JavaScript or TypeScript code that uses AWS services via @aws-sdk/* packages (aws-sdk-js-v3), or when… | `~/.agents/skills-library/aws-sdk-js-v3-usage/SKILL.md` |
| `aws-sdk-python-usage` | AWS SDK for Python (boto3/botocore) development patterns. You MUST use this skill when writing Python code that uses AWS services via boto3 or botocore. | `~/.agents/skills-library/aws-sdk-python-usage/SKILL.md` |
| `aws-sdk-swift-usage` | AWS SDK for Swift development patterns. Use when writing Swift code that uses AWS services via aws-sdk-swift package. | `~/.agents/skills-library/aws-sdk-swift-usage/SKILL.md` |
| `aws-security` | Covers AWS security services and workflows — Security Hub V2 (OCSF) findings, connectors, aggregators, automation rules, and security posture summaries; | `~/.agents/skills-library/aws-security/SKILL.md` |
| `aws-serverless` | Routes serverless requests to a compute form factor and the skill that owns it. Applies first to Lambda, API Gateway, EventBridge, Step Functions and event-driven work… | `~/.agents/skills-library/aws-serverless/SKILL.md` |
| `aws-storage` | Selects, investigates, and compares AWS object, file, and block storage services, and answers cost, performance, configuration, security, and troubleshooting questions… | `~/.agents/skills-library/aws-storage/SKILL.md` |
| `aws-well-architected-review` | Performs a full AWS Well-Architected Framework review evaluating every framework question across all pillars discovered from the live AWS documentation by analyzing… | `~/.agents/skills-library/aws-well-architected-review/SKILL.md` |
| `launch-with-aws` | Migrates vibe-coded web applications to AWS. Handles the full workflow from analysis through migration to deployment, producing deployable AWS Blocks infrastructure… | `~/.agents/skills-library/launch-with-aws/SKILL.md` |
| `signing-in-to-aws` | Gets AWS credentials for CLI/SDK access via `aws login`. Activates when a developer needs to authenticate to AWS for local development, when an AWS operation fails due… | `~/.agents/skills-library/signing-in-to-aws/SKILL.md` |

> Maintained by `node scripts/sync-cloud-skill-routers.mjs --sync-global`. Re-run after adding or updating upstream cloud skills.
