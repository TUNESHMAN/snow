import {
  AssertionsMet,
  Tone,
  responseAssertions,
} from '@packages/aws-async-test-library/ai-assertions';
import { projectStatus } from '@shared/report-sections';
import { commentsReports } from '@shared/report-sections/comments-reports';

describe('ai-prompts', () => {
  describe('validation for project status', () => {
    it('should successfully return the correct response', async () => {
      expect.assertions(3);

      const epicData = [
        {
          comments: [
            {
              body: 'On Schedule',
              updated: '2024-11-13T17:03:15.322+0000',
            },
            {
              body: '*Project Status:*\n\nOn Schedule\n\nThe Epic is tracking to be complete on time with no concerns',
              updated: '2024-11-14T10:30:48.826+0000',
            },
            {
              body: '*Key Milestone*\n\nEpic Name: Database Set Up\n\nMilestone Date: {{2024-11-15}}\n\nStatus: In Progress\n\nComments: On track to complete by milestone date',
              updated: '2024-11-14T12:26:25.345+0000',
            },
            {
              body: '*Risks*\n\nRisk Status: None\n\nDescription: N/A\n\nComments: N/A',
              updated: '2024-11-14T12:28:14.624+0000',
            },
          ],
          summary: 'Database Setup',
        },
        {
          comments: [
            {
              body: '*Project Status:*\n\nBehind Schedule\n\nProgress has been slow due to unforeseen absence. The team is confident they can get back on track.',
              updated: '2024-11-14T10:31:02.388+0000',
            },
            {
              body: '*Key Milestone*\n\nEpic Name: Next Epic\n\nMilestone Date: {{2024-11-21}}\n\nStatus: To-Do\n\nComments: Due to unplanned absence this is now planned for Sprint 3',
              updated: '2024-11-14T12:27:31.357+0000',
            },
            {
              body: '*Risks*\n\nRisk Status: *Medium*\n\nDescription: Resource Allocation\n\nComments: Unplanned absence has impacted availability during this sprint. We have matched available capacity to Sprint Scope and moved 5 Stories out of the Sprint and into the Backlog, but we have additional capacity unaccounted for in the next sprint so no predicted impact to the Project Delivery Date, only the Delivery of this feature.',
              updated: '2024-11-14T12:27:55.991+0000',
            },
          ],
          summary: 'Next Epic',
        },
      ];

      // arrange - we dont use the api test harness in this test - but we ensure the summary is neutral in tone
      const text = await projectStatus(epicData);

      // act / assert - we test the response is correct
      const assertionPrompt = `
        - It states that the total number of Epics is 2.
        - It states there is 1 Epic on schedule.
        - It states there is 1 Epic behind schedule.
        - It states there is 0 Epic ahead of schedule.
        - It provides additional details on Database Setup and Next Epic`;

      const assertionResponse = await responseAssertions({
        prompt: assertionPrompt,
        text: text,
      });

      expect(assertionResponse.assertionsMet).toEqual(AssertionsMet.yes);
      expect(assertionResponse.tone).toEqual(Tone.neutral);
      expect(assertionResponse.score).toBeGreaterThanOrEqual(9);
    }, 120000);
  });

  describe('validation for risks', () => {
    it('should successfully return the correct response', async () => {
      expect.assertions(3);

      const epicData = [
        {
          comments: [
            {
              body: 'low risk',
              updated: '2024-11-13T17:03:15.322+0000',
            },
            {
              body: '*Project Status:*\n\nOn Schedule\n\nThe issue is tracking to be complete on time with no concerns',
              updated: '2024-11-14T10:30:48.826+0000',
            },
            {
              body: '*Key Milestone*\n\nIssue Name: Database Set Up\n\nMilestone Date: {{2024-11-15}}\n\nStatus: In Progress\n\nComments: On track to complete by milestone date',
              updated: '2024-11-14T12:26:25.345+0000',
            },
            {
              body: '*Risks*\n\nRisk Status: low\n\nDescription: N/A\n\nComments: N/A',
              updated: '2024-11-14T12:28:14.624+0000',
            },
          ],
          summary: 'Database Setup',
        },
        {
          comments: [
            {
              body: '*Project Status:*\n\nBehind Schedule\n\nProgress has been slow due to unforeseen absence. The team is confident they can get back on track.',
              updated: '2024-11-14T10:31:02.388+0000',
            },
            {
              body: '*Key Milestone*\n\nEpic Name: New issue\n\nMilestone Date: {{2024-11-21}}\n\nStatus: To-Do\n\nComments: Due to unplanned absence this is now planned for Sprint 3',
              updated: '2024-11-14T12:27:31.357+0000',
            },
            {
              body: '*Risks*\n\nRisk Status: *High*\n\nDescription: Resource Allocation\n\nComments: Unplanned absence has impacted availability during this sprint. We have matched available capacity to Sprint Scope and moved 5 Stories out of the Sprint and into the Backlog, but we have additional capacity unaccounted for in the next sprint so no predicted impact to the Project Delivery Date, only the Delivery of this feature.',
              updated: '2024-11-14T12:27:55.991+0000',
            },
          ],
          summary: 'New Issue',
        },
      ];

      // arrange - we dont use the api test harness in this test - but we ensure the summary is neutral in tone
      const text = await commentsReports(epicData, '');

      // act / assert - we test the response is correct
      const assertionPrompt = `
        - It states that the total number of Issues is 2.
        - It states there is 1 Issue with low risk.
        - It states there is 1 Issue with high risk.
        - It provides additional details on Database Setup and New issue`;

      const assertionResponse = await responseAssertions({
        prompt: assertionPrompt,
        text: text,
      });

      expect(assertionResponse.assertionsMet).toEqual(AssertionsMet.yes);
      expect(assertionResponse.tone).toEqual(Tone.neutral);
      expect(assertionResponse.score).toBeGreaterThanOrEqual(9);
    }, 120000);
  });
});
