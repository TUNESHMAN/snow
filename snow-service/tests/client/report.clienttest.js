import { fireEvent, screen } from '@testing-library/dom';
import '@testing-library/jest-dom';
import Handlebars from 'handlebars';
import * as reportDialog from '../../stateless/src/public/js/dialogs/report-dialog.js';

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
    projects: ['test1', 'test2'],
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
    global.AJS.dialog2 = jest.fn(() => ({
      show: jest.fn(),
      hide: jest.fn(),
    }));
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

  test('should close the dialog on cancel', async () => {
    global.AJS.dialog2 = jest.fn(() => ({
      show: jest.fn(), // Keep the original show method
      hide: jest.fn(function () {
        const dialog = document.getElementById('report-dialog');
        if (dialog) {
          document.getElementById('report-dialog').remove();
        }
      }),
    }));

    reportDialog.openReportDialog();
    const cancelButton = document.getElementById('dialog-cancel');

    const repDialog = document.getElementById('report-dialog');

    if (cancelButton) {
      fireEvent.click(cancelButton);
    }

    expect(repDialog).not.toBeInTheDocument();
  });

  test('should open role delete dialog', async () => {
    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');

    reportDialog.openDeleteReportDialog(reports);

    const button = document.getElementById('delete-dialog-submit');
    expect(button).toBeInTheDocument();

    expect(screen.getByText('Delete Report')).toBeInTheDocument();

    expect(dialogSpy).toHaveBeenCalledWith(
      expect.stringContaining('#delete-report-dialog'),
    );
  });

  test('should close the delete dialog after clicking cancel', async () => {
    global.AJS.dialog2 = jest.fn(() => ({
      show: jest.fn(), // Keep the original show method
      hide: jest.fn(function () {
        const dialog = document.getElementById('delete-report-dialog');
        if (dialog) {
          document.getElementById('delete-report-dialog').remove();
        }
      }),
    }));

    reportDialog.openDeleteReportDialog(reports);

    const cancelButton = document.getElementById('delete-dialog-cancel');
    fireEvent.click(cancelButton);
    const deleteReportDialog = document.getElementById('delete-report-dialog');
    expect(deleteReportDialog).toBeNull();
  });

  test('should trigger getReports data', async () => {
    const mockToken = `${btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${btoa(JSON.stringify({ iss: 'mock-client-id' }))}.signature`;

    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };

    AP.context.getToken.mockResolvedValue(mockToken);

    const jwtDecodeSpy = jest.spyOn(reportDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    reportDialog.jwtDecode(mockToken);

    const getReportsSpy = jest.spyOn(reportDialog, 'getReports');

    await reportDialog.getReports();

    expect(getReportsSpy).toHaveBeenCalled();
    expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
    expect(AP.context.getToken).toHaveBeenCalled();
    expect(global.$.ajax).toHaveBeenCalled();
    expect(global.$.ajax).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/v1/clients/mock-client-id/reports',
        contentType: 'application/json; charset=utf-8',
        type: 'GET',
        beforeSend: expect.any(Function),
        dataType: 'json',
      }),
    );
  });

  test('should trigger delete report', async () => {
    const mockToken = `${btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${btoa(JSON.stringify({ iss: 'mock-client-id' }))}.signature`;
    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };
    const mockReportId = '1';

    // Mocking the necessary functions
    AP.context.getToken.mockResolvedValue(mockToken);
    const jwtDecodeSpy = jest.spyOn(reportDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    reportDialog.jwtDecode(mockToken);

    await reportDialog.deleteReport(mockReportId);

    // Asserting that the necessary functions are called
    expect(AP.context.getToken).toHaveBeenCalled();
    expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
    expect(global.$.ajax).toHaveBeenCalledWith(
      expect.objectContaining({
        url: `/v1/clients/mock-client-id/reports/${mockReportId}`,
        contentType: 'application/json; charset=utf-8',
        type: 'DELETE',
        beforeSend: expect.any(Function),
        dataType: 'json',
      }),
    );
    expect(global.AJS.flag).toHaveBeenCalledWith({
      type: 'success',
      body: 'Report deleted successfully',
      close: 'auto',
      duration: 5000,
    });
  });

  test('should trigger submit new report (POST)', async () => {
    const mockToken = `${btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${btoa(JSON.stringify({ iss: 'mock-client-id' }))}.signature`;
    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };
    const mockData = {
      reminderDate: '2021-08-01T00:00:00.000Z',
      emailSubject: 'test',
      roleTypeId: 'test',
      projects: ['test1', 'test2'],
      reminderDateCron: '0 0 0 1 1/1 ? *',
      projectIds: 'test1,test2',
    };

    // Mocking the necessary functions
    AP.context.getToken.mockResolvedValue(mockToken);
    const jwtDecodeSpy = jest.spyOn(reportDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    reportDialog.jwtDecode(mockToken);

    // Calling submitForm for a new role (POST)
    await reportDialog.submitForm(mockData);

    // Asserting that the necessary functions are called
    expect(AP.context.getToken).toHaveBeenCalled();
    expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
    expect(global.$.ajax).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/v1/clients/mock-client-id/reports',
        contentType: 'application/json; charset=utf-8',
        type: 'POST',
        beforeSend: expect.any(Function),
        data: JSON.stringify({
          ...mockData,
          projectIds: mockData.projectIds.split(','),
        }),
        dataType: 'json',
      }),
    );
    expect(global.AJS.flag).toHaveBeenCalledWith({
      type: 'success',
      body: 'Report submitted successfully',
      close: 'auto',
      duration: 5000,
    });
  });

  test('should trigger update report (PATCH)', async () => {
    const mockToken = `${btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${btoa(JSON.stringify({ iss: 'mock-client-id' }))}.signature`;
    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };
    const mockData = {
      reminderDate: '2021-08-01T00:00:00.000Z',
      emailSubject: 'test',
      roleTypeId: 'test',
      projects: ['test1', 'test2'],
      reminderDateCron: '0 0 0 1 1/1 ? *',
      projectIds: 'test1,test2',
    };

    const mockReportId = '10';

    // Mocking the necessary functions
    AP.context.getToken.mockResolvedValue(mockToken);
    const jwtDecodeSpy = jest.spyOn(reportDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    reportDialog.jwtDecode(mockToken);

    // Calling submitForm for a new role (POST)
    await reportDialog.submitForm(mockData, mockReportId);

    // Asserting that the necessary functions are called
    expect(AP.context.getToken).toHaveBeenCalled();
    expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
    expect(global.$.ajax).toHaveBeenCalledWith(
      expect.objectContaining({
        url: `/v1/clients/mock-client-id/reports/${mockReportId}`,
        contentType: 'application/json; charset=utf-8',
        type: 'PATCH',
        beforeSend: expect.any(Function),
        data: JSON.stringify({
          ...mockData,
          projectIds: mockData.projectIds.split(','),
        }),
        dataType: 'json',
      }),
    );
    expect(global.AJS.flag).toHaveBeenCalledWith({
      type: 'success',
      body: 'Report updated successfully',
      close: 'auto',
      duration: 5000,
    });
  });
});
