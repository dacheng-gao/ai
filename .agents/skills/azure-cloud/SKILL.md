---
name: azure-cloud
description: >-
  On-demand router for 37 installed Azure skills: AKS, App Service, Container Apps, Functions, VMs/VMSS, Storage, Kusto/KQL/IRQL, Azure AI/Foundry/AI Gateway, Entra ID/Agent ID, Event Hubs/Service Bus, Diagnostics/Compliance/Reliability, Cost/Quotas, azd/Bicep/Terraform, and cloud migration. Load this skill first for any Azure task, then read the matching child skill.
---

# Azure Cloud Skill Router

Routes AZURE requests to the installed child skills without keeping all 37 skill descriptions in every session's prompt.

## Protocol

1. Match the user request to the **1–2** most relevant child skills in the index below.
2. Immediately load each matched child skill using `read_file` (expand `~` to the user home directory so the path is absolute).
3. Follow the child skill instructions faithfully, including any `references/` or scripts inside that child skill directory. If a child skill delegates to another specialized skill in this table, read that target skill as well.
4. Do not answer from memory when a matching child skill exists in the table.

## Installed AZURE Skills (37)

| Skill | When to use | Path |
| :--- | :--- | :--- |
| `airunway-aks-setup` | Set up AI Runway on AKS — from bare cluster to running model. Covers cluster verification, controller install, GPU assessment, provider setup, and first deployment. | `~/.agents/skills-library/airunway-aks-setup/SKILL.md` |
| `appinsights-instrumentation` | Guidance for instrumenting webapps with Azure Application Insights. Provides telemetry patterns, SDK setup, and configuration references. | `~/.agents/skills-library/appinsights-instrumentation/SKILL.md` |
| `azure-ai` | Use for Azure AI: Search, Speech, OpenAI, Document Intelligence. Helps with search, vector/hybrid search, speech-to-text, text-to-speech, transcription, OCR. | `~/.agents/skills-library/azure-ai/SKILL.md` |
| `azure-aigateway` | Configure Azure API Management as an AI Gateway for AI models, MCP tools, and agents. WHEN: semantic caching, token limit, content safety, load balancing, AI model… | `~/.agents/skills-library/azure-aigateway/SKILL.md` |
| `azure-app-onboard` | End-to-end orchestrator: from a business idea, app idea, or existing app to running Azure deployment with cost estimates and pre-deploy approval. | `~/.agents/skills-library/azure-app-onboard/SKILL.md` |
| `azure-app-onboard-prereq` | Assess whether source code is ready to deploy to Azure — the check BEFORE infrastructure work. | `~/.agents/skills-library/azure-app-onboard-prereq/SKILL.md` |
| `azure-cloud-migrate` | Assess and migrate cross-cloud workloads to Azure with reports and code conversion. Supports Lambda→Functions, Beanstalk/Heroku/App Engine→App Service… | `~/.agents/skills-library/azure-cloud-migrate/SKILL.md` |
| `azure-compliance` | Run Azure compliance and security audits with azqr plus Key Vault expiration checks. Covers best-practice assessment, resource review, policy/compliance validation, and… | `~/.agents/skills-library/azure-compliance/SKILL.md` |
| `azure-compute` | Azure VM/VMSS router. WHEN: create / provision / deploy / spin-up VM, recommend VM size, compare VM pricing, VMSS, scale set, autoscale, burstable, lightweight server… | `~/.agents/skills-library/azure-compute/SKILL.md` |
| `azure-deploy` | Execute Azure deployments for ALREADY-PREPARED applications that have existing .azure/deployment-plan.md and infrastructure files. | `~/.agents/skills-library/azure-deploy/SKILL.md` |
| `azure-diagnostics` | Debug Azure production issues on Azure using AppLens, Azure Monitor, resource health, and safe triage. | `~/.agents/skills-library/azure-diagnostics/SKILL.md` |
| `azure-enterprise-infra-planner` | Architect and provision enterprise Azure infrastructure from workload descriptions. For cloud architects and platform engineers planning networking, identity, security… | `~/.agents/skills-library/azure-enterprise-infra-planner/SKILL.md` |
| `azure-kubernetes` | Plan, create, and configure production-ready Azure Kubernetes Service (AKS) clusters. Covers Day-0 checklist, SKU selection (Automatic vs Standard), networking options… | `~/.agents/skills-library/azure-kubernetes/SKILL.md` |
| `azure-kusto` | Query and analyze data in Azure Data Explorer (Kusto/ADX) using KQL for log analytics, telemetry, and time series analysis. | `~/.agents/skills-library/azure-kusto/SKILL.md` |
| `azure-kusto-graph` | Build and query Kusto graphs from natural language. Covers transient graphs (make-graph), persistent graph models/snapshots, pattern matching (graph-match), shortest… | `~/.agents/skills-library/azure-kusto-graph/SKILL.md` |
| `azure-kusto-irql` | Compose IRQL (Incident Response Query Language) queries for Kusto cybersecurity investigations. | `~/.agents/skills-library/azure-kusto-irql/SKILL.md` |
| `azure-kusto-irql-graph` | Apply IRQL graph functions to KQL or IRQL query results for Kusto Explorer visualization. Generates Lift_To_Graph mappings and composes Graph_Render_View… | `~/.agents/skills-library/azure-kusto-irql-graph/SKILL.md` |
| `azure-local` | Plan, deploy, operate, and troubleshoot Azure Local (formerly Azure Stack HCI): sizing and prerequisites, Arc registration, lifecycle updates, workloads (Azure Local… | `~/.agents/skills-library/azure-local/SKILL.md` |
| `azure-local-multi-rack` | Plan, deploy, operate, and troubleshoot multi-rack (rack scale) deployments of Azure Local — preintegrated racks scaling to hundreds of machines, built on Network Fabric… | `~/.agents/skills-library/azure-local-multi-rack/SKILL.md` |
| `azure-messaging` | Troubleshoot and resolve issues with Azure Messaging SDKs for Event Hubs and Service Bus. Covers connection failures, authentication errors, message processing issues… | `~/.agents/skills-library/azure-messaging/SKILL.md` |
| `azure-prepare` | Prepare azd-based Azure projects for deployment: generates azure.yaml, infrastructure (Bicep/Terraform), and Dockerfiles for the Azure Developer CLI (azd) workflow. | `~/.agents/skills-library/azure-prepare/SKILL.md` |
| `azure-quotas` | Check/manage Azure quotas and usage across providers. For deployment planning, capacity validation, region selection. | `~/.agents/skills-library/azure-quotas/SKILL.md` |
| `azure-reliability` | Assess and improve the reliability posture of PaaS Applications (Azure Functions and Azure App Service). | `~/.agents/skills-library/azure-reliability/SKILL.md` |
| `azure-resource-lookup` | List, find, and show Azure resources across subscriptions or resource groups. Handles prompts like "list the websites in my subscription", "list my web apps", "show my… | `~/.agents/skills-library/azure-resource-lookup/SKILL.md` |
| `azure-resource-visualizer` | Analyze Azure resource groups and generate detailed Mermaid architecture diagrams showing the relationships between individual resources. | `~/.agents/skills-library/azure-resource-visualizer/SKILL.md` |
| `azure-storage` | Azure Storage Services including Blob Storage, File Shares, Queue Storage, Table Storage, and Data Lake. | `~/.agents/skills-library/azure-storage/SKILL.md` |
| `azure-upgrade` | Assess and upgrade Azure workloads between plans, tiers, or SKUs, or modernize Azure SDK dependencies in source code. | `~/.agents/skills-library/azure-upgrade/SKILL.md` |
| `azure-validate` | Pre-deployment validation for Azure readiness. Run deep checks on configuration, infrastructure (Bicep or Terraform), RBAC role assignments, managed identity… | `~/.agents/skills-library/azure-validate/SKILL.md` |
| `cost-analysis` | Analyze actual Azure spend, bill changes, and AKS or AI costs. WHEN: "Azure cost breakdown", "most expensive resources", "why did my bill increase", "cost spike"… | `~/.agents/skills-library/cost-analysis/SKILL.md` |
| `cost-estimation` | Forecast Azure spend and price planned resources or workloads. WHEN: "forecast Azure spending", "project next month cost", "compare forecast to my planning target", "how… | `~/.agents/skills-library/cost-estimation/SKILL.md` |
| `cost-governance` | Govern Azure costs with budgets, alerts, tags, and policy restrictions. WHEN: "Azure budget health", "configured budget overrun", "list Azure budgets", "create Azure… | `~/.agents/skills-library/cost-governance/SKILL.md` |
| `cost-optimization` | Optimize existing Azure resources and analyze Reservations or Savings Plans. WHEN: "optimize Azure costs", "reduce cloud spending", "rightsize resources", "find idle… | `~/.agents/skills-library/cost-optimization/SKILL.md` |
| `entra-agent-id` | Provision Microsoft Entra Agent Identity Blueprints, BlueprintPrincipals, and per-instance Agent Identities via Microsoft Graph, and configure OAuth 2.0 token exchange… | `~/.agents/skills-library/entra-agent-id/SKILL.md` |
| `entra-app-registration` | Guides Microsoft Entra ID app registration, OAuth 2.0 authentication, and MSAL integration. USE FOR: create app registration, register Azure AD app, configure OAuth, set… | `~/.agents/skills-library/entra-app-registration/SKILL.md` |
| `foundry-iq` | Foundry IQ knowledge bases. WHEN: make local or Blob documents searchable; create/diagnose KBs; | `~/.agents/skills-library/foundry-iq/SKILL.md` |
| `microsoft-foundry` | Build, deploy, evaluate, optimize, fine-tune, and manage Microsoft Foundry agents, models, and resources end to end. | `~/.agents/skills-library/microsoft-foundry/SKILL.md` |
| `python-appservice-deploy` | Deploy Python (Flask/Django/FastAPI) code to Azure App Service Linux. WHEN: "Flask App Service", "Django App Service", "FastAPI App Service", "deploy Python to App… | `~/.agents/skills-library/python-appservice-deploy/SKILL.md` |

> Maintained by `node scripts/sync-cloud-skill-routers.mjs --sync-global`. Re-run after adding or updating upstream cloud skills.
