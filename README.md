# SNOW Service 🌨️

## Overview

An AI-powered JIRA extension that delivers personalised project progress summaries, crafted to align with each stakeholder's unique communication style, role, learning preferences, and interests. Effectively each stakeholder defines their own communication plan - they can outline the purpose, frequency and format.

## Table of Contents

- [Proposed Architecture](#proposed-architecture)
- [Deployment](#deployment)
- [Configuration Files](#configuration-files)
- [Installing the App in Jira](#installing-the-app-in-jira)
- [Testing](#testing)
- [Postman](#postman)
- [Todo List](#todo-list)

## Getting Started

**Important**: To get started, ensure that you cd into the snow-service folder and run `npm run prepare` which sets up Husky when it is not in the root directory.

## Proposed Architecture

The following diagram shows the proposed architecture for the solution:

![Architecture Diagram](./docs/images/architecture.jpg)

### Description

1. ELT members use the SNOW app through the Atlassian Jira apps section. This is where they schedule their reports, choose predefined personas etc. It is also where they can add feedback.
2. We have an Amazon CloudFront distribution as a proxy to API Gateway which has a WAF enabled. The reason we have our own distribution instead of using an Edge Optimised REST API is that we needed to override certain security headers as Atlassian works within an Iframe for our content returned using handlebars. This also gives us the ability to extend the timeout period on the request if needed for future realtime integration with AI (only possible with Regional REST APIs)
3. We have a Lambdalith using the ACE framework which has middleware for authentication. This is the main entry point for the service as a set of APIs which return UI (HTML/CSS/JS) and data.
4. All data is stored in DynamoDB as a single table design (adjacent list pattern).
5. We have a stream processor Lambda function which listens to the stream of data changes and schedules the reports (or amends/deletes). There is a DLQ for any reason that the stream processor has issues.
6. We use the Amazon EventBridge Scheduling service to schedule the message to push to our queue processor at the correct time. There is a DLQ on the EventBridge Scheduler for any reason it is unable to interact with SQS.
7. The queue processor Lambda function takes the message from SQS which has all of the relevant information. It gets additional data that it needs from the DynamoDB table and from Jira by calling back on to the service (_this is done through impersonating the user via access token which is discussed in the Authentication & Authorization section of the document_). **Note** - using the queue to read from means we can also throttle any requests to the Jira API if needed.
8. The queue processor uses Amazon Bedrock to get personalised insights for the report, and puts the message on an email queue for async processing with a key/path to the content; whilst writing the generated email content into an S3 bucket for the given key.
9. The email SQS queue is used to ensure that we never lose any messages which are scheduled to be published following personalisation.
10. The email processor Lambda function reads from the queue, grabs the email content from the S3 bucket using the key, and uses SES to send the email. If there are any issues we have a DLQ so we never lose the messages.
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

You will see that we are using the correct profile of `AdministratorAccess-209479303682` which is done using AWS SSO and **all team members must use** (<https://leighton.atlassian.net/wiki/spaces/AC/pages/2660761606/AWS+SSO+Configuration>)

## Environment URLs

We have the following urls for our environments

Prod
<https://api.app.snow.leightonlabs.com>

Staging
<https://api.staging.snow.leightonlabs.com>

Develop
<https://api.develop.snow.leightonlabs.com>

Ephemeral
<https://api-snow-39.develop.snow.leightonlabs.com>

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

- Log into <https://snow-develop.atlassian.net>
- Click on '**Apps**' in the top menu bar.
- Click on '**Manage Your Apps**'.
- Click on:
  - '**Upload App**' to upload a new app.
  - Your app and then '**Uninstall**' to remove the app.
- When uploading a new app we need to put the correct URL into the text box, for example `https://api-develop.snow.leightonlabs.com/atlassian-connect.json`.

**Note**: This URL returns the app description which is used to install the application.

## Service Table Design

The following lists the single table design and adjacent list-pattern for the main `service-table`.

> **Note** I have simplified this example by removing the additional properties for each entity, like names etc

> **Note** The reason we kept client and user adjacent list patterns separate is that we are always in the context of one client which we get from the token (session)

### Mermaid Syntax Diagram

The following diagram shows at a high level the conceptual links between entities

![Table Design](./docs/images/table-design.png)

#### 1. Client (This is essentially the company using the Jira plugin)

| Field   | Type     | Description         |
| ------- | -------- | ------------------- |
| PK      | `string` | `CLIENT#<clientId>` |
| SK      | `string` | `#CLIENT`           |
| created | `string` | ISO 8601 Date/Time  |
| updated | `string` | ISO 8601 Date/Time  |

| Access Pattern   | Query Type | Key Condition Expression                  | Filter Expression | Resource URL             |
| ---------------- | ---------- | ----------------------------------------- | ----------------- | ------------------------ |
| Get client by ID | `GetItem`  | `PK = CLIENT#<clientId> AND SK = #CLIENT` | N/A               | `/v1/clients/{clientId}` |

---

#### 2. Users for a Client (we can have 1..n)

| Field       | Type       | Description                                    |
| ----------- | ---------- | ---------------------------------------------- |
| PK          | `string`   | `CLIENT#<clientId>`                            |
| SK          | `string`   | `USER#<userId>`                                |
| created     | `string`   | ISO 8601 Date/Time                             |
| updated     | `string`   | ISO 8601 Date/Time                             |
| personaTags | `string[]` | Persona tags (e.g. concise, bullet-points etc) |

> **Note** We will also have persona related tags on the user record i.e. they like 'concise', 'bullet points' etc

| Access Pattern            | Query Type | Key Condition Expression                              | Filter Expression | Resource URL                            |
| ------------------------- | ---------- | ----------------------------------------------------- | ----------------- | --------------------------------------- |
| Get user by ID            | `GetItem`  | `PK = CLIENT#<clientId> AND SK = USER#<userId>`       | N/A               | `/v1/clients/{clientId}/users/{userId}` |
| List all users for client | `Query`    | `PK = CLIENT#<clientId> AND begins_with(SK, 'USER#')` | N/A               | `/v1/clients/{clientId}/users`          |

---

#### 3. Reports for a Client (we can have 1..n)

| Field      | Type       | Description                              |
| ---------- | ---------- | ---------------------------------------- |
| PK         | `string`   | `CLIENT#<clientId>`                      |
| SK         | `string`   | `REPORT#<reportId>`                      |
| created    | `string`   | ISO 8601 Date/Time                       |
| updated    | `string`   | ISO 8601 Date/Time                       |
| roleTypeId | `string`   | ID of the associated role (CTO, CBO etc) |
| projectIds | `string[]` | IDs of the jira projects                 |

| Access Pattern              | Query Type | Key Condition Expression                                | Filter Expression | Resource URL                                |
| --------------------------- | ---------- | ------------------------------------------------------- | ----------------- | ------------------------------------------- |
| Get report by ID            | `GetItem`  | `PK = CLIENT#<clientId> AND SK = REPORT#<reportId>`     | N/A               | `/v1/clients/{clientId}/reports/{reportId}` |
| List all reports for client | `Query`    | `PK = CLIENT#<clientId> AND begins_with(SK, 'REPORT#')` | N/A               | `/v1/clients/{clientId}/reports`            |

---

### 4. Recipient (Tracks who receives a report)

#### Table Schema

| Field     | Type     | Description                            |
| --------- | -------- | -------------------------------------- |
| `PK`      | `string` | `CLIENT#<clientId>`                    |
| `SK`      | `string` | `REPORT#<reportId>#RECIPIENT#<userId>` |
| `userId`  | `string` | Foreign key for the associated user    |
| `created` | `string` | ISO 8601 Date/Time                     |
| `updated` | `string` | ISO 8601 Date/Time                     |

#### GSI for Querying Reports by Recipient

| GSI Name | Partition Key | Sort Key | Description                                              |
| -------- | ------------- | -------- | -------------------------------------------------------- |
| `GSI1`   | `userId`      | `SK`     | Allows querying all reports for a recipient by `userId`. |

#### Access Patterns

| Access Pattern                   | Query Type | Key Condition Expression                                                     | Filter Expression            | Resource URL                                        |
| -------------------------------- | ---------- | ---------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------- |
| Get recipient by ID              | `Query`    | `PK = CLIENT#<clientId> AND SK = REPORT#<reportId>#RECIPIENT#<recipientId>`  | N/A                          | `/v1/reports/{reportId}/recipients/{recipientId}`   |
| List all recipients for a report | `Query`    | `PK = CLIENT#<clientId> AND begins_with(SK, 'REPORT#<reportId>#RECIPIENT#')` | N/A                          | `/v1/reports/{reportId}/recipients`                 |
| Get report with all recipients   | `Query`    | `PK = CLIENT#<clientId> AND begins_with(SK, 'REPORT#<reportId>')`            | N/A                          | `/v1/clients/{clientId}/reports/{reportId}/details` |
| List all reports for a recipient | `Query`    | `userId = <userId>`                                                          | `begins_with(SK, 'REPORT#')` | `/v1/users/{userId}/reports`                        |

---

#### 5. Roles for a Client (we can have 1..n)

| Field   | Type     | Description         |
| ------- | -------- | ------------------- |
| PK      | `string` | `CLIENT#<clientId>` |
| SK      | `string` | `ROLE#<roleId>`     |
| created | `string` | ISO 8601 Date/Time  |
| updated | `string` | ISO 8601 Date/Time  |

| Access Pattern            | Query Type | Key Condition Expression                              | Filter Expression | Resource URL                            |
| ------------------------- | ---------- | ----------------------------------------------------- | ----------------- | --------------------------------------- |
| Get role by ID            | `Query`    | `PK = CLIENT#<clientId> AND SK = ROLE#<roleId>`       | N/A               | `/v1/clients/{clientId}/roles/{roleId}` |
| List all roles for client | `Query`    | `PK = CLIENT#<clientId> AND begins_with(SK, 'ROLE#')` | N/A               | `/v1/clients/{clientId}/roles`          |

---

#### 6. Feedback for a User (we can have 1..n)

| Field   | Type     | Description             |
| ------- | -------- | ----------------------- |
| PK      | `string` | `USER#<userId>`         |
| SK      | `string` | `FEEDBACK#<feedbackId>` |
| created | `string` | ISO 8601 Date/Time      |
| updated | `string` | ISO 8601 Date/Time      |

| Access Pattern               | Query Type | Key Condition Expression                              | Filter Expression | Resource URL                               |
| ---------------------------- | ---------- | ----------------------------------------------------- | ----------------- | ------------------------------------------ |
| Get feedback by ID           | `Query`    | `PK = USER#<userId> AND SK = FEEDBACK#<feedbackId>`   | N/A               | `/v1/users/{userId}/feedback/{feedbackId}` |
| List all feedback for a user | `Query`    | `PK = USER#<userId> AND begins_with(SK, 'FEEDBACK#')` | N/A               | `/v1/users/{userId}/feedback`              |

---

#### 7. Report Audit Records

| Field   | Type     | Description                                                |
| ------- | -------- | ---------------------------------------------------------- |
| `PK`    | `string` | `REPORT#<reportId>`                                        |
| `SK`    | `string` | `REPORTAUDIT#<auditId>`                                    |
| created | `string` | ISO 8601 Date/Time                                         |
| updated | `string` | ISO 8601 Date/Time                                         |
| status  | `string` | `CREATED, SCHEDULED, PROCESSED, EMAILED, AMENDED, DELETED` |

| Access Pattern               | Query Type | Key Condition Expression                                     | Filter Expression | Resource URL                              |
| ---------------------------- | ---------- | ------------------------------------------------------------ | ----------------- | ----------------------------------------- |
| Get audit by ID              | `Query`    | `PK = REPORT#<reportId> AND SK = REPORTAUDIT#<auditId>`      | N/A               | `/v1/reports/{reportId}/audits/{auditId}` |
| List all audits for a report | `Query`    | `PK = REPORT#<reportId> AND begins_with(SK, 'REPORTAUDIT#')` | N/A               | `/v1/reports/{reportId}/audits`           |

---

#### 8. Custom Fields for a Client (we can have 1..n)

| Field   | Type     | Description                     |
| ------- | -------- | ------------------------------- |
| PK      | `string` | `CLIENT#<clientId>`             |
| SK      | `string` | `CUSTOMFIELD#<customFieldName>` |
| created | `string` | ISO 8601 Date/Time              |
| updated | `string` | ISO 8601 Date/Time              |

| Access Pattern                    | Query Type | Key Condition Expression                                         | Filter Expression | Resource URL                |
| --------------------------------- | ---------- | ---------------------------------------------------------------- | ----------------- | --------------------------- |
| Get custom field by Name          | `Query`    | `PK = CLIENT#<clientId> AND SK = CUSTOMFIELD#<customFieldName>`  | N/A               | N/A                         |
| List all custom fields for client | `Query`    | `PK = CLIENT#<clientId> AND begins_with(SK, 'CUSTOMFIELD#')`     | N/A               | N/A                         |

### Example Data for Client and children records

The following shows the data for a given client with two users and multiple reports

> **Note** I have simplified this example by exchanging UUIDs for numbers and letters

| PK             | SK                             | Type         | Description                                      |
| -------------- | ------------------------------ | ------------ | ------------------------------------------------ |
| CLIENT#123     | #CLIENT                        | Client       | Record representing the client.                  |
| CLIENT#123     | USER#userA                     | User         | User "userA" associated with the client.         |
| CLIENT#123     | USER#userB                     | User         | User "userB" associated with the client.         |
| CLIENT#123     | REPORT#report1                 | Report       | Report "report1" belonging to the client.        |
| CLIENT#123     | REPORT#report1#RECIPIENT#userA | Recipient    | Recipient "userA" for report "report1".          |
| CLIENT#123     | REPORT#report1#RECIPIENT#userB | Recipient    | Recipient "userB" for report "report1".          |
| CLIENT#123     | ROLE#role1                     | Role         | Role "role1" (e.g., CTO) defined for the client. |
| CLIENT#123     | ROLE#role2                     | Role         | Role "role2" (e.g., CFO) defined for the client. |
| USER#userA     | FEEDBACK#feedback1             | Feedback     | Feedback record from "userA".                    |
| USER#userB     | FEEDBACK#feedback2             | Feedback     | Feedback record from "userB".                    |
| REPORT#report1 | REPORTAUDIT#audit1             | Report Audit | Audit record for report "report1" (CREATED).     |
| REPORT#report1 | REPORTAUDIT#audit2             | Report Audit | Audit record for report "report1" (EMAILED).     |

## Important points for Bedrock

- Role: With the role, we can differentiate between various participants in the message exchange during the interaction with language models. The "role" helps to identify who the message is coming from. The common roles are:
  "user": The end-user asking questions or providing inputs.
  "assistant": This is the AI or model providing a response.
  "system": This is used to define the behavior or instructions for the assistant at the start of the conversation.
- temperature: This controls the randomness or creativity of the model's output.
- stop_sequences: This helps to contol the end of the model's response. It is a list of strings that sthe model not to generate more tokens.
- top_k: If we set top_k to 50, it means the model will select the next token from the top 50 most likely options. It simply limits the model's response to the top k most probable tokens.
- top_p: If we set top_p to 0.9, it means the model will sample from the smallest possible set of tokens whose probabilities add up to 90%.
- max_tokens_to_sample: This defines the maximum number of tokens (this includes punctuations, words, etc.) that the language model is able to generate in response to the prompt. A token could be just a character of text.

## Testing

Testing in the repo is split between:

- **e2e tests** (`npm run test:e2e or test:e2e:watch`) - this is specifically e2e tests of the infrastructure.
- **integration tests** (`npm run test:integration or test:integration:watch`) - this is specifically for integration testing parts of the infrastructure.
- **int tests** (specific to secondary adapters) (`npm run test:int or test:int:watch`) - this is specifically testing the secondary adapters against services.
- **unit tests** (`npm run test or test:watch`) - this is the running of the unit tests.

## Postman

We have a Postman file in our repo here: `postman/snow-service.postman_collection.json` which allows us to hit the relevant API endpoints.

In order to do this, we have a switch in the `routes` file which removes the API token validation middleware if the main `service` lambda function lambdalith has the evnvironment variable `DEVELOPMENT_MODE` set to `true`.

> Note: This is only to be used in ephemeral environments whilst in development.

## UI Testing and Development with Storybook

Storybook is installed in the `snow-service` repo and is configured for web component development. This does affect the creation of stories as they are structure differently to React/Vue/Angular stories.

Stories should be created following Atomic Design Principals - <https://bradfrost.com/blog/post/atomic-web-design/>

To run Storybook run `npm run storybook` form the snow-service folder.

## Requirements for Web Component Stories in Storybook

### 1. Using HTML Templates for Stories

- Web Component stories are built using HTML templates rather than JSX.
- Story templates often use `document.createElement` to create elements and `setAttribute` to assign properties, providing flexibility for attributes, innerHTML, and slot content.

### 2. Controls and `argTypes` for Attribute Binding

- `argTypes` in Storybook allow you to define controls for attributes (e.g., `variant`, `size`) that users can adjust in the Storybook UI.
- Web Component attributes are controlled via `setAttribute`, as they do not use props like React or Vue components.

### 3. Event Handling

- Web Components use native DOM events, requiring event listeners in the story template (e.g., `addEventListener`).
- Custom events (e.g., `CustomEvent`) can be dispatched by the component and handled in the story for interactive testing.

### 4. Styles and Shadow DOM

- Web Components in this project often use the Shadow DOM for encapsulated styling.
- Ensure that styles scoped within Shadow DOM are not affected by external CSS; use Storybook's preview settings to style the story’s outer wrapper as needed.

### 5. Limitations Compared to Framework-Specific Stories

- Web Component stories require manual DOM manipulation and lack the reactivity found in frameworks like Vue or Angular.
- Attributes and event listeners need to be directly updated and handled within each story.
