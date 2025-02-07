import { fireEvent, screen } from '@testing-library/dom';
import '@testing-library/jest-dom';
import Handlebars from 'handlebars';
import * as reportDialog from '../../stateless/src/public/js/dialogs/report-dialog.js';

// if (typeof global !== 'undefined') {
//   global.$ = jest.fn((selector) => {
//     const mockElement = {
//       auiSelect2: jest.fn(),
//       data: jest.fn(() => ({
//         container: { attr: jest.fn() },
//         dropdown: {
//           find: jest.fn((subSelector) => {
//             if (subSelector === '.select2-results') {
//               return {
//                 attr: jest.fn(),
//                 length: 1,
//                 find: jest.fn(() => [
//                   {
//                     parent: jest.fn(() => ({ attr: jest.fn() })),
//                   },
//                 ]),
//               };
//             }
//             if (subSelector === '.select2-input') {
//               return {
//                 attr: jest.fn(),
//                 length: 1,
//               };
//             }
//             return {};
//           }),
//         },
//       })),
//       on: jest.fn(),
//       trigger: jest.fn(),
//     };
//     return mockElement;
//   });
// }
// global.Handlebars = Handlebars;

// jest.mock('jquery', () => ({
//   ajax: jest.fn(),
// }));

// global.AJS = {
//   dialog2: jest.fn(() => ({
//     show: jest.fn(),
//     hide: jest.fn(),
//   })),
//   $: jest.fn((selector) => {
//     const mockElement = {
//       auiSelect2: jest.fn(),
//       on: jest.fn(),
//       val: jest.fn(function (value) {
//         if (value !== undefined) {
//           this.value = value;
//         } else {
//           return this.value;
//         }
//         return this;
//       }),
//       tooltip: jest.fn(),
//       trigger: jest.fn(function () {
//         return this;
//       }),
//       attr: jest.fn(function (attrName, value) {
//         if (value !== undefined) {
//           this[attrName] = value;
//           return this;
//         }
//         return this[attrName];
//       }),
//       parent: jest.fn(function () {
//         return {
//           attr: jest.fn(function (attrName, value) {
//             if (value !== undefined) {
//               this[attrName] = value;
//               return this;
//             }
//             return this[attrName];
//           }),
//         };
//       }),
//       find: jest.fn((subSelector) => {
//         if (subSelector === '.select2-result-label') {
//           return {
//             each: jest.fn((callback) => {
//               // Simulate multiple elements being iterated over
//               const mockElements = [
//                 {
//                   parent: jest.fn(() => ({
//                     attr: jest.fn(),
//                   })),
//                 },
//                 {
//                   parent: jest.fn(() => ({
//                     attr: jest.fn(),
//                   })),
//                 },
//               ];
//               mockElements.forEach((el, index) => callback.call(el, index, el));
//             }),
//           };
//         }
//         return {};
//       }),
//       data: jest.fn(() => ({
//         container: {
//           attr: jest.fn(),
//         },
//         dropdown: {
//           find: jest.fn((subSelector) => {
//             if (subSelector === '.select2-results') {
//               return {
//                 attr: jest.fn(function (attrName, value) {
//                   if (value !== undefined) {
//                     this[attrName] = value;
//                     return this;
//                   }
//                   return this[attrName];
//                 }),
//                 find: jest.fn(() => ({
//                   each: jest.fn((callback) => {
//                     const mockElements = [
//                       {
//                         parent: jest.fn(() => ({
//                           attr: jest.fn(),
//                         })),
//                       },
//                       {
//                         parent: jest.fn(() => ({
//                           attr: jest.fn(),
//                         })),
//                       },
//                     ];
//                     mockElements.forEach((el, index) =>
//                       callback.call(el, index, el),
//                     );
//                   }),
//                 })),
//                 length: 1,
//               };
//             }
//             if (subSelector === '.select2-input') {
//               return {
//                 attr: jest.fn(),
//                 length: 1,
//               };
//             }
//             return {};
//           }),
//         },
//       })),
//     };
//     return mockElement;
//   }),
//   flag: jest.fn(),
// };

if (typeof global !== 'undefined') {
  global.AP = global.AP || {};

  global.Handlebars = Handlebars;

  global.$ = global.jQuery = jest.fn(() => ({
    empty: jest.fn(),
    append: jest.fn(),
    find: jest.fn((selector) => {
      if (selector === 'tbody') {
        return {
          append: jest.fn(),
        };
      }
      return global.$();
    }),
  }));

  global.$.ajax = jest.fn();
  global.$.click = jest.fn();
}

global.AJS = {
  dialog2: jest.fn(() => ({
    show: jest.fn(),
    hide: jest.fn(),
  })),
  $: jest.fn((selector) => {
    const mockElement = {
      auiSelect2: jest.fn(),
      on: jest.fn(),
      val: jest.fn(function (value) {
        if (value !== undefined) {
          this.value = value;
        } else {
          return this.value;
        }
        return this;
      }),
      tooltip: jest.fn(),
      trigger: jest.fn(function () {
        return this;
      }),
      attr: jest.fn(function (attrName, value) {
        if (value !== undefined) {
          this[attrName] = value;
          return this;
        }
        return this[attrName];
      }),
      parent: jest.fn(function () {
        return {
          attr: jest.fn(function (attrName, value) {
            if (value !== undefined) {
              this[attrName] = value;
              return this;
            }
            return this[attrName];
          }),
        };
      }),
      find: jest.fn((subSelector) => {
        if (subSelector === '.select2-result-label') {
          return {
            each: jest.fn((callback) => {
              // Simulate multiple elements being iterated over
              const mockElements = [
                {
                  parent: jest.fn(() => ({
                    attr: jest.fn(),
                  })),
                },
                {
                  parent: jest.fn(() => ({
                    attr: jest.fn(),
                  })),
                },
              ];
              mockElements.forEach((el, index) => callback.call(el, index, el));
            }),
          };
        }
        return {};
      }),
      data: jest.fn(() => ({
        container: {
          attr: jest.fn(),
        },
        dropdown: {
          find: jest.fn((subSelector) => {
            if (subSelector === '.select2-results') {
              return {
                attr: jest.fn(function (attrName, value) {
                  if (value !== undefined) {
                    this[attrName] = value;
                    return this;
                  }
                  return this[attrName];
                }),
                find: jest.fn(() => ({
                  each: jest.fn((callback) => {
                    const mockElements = [
                      {
                        parent: jest.fn(() => ({
                          attr: jest.fn(),
                        })),
                      },
                      {
                        parent: jest.fn(() => ({
                          attr: jest.fn(),
                        })),
                      },
                    ];
                    mockElements.forEach((el, index) =>
                      callback.call(el, index, el),
                    );
                  }),
                })),
                length: 1,
              };
            }
            if (subSelector === '.select2-input') {
              return {
                attr: jest.fn(),
                length: 1,
              };
            }
            return {};
          }),
        },
      })),
    };
    return mockElement;
  }),
  flag: jest.fn(),
};

const reports = [
  {
    id: '1',
    emailSubject: 'test',
    reminderDate: '2021-08-01T00:00:00.000Z',
    userId: 'test',
    created: '2021-08-01T00:00:00.000Z',
    updated: '2021-08-01T00:00:00.000Z',
    roleTypeId: 'test',
    projects: ['test'],
    reminderDateCron: '0 0 0 1 1/1 ? *',
  },
  {
    id: '2',
    emailSubject: 'test',
    reminderDate: '2021-08-01T00:00:00.000Z',
    userId: 'test',
    created: '2021-08-01T00:00:00.000Z',
    updated: '2021-08-01T00:00:00.000Z',
    roleTypeId: 'test',
    projects: ['test'],
    reminderDateCron: '0 0 0 1 1/1 ? *',
  },
];

describe('Report Dialog', () => {
  beforeEach(() => {
    global.$.ajax = jest.fn(() => {
      return {
        done: jest.fn((callback) => {
          callback(reports);
          return { done: jest.fn() };
        }),
      };
    });

    global.AP = {
      context: {
        getToken: jest.fn(),
      },
    };
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    document.body.innerHTML = '';
  });

  afterEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  test('should open the report creation dialog', async () => {
    reportDialog.openReportDialog();
    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');
    const button = document.getElementById('dialog-submit');
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Submit Report');
    expect(dialogSpy).toHaveBeenCalledWith(
      expect.stringContaining('#report-dialog'),
    );
  });

  test('should validate required fields when submitting the form', async () => {
    reportDialog.openReportDialog();
    const submitButton = document.getElementById('dialog-submit');

    if (submitButton) {
      fireEvent.click(submitButton);
    }

    expect(screen.getByText('User id is required')).toBeInTheDocument();
    expect(screen.getByText('Email subject is required')).toBeInTheDocument();
    expect(
      screen.getByText('Report Frequency is required'),
    ).toBeInTheDocument();
    expect(screen.getByText('Role type id is required')).toBeInTheDocument();
    expect(screen.getByText('Project ids is required')).toBeInTheDocument();
  });

  test('should populate the form with report data', () => {
    const reportData = {
      emailSubject: 'test',
      projectIds: ['test'],
      userId: 'test',
    };
    reportDialog.openReportDialog(reportData);
    expect(document.getElementById('emailSubject').value).toBe('test');
  });

  test('should open report delete dialog', async () => {
    const reportData = {
      emailSubject: 'test',
      projectIds: ['test'],
      userId: 'test',
    };

    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');

    reportDialog.openDeleteReportDialog(reportData);

    const button = document.getElementById('delete-dialog-submit');
    expect(button).toBeInTheDocument();

    expect(screen.getByText('Delete Report')).toBeInTheDocument();

    expect(dialogSpy).toHaveBeenCalledWith(
      expect.stringContaining('#delete-report-dialog'),
    );
  });

  test('should close the report dialog', async () => {
    reportDialog.openReportDialog();

    const cancelButton = document.getElementById('dialog-cancel');
    if (cancelButton) {
      fireEvent.click(cancelButton);
      const dialog = document.getElementById('#report-dialog');
      expect(dialog).not.toBeInTheDocument();
    }
  });
});

// describe('fetchData function', () => {
//   const apiUrl = 'https://api.example.com/data';
//   const token = 'test-token';

//   beforeEach(() => {
//     global.$.ajax = jest.fn((options) => {
//       return {
//         done: (callback) => {
//           callback({ key: 'value' });
//           return { fail: jest.fn() };
//         },
//         fail: (callback) => {
//           return { done: jest.fn() };
//         },
//       };
//     });
//     jest.clearAllMocks();
//   });

//   test('fetches data successfully', async () => {
//     const mockData = { key: 'value' };
//     global.$.ajax.mockImplementation(() => ({
//       done: (callback) => {
//         callback(mockData);
//         return { fail: jest.fn() };
//       },
//     }));

//     const data = await fetchData(apiUrl, token);
//     expect(data).toEqual(mockData);
//     expect(global.$.ajax).toHaveBeenCalledTimes(1);
//   });

//   test('handles errors correctly', async () => {
//     global.$.ajax.mockImplementation(() => ({
//       fail: (callback) => {
//         callback('Error fetching');
//         return { done: jest.fn() };
//       },
//     }));

//     await expect(fetchData(apiUrl, token)).rejects.toThrow(
//       'Error fetching data:',
//     );
//     expect(global.$.ajax).toHaveBeenCalledTimes(1);
//   });
// });

// describe('Report Dialog', () => {
//   beforeEach(() => {
//     jest.resetModules();
//     jest.clearAllMocks();

//     global.AP = {
//       context: {
//         getToken: jest.fn(),
//       },
//     };
//     jest.spyOn(console, 'warn').mockImplementation(() => {});
//     document.body.innerHTML = '';
//   });

//   test('should open the report creation dialog', async () => {
//     openReportDialog();
//     const dialogSpy = jest.spyOn(global.AJS, 'dialog2');
//     const button = document.getElementById('dialog-submit');
//     expect(button).toBeInTheDocument();
//     expect(button).toHaveTextContent('Submit Report');
//     expect(dialogSpy).toHaveBeenCalledWith(
//       expect.stringContaining('#report-dialog'),
//     );
//   });

//   test('should validate required fields when submitting the form', async () => {
//     openReportDialog();
//     const submitButton = document.getElementById('dialog-submit');

//     if (submitButton) {
//       fireEvent.click(submitButton);
//     }

//     expect(screen.getByText('User id is required')).toBeInTheDocument();
//     expect(screen.getByText('Email subject is required')).toBeInTheDocument();
//     expect(
//       screen.getByText('Report Frequency is required'),
//     ).toBeInTheDocument();
//     expect(screen.getByText('Role type id is required')).toBeInTheDocument();
//     expect(screen.getByText('Project ids is required')).toBeInTheDocument();
//   });

//   test('should populate the form with report data', () => {
//     const reportData = {
//       emailSubject: 'test',
//       projectIds: ['test'],
//       userId: 'test',
//     };
//     openReportDialog(reportData);
//     expect(document.getElementById('emailSubject').value).toBe('test');
//   });

//   test('should open report delete dialog', async () => {
//     const reportData = {
//       emailSubject: 'test',
//       projectIds: ['test'],
//       userId: 'test',
//     };

//     const dialogSpy = jest.spyOn(global.AJS, 'dialog2');

//     openDeleteReportDialog(reportData);

//     const button = document.getElementById('delete-dialog-submit');
//     expect(button).toBeInTheDocument();

//     expect(screen.getByText('Delete Report')).toBeInTheDocument();

//     expect(dialogSpy).toHaveBeenCalledWith(
//       expect.stringContaining('#delete-report-dialog'),
//     );
//   });
// });
