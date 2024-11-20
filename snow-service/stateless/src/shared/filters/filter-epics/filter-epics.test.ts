import { Epic } from '@dto/jira';
import { filterEpicData } from './filter-epics';

describe('filter epics', () => {
  it('should filter the data correcly', () => {
    const epicData: Epic[] = [
      {
        id: 10000,
        key: 'KPROJ-1',
        self: 'https://test-dev.atlassian.net/rest/agile/1.0/epic/10000',
        name: '',
        summary: 'Database Setup',
        color: {
          key: 'color_1',
        },
        issueColor: {
          key: 'purple',
        },
        done: false,
        comment: {
          comments: [
            {
              self: 'https://test-dev.atlassian.net/rest/api/2/issue/10000/comment/10000',
              id: '10000',
              author: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=5b23107b4f37b344ac730781',
                accountId: '5b23107b4f37b344ac730781',
                avatarUrls: {
                  '48x48':
                    'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/KS-1.png',
                  '24x24':
                    'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/KS-1.png',
                  '16x16':
                    'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/KS-1.png',
                  '32x32':
                    'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/KS-1.png',
                },
                displayName: 'Tom Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              body: 'On Schedule',
              updateAuthor: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=5b23107b4f37b344ac730781',
                accountId: '5b23107b4f37b344ac730781',
                avatarUrls: {
                  '48x48':
                    'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/KS-1.png',
                  '24x24':
                    'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/KS-1.png',
                  '16x16':
                    'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/KS-1.png',
                  '32x32':
                    'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net/initials/KS-1.png',
                },
                displayName: 'Tom Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              created: '2024-11-13T17:03:15.322+0000',
              updated: '2024-11-13T17:03:15.322+0000',
              jsdPublic: true,
            },
            {
              self: 'https://test-dev.atlassian.net/rest/api/2/issue/10000/comment/10001',
              id: '10001',
              author: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              body: '*Project Status:*\n\nOn Schedule\n\nThe Epic is tracking to be complete on time with no concerns',
              updateAuthor: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              created: '2024-11-14T10:30:48.826+0000',
              updated: '2024-11-14T10:30:48.826+0000',
              jsdPublic: true,
            },
            {
              self: 'https://test-dev.atlassian.net/rest/api/2/issue/10000/comment/10003',
              id: '10003',
              author: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              body: '*Key Milestone*\n\nEpic Name: Database Set Up\n\nMilestone Date: {{2024-11-15}} \n\nStatus: In Progress\n\nComments: On track to complete by milestone date',
              updateAuthor: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              created: '2024-11-14T12:26:25.345+0000',
              updated: '2024-11-14T12:26:25.345+0000',
              jsdPublic: true,
            },
            {
              self: 'https://test-dev.atlassian.net/rest/api/2/issue/10000/comment/10006',
              id: '10006',
              author: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              body: '*Risks*\n\nRisk Status: None\n\nDescription: N/A\n\nComments: N/A',
              updateAuthor: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              created: '2024-11-14T12:28:14.624+0000',
              updated: '2024-11-14T12:28:14.624+0000',
              jsdPublic: true,
            },
          ],
          self: 'https://test-dev.atlassian.net/rest/api/2/issue/10000/comment',
          maxResults: 4,
          total: 4,
          startAt: 0,
        },
      },
      {
        id: 10004,
        key: 'KPROJ-5',
        self: 'https://test-dev.atlassian.net/rest/agile/1.0/epic/10004',
        name: '',
        summary: 'Next Epic',
        color: {
          key: 'color_1',
        },
        issueColor: {
          key: 'purple',
        },
        done: false,
        comment: {
          comments: [
            {
              self: 'https://test-dev.atlassian.net/rest/api/2/issue/10004/comment/10002',
              id: '10002',
              author: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              body: '*Project Status:*\n\nBehind Schedule\n\nProgress has been slow due to unforeseen absence. The team is confident they can get back on track.',
              updateAuthor: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              created: '2024-11-14T10:31:02.388+0000',
              updated: '2024-11-14T10:31:02.388+0000',
              jsdPublic: true,
            },
            {
              self: 'https://test-dev.atlassian.net/rest/api/2/issue/10004/comment/10004',
              id: '10004',
              author: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              body: '*Key Milestone*\n\nEpic Name: Next Epic\n\nMilestone Date: {{2024-11-21}} \n\nStatus: To-Do\n\nComments: Due to unplanned absence this is now planned for Sprint 3',
              updateAuthor: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              created: '2024-11-14T12:27:31.357+0000',
              updated: '2024-11-14T12:27:31.357+0000',
              jsdPublic: true,
            },
            {
              self: 'https://test-dev.atlassian.net/rest/api/2/issue/10004/comment/10005',
              id: '10005',
              author: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              body: '*Risks*\n\nRisk Status: *Medium*\n\nDescription: Resource Allocation\n\nComments: Unplanned absence has impacted availability during this sprint. We have matched available capacity to Sprint Scope and moved 5 Stories out of the Sprint and into the Backlog, but we have additional capacity unaccounted for in the next sprint so no predicted impact to the Project Delivery Date, only the Delivery of this feature.',
              updateAuthor: {
                self: 'https://test-dev.atlassian.net/rest/api/2/user?accountId=4535629d9796ea1b8719be35',
                accountId: '4535629d9796ea1b8719be35',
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
                displayName: 'Lucy Test',
                active: true,
                timeZone: 'Europe/London',
                accountType: 'atlassian',
              },
              created: '2024-11-14T12:27:55.991+0000',
              updated: '2024-11-14T12:27:55.991+0000',
              jsdPublic: true,
            },
          ],
          self: 'https://test-dev.atlassian.net/rest/api/2/issue/10004/comment',
          maxResults: 3,
          total: 3,
          startAt: 0,
        },
      },
    ];

    expect(filterEpicData(epicData)).toMatchSnapshot();
  });
});
