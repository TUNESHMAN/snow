import { Issue } from '@dto/jira';
import { filterIssueData } from './filter-issues';

describe('filter issues', () => {
  it('should filter the data correcly', () => {
    const issueData: Issue[] = [
      {
        id: '10005',
        self: 'https://test-dev.atlassian.net/rest/agile/1.0/issue/10005',
        key: 'KPROJ-6',
        expand: '',
        fields: {
          issuetype: { name: 'Story' },
          summary: 'Create Prompt 1',
          status: {
            self: 'https://test-dev.atlassian.net/rest/api/2/status/10001',
            description:
              'This issue is being actively worked on at the moment by the assignee.',
            name: 'In Progress',
            id: '10001',
            statusCategory: {
              self: 'https://test-dev.atlassian.net/rest/api/2/statuscategory/4',
              id: 4,
              key: 'indeterminate',
              colorName: 'yellow',
              name: 'In Progress',
            },
          },
          comment: {
            comments: [
              {
                self: 'https://test-dev.atlassian.net/rest/api/2/issue/10005/comment/10010',
                id: '10010',
                author: {
                  self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=9d97',
                  accountId: '9d97',
                  avatarUrls: {
                    '48x48':
                      'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/HW-3.png',
                    '24x24':
                      'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/HW-3.png',
                    '16x16':
                      'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/HW-3.png',
                    '32x32':
                      'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/HW-3.png',
                  },
                  displayName: 'Test',
                  active: true,
                  timeZone: 'Europe/London',
                  accountType: 'atlassian',
                },
                body: '*Blockers and impediments*\n\nBlocker: API response delay - The API is not responding as expected.\n\nImpact: This is causing a delay in data retrieval for the user authentication feature\n\nSteps taken to Unblock: The Team continue to investigate the issue.\n\nRequired Assistance: Not currently\n\nNext Steps: If Blocker is not removed in XX days, the team will escalate this issue to _Joe Bloggs_',
                updateAuthor: {
                  self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=9d97',
                  accountId: '9d97',
                  avatarUrls: {
                    '48x48':
                      'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/HW-3.png',
                    '24x24':
                      'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/HW-3.png',
                    '16x16':
                      'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/HW-3.png',
                    '32x32':
                      'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/HW-3.png',
                  },
                  displayName: 'Test',
                  active: true,
                  timeZone: 'Europe/London',
                  accountType: 'atlassian',
                },
                created: '2024-11-14T16:51:33.838+0000',
                updated: '2024-11-14T16:51:33.838+0000',
                jsdPublic: true,
              },
            ],
          },
        },
      },
    ];

    expect(filterIssueData(issueData)).toMatchSnapshot();
  });
});
