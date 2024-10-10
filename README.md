# SNOW Service 🌨️

## Overview

An AI-powered JIRA extension that delivers personalised project progress summaries, crafted to align with each stakeholder's unique communication style, role, learning preferences, and interests. Effectively each stakeholder defines their own communication plan - they can outline the purpose, frequency and format.

## Table of Contents

- [Proposed Architecture](#proposed-architecture)
- [Deployment](#deployment)
- [Configuration Files](#configuration-files)
- [Installing the App in Jira](#installing-the-app-in-jira)
- [Todo List](#todo-list)

## Getting Started

**Important**: To get started, ensure that you cd into the snow-service folder and run `npm run prepare` which sets up Husky when it is not in the root directory.

## Proposed Architecture

The following diagram shows the proposed architecture for the solution:

![Architecture Diagram](./docs/images/architecture.png)

#### Description

1. ELT members use the SNOW app through the Atlassian Jira apps section. This is where they schedule their reports, choose predefined personas etc. It is also where they can add feedback.
2. We have an Amazon CloudFront distribution as a proxy to API Gateway which has a WAF enabled. The reason we have our own distribution instead of using an Edge Optimised REST API is that we needed to override certain security headers as Atlassian works within an Iframe for our content returned using handlebars. This also gives us the ability to extend the timeout period on the request if needed for future realtime integration with AI (only possible with Regional REST APIs)
3. We have a Lambdalith using the ACE framework which has middleware for authentication. This is the main entry point for the service as a set of APIs which return UI (HTML/CSS/JS) and data.
4. All data is stored in DynamoDB as a single table design (adjacent list pattern).
5. We have a stream processor Lambda function which listens to the stream of data changes and schedules the reports (or amends/deletes). There is a DLQ for any reason that the stream processor has issues.
6. We use the Amazon EventBridge Scheduling service to schedule the message to push to our queue processor at the correct time. There is a DLQ on the EventBridge Scheduler for any reason it is unable to interact with SQS.
7. The queue processor Lambda function takes the message from SQS which has all of the relevant information. It gets additional data that it needs from the DynamoDB table and from Jira by calling back on to the service (_this is done through impersonating the user via access token which is discussed in the Authentication & Authorization section of the document_). **Note** - using the queue to read from means we can also throttle any requests to the Jira API if needed.
8. The queue processor uses Amazon Bedrock to get personalised insights for the report, and puts the entire message on an email queue for async processing.
9. The email SQS queue is used to ensure that we never lose any messages which are scheduled to be published following personalisation.
10. The email processor Lambda function reads from the queue and uses SES to send the email. If there are any issues we have a DLQ so we never lose the messages.
11. The ELT member receives their AI personalised reports.

## Deployment

When you push your local branch and create a PR into `develop` you will get an automated build using GitHub action workflows.

To deploy the solution manually run `npm run deploy` in the `snow-service` folder.
To remove the solution please run `npm run remove` in the same folder.

> **Note**: The npm script takes the current stage from GitHub automatically as shown below as an example:

```
"cdkdeploy": "STAGE=$(git rev-parse --abbrev-ref HEAD | sed 's/^feature\\///') cdk deploy --all",
 "deploy": "npm run cdkdeploy -- --profile AdministratorAccess-209479303682",
```

You will see that we are using the correct profile of `AdministratorAccess-209479303682` which is done using AWS SSO and **all team members must use** (https://leighton.atlassian.net/wiki/spaces/AC/pages/2660761606/AWS+SSO+Configuration)

## Configuration Files

Jira and ACE works with two specific configuration files:

1. atlassian-connect.json
2. config.json

Both of these files are at the root of the project, and are generated on the fly when you perform a synth or deploy in the CDK through the npm script `npm run predeploy` which runs the following code:

`STAGE=$(git rev-parse --abbrev-ref HEAD | sed 's/^feature\\///') ts-node ./generate-config.ts`

This runs the generate-config script passing in the correct stage (branch).

**Note**: Please do not check these into the repo with your changes.

## Installing the app in Jira

The following steps discuss how we can install the application in Jira:

- Log into https://snow-develop.atlassian.net
- Click on '**Apps**' in the top menu bar.
- Click on '**Manage Your Apps**'.
- Click on:
  - '**Upload App**' to upload a new app.
  - Your app and then '**Uninstall**' to remove the app.
- When uploading a new app we need to put the correct URL into the text box, for example `https://api-develop.snow.leightonlabs.com/atlassian-connect.json`.

**Note**: This URL returns the app description which is used to install the application.

## Todo List

- [ ] Ensure Cors options are per stage.
- [x] Added API proxy integration
- [ ] Replace console logs with Logger.
- [ ] Use the Progressive Lambda construct and ensure for develop and ephermeral it is set as all at once deploy.
