---
title: An n-tier web application on AWS with DR, HA and a central audit stack
summary: A two region design for an image merge web application, with failover, read replicas, a separate audit VPC for detection, and Terraform and CI/CD to run it.
theme: security-services
published: 2026-12-25
services: [Route 53, CloudFront, AWS WAF, ALB, EC2 Auto Scaling, RDS, S3, Cognito, CloudWatch, CloudTrail, GuardDuty, Security Hub, Macie, Inspector, AWS Config, Fault Injection Simulator]
draft: false
---

> **Design article.** This is an architecture and operating model, not a deployable repository. The Terraform shown is the layout and the backend bootstrap, not a complete module set. Treat the numbers and settings as starting points to validate in your own account.

## The problem

A web application lets a visitor pick one cat image and one hat image, then returns a merged picture. The images are large, the catalogue is read heavy, and the service must survive the loss of an Availability Zone or a whole Region. Security evidence has to be collected from day one, and kept where the people who run the application cannot edit it.

The design below answers four questions in order: how traffic arrives, how the application stays available, how identity works, and how the platform is watched.

## Two shapes of the same design

The first diagram puts the web servers in public subnets, behind an Application Load Balancer, with the database in private subnets. The second puts everything except the load balancer in private subnets and uses NAT for outbound access. The differences are small: a few resources move and the security group rules tighten. Choose the second when policy allows it.

[![n-tier architecture with web servers in public subnets and databases in private subnets, two Regions and an audit VPC](/articles/n-tier-dr-audit/architecture-public-private.jpg)](/articles/n-tier-dr-audit/architecture-public-private.jpg)

[![n-tier architecture with every tier in private subnets, two Regions and an audit VPC](/articles/n-tier-dr-audit/architecture-private-only.jpg)](/articles/n-tier-dr-audit/architecture-private-only.jpg)

## Entry and failover

**Route 53** fronts the application with an active standby configuration across two Regions. Each Region is isolated from the others, with separate power, facilities and operations, so a Region failure is a realistic scenario to design for. Failover uses Route 53 health checks, a data plane function, rather than edits to records or health check configuration at the time of the outage, because the control plane is the part you cannot rely on during an incident.

Operational habits matter as much as the design:

- Route outage notifications through SNS to the right people, instead of watching the console for the outage to appear.
- Use the AWS CLI to confirm the standby Region has taken over.
- Write down the RTO and RPO and test them on a schedule, monthly or quarterly. Switch the active Region on purpose, or shut one down, and confirm the traffic moves.

**CloudFront** caches content from the load balancer and from S3, which cuts latency and adds a layer of protection against volumetric attacks. It also gives early visibility: request metrics by location, and geographic restrictions if compliance requires stopping traffic from certain countries.

**AWS WAF** is attached to the CloudFront distribution and inspects requests against a web ACL. It provides geographic restriction, rate based rules (which also blunt slow request attacks such as Slowloris) and a place to enforce HTTPS from viewer to CloudFront and from CloudFront to the origin.

## High availability and scale

An **Application Load Balancer** spreads requests across the web servers. An Auto Scaling group registers and deregisters instances with the load balancer as it launches and terminates them, and scales on load balancer metrics. It can also hold a fixed minimum, set by the business, so capacity does not drop below what the service needs. Instance tags feed cost reporting and also help security, logging and monitoring.

Three layers of filtering apply, and each has a distinct job:

- **ALB security group.** Allows the listener port in from the internet, and only the instance and health check ports out to the targets.
- **Network ACL on each subnet.** A subnet is always associated with a network ACL. The default one allows everything, so replace it with one that matches the design.
- **Instance security group.** Allows traffic from the load balancer's security group, and lets the instances reach the database. Referencing security groups, instead of address ranges, keeps the rules readable and the traffic flow predictable.

## Data tier

The database is **RDS for MySQL** in a Multi-AZ deployment. Multi-AZ replicates synchronously to a standby in another Availability Zone of the same Region and fails over automatically when it detects a fault. **Read replicas** add read capacity, and one can be placed in the second Region for DR and promoted to a primary if the first Region is lost.

Read replicas also help the application directly. Browsing mostly reads thumbnails, so the replicas can carry indexes built for that access pattern, which the primary does not need. Smaller rows and targeted indexes make browsing faster.

![How the web server, RDS and the S3 buckets work together](/articles/n-tier-dr-audit/data-flow.jpg)

Storage follows a simple split:

- **Original images** live in an S3 data bucket using Intelligent-Tiering, because access patterns for the catalogue are unpredictable.
- **Thumbnails** are reproducible, so they are cheap to lose. Keep them in S3 Standard for fast browsing and give them a lifecycle rule.
- **Metadata and object locations** live in RDS. A request for an image queries RDS, which returns the S3 location.
- **Backups** go to a second bucket, on whatever schedule the business sets, including before risky changes.
- **Cross Region replication** copies the buckets to the second Region so that the data is present when traffic fails over. Replication within a Region across Availability Zones is already built in.

The merge itself runs on the EC2 web servers. Once the visitor has chosen the two images, the application fetches them from S3 through the locations in RDS, runs the merge, and returns the result.

## Identity and access

**Amazon Cognito** handles sign in. A user pool is the directory: sign up, sign in, a hosted interface, and social providers such as Google, Facebook, Apple and Login with Amazon. It scales without capacity planning if a surge of visitors arrives.

An **identity pool** exchanges a verified identity for temporary AWS credentials. Authenticated users receive a role that permits exactly what they need here, which is choosing a cat and a hat and viewing the merge. Role selection can follow claims in the ID token. Guests receive a separate role with narrower permissions, or none at all. Connecting the identity pool to the user pool keeps profile data together.

![Cognito user pool and identity pool with social and enterprise identity providers](/articles/n-tier-dr-audit/identity.jpg)

## Audit and detection

Logs and security findings go to a separate **audit VPC**, which only security administrators can reach. In a full landing zone this would be a dedicated audit account. The principle is the same either way: the people operating the workload should not be able to rewrite the evidence about it.

| Service | What it contributes |
| --- | --- |
| CloudWatch | Metrics, logs, dashboards and alarms for the application and the AWS services around it. Learn the healthy baseline first, then alert on departures from it. |
| CloudTrail | Every API call, with the caller, time, source address, parameters and response. Delivered to an S3 bucket in the audit VPC. |
| VPC Flow Logs | IP traffic to and from network interfaces, delivered to CloudWatch Logs or S3. |
| Athena | SQL over the logs in S3. Useful for investigations and for web log analysis that guides performance work. |
| GuardDuty | Threat detection over CloudTrail, flow logs and DNS logs. Findings reach EventBridge, which can start Lambda remediation. |
| Security Hub | One view of findings and standards checks across services and accounts, with custom actions that call Lambda or Systems Manager. |
| Macie | Discovers personal data in S3 and flags unusual exposure. The alert to watch is personal data appearing in a bucket where it should not be. |
| Inspector | Continual scanning of workloads for software vulnerabilities and unintended network exposure, prioritised by CVE. |
| AWS Config | Rules that evaluate resource configuration against the intended state and report drift. |
| SNS | Push delivery of alerts to operations, administrators or a ticket queue. |

Findings flow through EventBridge to Lambda functions, so routine fixes happen automatically and the rest reach a person.

## Environments and promotion

Two AWS accounts separate risk: one for development and pre-production, one for production.

1. **Development** is where engineers build and test the merge logic, the image indexing in RDS and the thumbnail indexes on the replicas. Tests here are mostly unit level.
2. **Pre-production** receives the build after those tests pass. Here the logging, monitoring, security tools and remediation are tested, and the baseline is set.
3. **Production** has its own operations and incident metrics, on top of everything exercised earlier, and fine grained access control.

## Delivery

### Git branching

Features branch from develop. Completed features merge into a release branch, and once final testing is done, the release merges to master with a version bump. Hotfixes follow the same path. The stakeholders decide when a feature is complete.

![Branching and release flow across master, release, develop and feature branches](/articles/n-tier-dr-audit/git-branching.jpg)

### Terraform and CI/CD for infrastructure

Terraform state needs a remote backend with locking. The backend bucket and lock table are created first and kept apart from the main configuration, either by a small CloudFormation stack or by a one time Terraform run. Moving resources and files in and out of folders to bootstrap the backend from the same code is more work than it is worth.

Initialise the backend with credentials from your environment, a named profile or single sign-on, never with keys typed on the command line:

```bash
terraform init \
  -backend-config="bucket=<state bucket>" \
  -backend-config="key=<environment>/terraform.tfstate" \
  -backend-config="region=eu-west-1" \
  -backend-config="dynamodb_table=terraform-state-lock"
```

Create one workspace per environment, with `terraform workspace new <name>`, so that plans and applies are separated and the environment hierarchy stays clear. A layout that works for this design:

```
ImageMerge-Terraform
├── provider.tf
├── main.tf
├── vars.tf
├── terraform.tfvars
├── backend.tf
├── output.tf
├── Module_web
│   ├── eip.tf
│   ├── rds.tf
│   ├── sg.tf
│   ├── Alb.tf
│   ├── waf.tf
│   └── nacl.tf
└── Module_Audit
    ├── audit_vpc.tf
    ├── audit_main.tf
    ├── audit_output.tf
    ├── guardduty.tf
    ├── inspector.tf
    ├── securityhub.tf
    └── lambda.tf
```

Infrastructure changes go through GitHub and CircleCI:

1. A change is made on a branch from master and tested locally.
2. A pull request creates a Terraform plan automatically and attaches it for review.
3. After approval and merge, the change deploys to development, then promotes to pre-production and production with sanity and health checks.
4. State is held centrally in S3, so CircleCI can read it. CircleCI gets the narrowest access that works.

The pipeline has three jobs defined in a `.circleci/config.yml`. `init` pulls state and installs providers. `plan` writes the plan to a file and saves it as a build artifact for review. `apply` applies exactly that saved plan and stores the result.

![GitHub, CircleCI and Terraform with state in S3](/articles/n-tier-dr-audit/ci-infrastructure.jpg)

### Application releases

Developers commit to GitHub, where code scanning and other security checks belong. A maintainer's approval to merge into the development branch triggers CircleCI to build the artifact, either in Docker (image kept in a registry or ECS) or on a VM. The artifact is stored in Nexus, Artifactory or S3. Ansible picks it up and deploys to each environment in turn. It can also take a backup of the running version first and roll back, either from a standalone job or in a cascade that runs automatically when an upgrade fails.

![GitHub, CircleCI, artifact store and Ansible promoting through development, pre-production and production](/articles/n-tier-dr-audit/ci-application.jpg)

## Chaos engineering

AWS Fault Injection Simulator runs experiments against EC2 and RDS. An experiment template describes the fault: terminating instances, or injecting a custom failure, so that you can watch the Auto Scaling group replace capacity and the automatic remediation fire. Always add a stop condition, a CloudWatch alarm that ends the experiment if it crosses a threshold. It is optional in the service, but running without it removes the guardrail.

![Fault Injection Simulator with experiment templates and CloudWatch alarm safeguards](/articles/n-tier-dr-audit/fault-injection.jpg)

## Cost and reporting

- **Trusted Advisor** compares the account with AWS practice and flags savings and performance issues, such as idle RDS instances, underused replicas, oversized EC2 instances, EBS throughput and CloudFront configuration. With heavy RDS use in this design, replicas deserve regular review.
- **Cost Explorer** shows spending trends, forecasts and Reserved Instance coverage, which helps to plan how spend grows with load.
- **Cost and Usage Report** delivers hourly usage to S3, as CSV, for your own analysis, such as finding which bucket drives data transfer cost.
- **AWS Budgets** and **Compute Optimizer** complete the picture, with alerts on spend and right sizing advice.

## Service levels and error budgets

An SLA is a business contract that says what the provider owes when the service falls short: unplanned outages, failed DR or high availability, changes made outside approved windows, and similar. An SLI is a measured indicator, an SLO is the target for that indicator, and SLAs are built on SLOs. Useful signals are availability, traffic, throughput, error rate, durability and response time.

Set realistic targets, because 100 percent availability is expensive and in practice unreachable. Show on a dashboard only the indicators that matter for this use case, and publish the SLOs so that users know what to expect.

The **error budget** is one minus the SLO. A 99.9 percent SLO leaves 0.1 percent. If the budget is two hours in a 28 day period and two incidents have used 1.5 hours in the first five days, only 30 minutes remain, and the team should slow releases and invest in reliability. A healthy budget lets developers take more risk, and an exhausted one tells them to make safer choices. It turns the argument between speed and stability into a number both sides share.

## A serverless variant

The same application can run without servers. Uploads to the data bucket trigger a Lambda function that places a message on an SQS queue, with a dead letter queue for failures. A second function consumes the queue and writes image metadata to DynamoDB. API Gateway fronts three Lambda functions for read, write and delete against DynamoDB. CloudFront and WAF protect the API, and the audit VPC receives the same logs and findings.

Operations shrink and scaling is automatic. Monitoring and auditing become harder, because there are no hosts to inspect and the evidence comes from the service logs alone. Delivery can use the AWS developer tools for CI/CD. This variant is a design sketch and has not been worked through in the detail of the n-tier version above.

[![Serverless image management with the same audit tooling](/articles/n-tier-dr-audit/serverless-variant.jpg)](/articles/n-tier-dr-audit/serverless-variant.jpg)

## What this design does not cover

- It is a design, so there is no tested Terraform repository and no cost figure yet.
- It has no formal threat model. The controls above are a sensible baseline, not a proof against a specific adversary.
- The audit stack lives in a VPC for the diagram's sake. A dedicated audit account is the stronger boundary.
