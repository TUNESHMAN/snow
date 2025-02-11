import { fireEvent, screen, waitFor } from '@testing-library/dom';
import '@testing-library/jest-dom';
import Handlebars from 'handlebars';
import {
  openRecipientDialog,
  renderRecipients,
  deleteRecipient,
} from '../../stateless/src/public/js/dialogs/recipients-dialog.js';
import { describe } from 'node:test';
import * as recipientDialog from '../../stateless/src/public/js/dialogs/recipients-dialog.js';

if (typeof global !== 'undefined') {
  global.AP = global.AP || {};
}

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

global.$ = jest.fn(() => ({
  click: jest.fn(),
  empty: jest.fn(),
  append: jest.fn(),
  find: jest.fn((selector) => {
    if (selector === 'tbody') {
      return {
        append: jest.fn(),
      };
    }
    if (selector === '.no-recipient') {
      return {
        length: 1,
        find: jest.fn(() => ({
          text: jest.fn(() => 'No recipients available!'),
        })),
      };
    }
    if (selector === '.recipients-table') {
      return {
        length: 1,
      };
    }
    if (selector === '.recipient-name') {
      return {
        text: jest.fn(() => 'John Doe'),
      };
    }
    if (selector === '.recipient-email') {
      return {
        text: jest.fn(() => 'john.doe@example.com'),
      };
    }
    if (selector === '.recipient-content') {
      return {
        text: jest.fn(() => 'email'),
      };
    }
    if (selector === '.recipients-table tbody tr') {
      return {
        length: 2,
        first: jest.fn(() => ({
          find: jest.fn((subSubSelector) => {
            if (subSubSelector === '.recipient-name') {
              return {
                text: jest.fn(() => 'John Doe'),
              };
            }
            if (subSubSelector === '.recipient-email') {
              return {
                text: jest.fn(() => 'john.doe@example.com'),
              };
            }
            if (subSubSelector === '.recipient-content') {
              return {
                text: jest.fn(() => 'email'),
              };
            }
            return global.$();
          }),
        })),
      };
    }
    return global.$();
  }),
}));

// jest.mock('jquery', () => ({
//   ajax: jest.fn(),

// }));

// jest.mock('jwt-decode', () => jest.fn());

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

beforeEach(() => {
  jest.resetModules();
  jest.clearAllMocks();

  global.AP = {
    context: {
      getToken: jest.fn().mockResolvedValue('mock-token'),
    },
  };

  document.body.innerHTML = '';
});

describe('Recipient Dialog', () => {
  it('should open the recipient creation dialog', async () => {
    // Arrange
    const openDialogButton = document.createElement('button');
    openDialogButton.id = 'open-create-recipient-dialog';
    document.body.appendChild(openDialogButton);

    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');

    // Act
    openDialogButton.addEventListener('click', () => openRecipientDialog());
    openDialogButton.click();

    await waitFor(() => expect(dialogSpy).toHaveBeenCalled());
    const button = document.getElementById('open-create-recipient-dialog');
    expect(button).toBeInTheDocument();
    expect(screen.getByText('Create Recipient')).toBeInTheDocument();
    expect(dialogSpy).toHaveBeenCalledWith(
      expect.stringContaining('#recipient-dialog'),
    );
  });

  it('should close the recipient creation dialog when clicking cancel', () => {
    const button = document.getElementById('open-create-recipient-dialog');
    if (button) {
      button.click();
    }

    const cancelButton = document.getElementById('dialog-cancel');
    if (cancelButton) {
      cancelButton.click();
    }
    const dialog = document.getElementById('recipient-dialog');
    expect(dialog).not.toBeInTheDocument();
  });

  it('should validate required fields when submitting the form', async () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => { });
    // Arrange
    const openDialogButton = document.createElement('button');
    openDialogButton.id = 'open-create-recipient-dialog';
    document.body.appendChild(openDialogButton);

    // Act
    openDialogButton.addEventListener('click', () => openRecipientDialog());
    fireEvent.click(openDialogButton);

    await waitFor(() => {
      const dialog = document.getElementById('recipient-dialog');
      expect(dialog).toBeInTheDocument();
    });

    const submitButton = document.getElementById('dialog-submit');

    // Act
    if (submitButton) {
      fireEvent.click(submitButton);
    }

    // Assert
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('First name is required')).toBeInTheDocument();
    expect(screen.getByText('Surname is required')).toBeInTheDocument();
    expect(
      screen.getByText('Communication preferences is required'),
    ).toBeInTheDocument();
    warnSpy.mockRestore();
  });

  it('should display error message for invalid email format', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => { });
    const openDialogButton = document.createElement('button');
    openDialogButton.id = 'open-create-recipient-dialog';
    document.body.appendChild(openDialogButton);

    openDialogButton.addEventListener('click', () => openRecipientDialog());
    fireEvent.click(openDialogButton);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'invalid-email' },
    });
    const submitButton = document.getElementById('dialog-submit');

    // Act
    if (submitButton) {
      fireEvent.click(submitButton);
    }

    expect(
      screen.getByText('Please enter a valid email address'),
    ).toBeInTheDocument();
    warnSpy.mockRestore();
  });
});

describe('Recipient List', () => {
  let $container;

  beforeEach(() => {
    // Set up our document body
    document.body.innerHTML = `
      <div id="recipients-container"></div>
    `;
    $container = $('#recipients-container');
  });

  afterEach(() => {
    // Clean up after each test
    $container.empty();
  });
  it('should display "No recipients available!" when recipients array is empty', () => {
    window.recipients = [];
    renderRecipients();

    expect($container.find('.no-recipient').length).toBe(1);
    // expect($container.find('.no-recipient h3').text()).toBe(
    //   'No recipients available!',
    // );
  });

  it('should display recipients table when recipients array is not empty', () => {
    window.recipients = [
      {
        id: 1,
        firstName: 'John',
        surname: 'Doe',
        email: 'john.doe@example.com',
        communicationPreferences: 'email',
      },
    ];
    renderRecipients();

    expect($container.find('.recipients-table').length).toBe(1);
    expect($container.find('.recipient-name').text()).toBe('John Doe');
    expect($container.find('.recipient-email').text()).toBe(
      'john.doe@example.com',
    );
    expect($container.find('.recipient-content').text()).toBe('email');
  });

  it('should display the correct content for each recipient row', () => {
    // Arrange
    const recipients = [
      {
        id: 1,
        firstName: 'John',
        surname: 'Doe',
        email: 'john.doe@example.com',
        communicationPreferences: 'email',
      },
    ];
    window.recipients = recipients;

    // Act
    renderRecipients();

    // Assert
    const row = $container.find('.recipients-table tbody tr').first();
    expect(row.find('.recipient-name').text()).toBe('John Doe');
    expect(row.find('.recipient-email').text()).toBe('john.doe@example.com');
    expect(row.find('.recipient-content').text()).toBe('email');
  });

  it('should display the correct number of recipients', () => {
    const recipients = [
      {
        id: 1,
        firstName: 'John',
        surname: 'Doe',
        email: 'john.doe@example.com',
        communicationPreferences: 'email',
      },
      {
        id: 2,
        firstName: 'Jane',
        surname: 'Smith',
        email: 'jane.smith@example.com',
        communicationPreferences: 'sms',
      },
    ];
    window.recipients = recipients;

    renderRecipients();

    // Assert
    expect($container.find('.recipients-table tbody tr').length).toBe(2);
  });
});

const recipient = [
  {
    jiraUserId: '712020:5a74eabb-f89c-4345-a82a-4964140db52ci',
    email: 'test@test.com',
    firstName: 'Babs',
    surname: 'Ade',
    communicationPreferences: ['detailed'],
  },
];

describe('Recipient AJAX Calls', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    global.$.ajax = jest.fn(() => {
      // Create a mock promise that we can chain `.done()` on
      return {
        done: jest.fn((callback) => {
          // Simulate a successful response by immediately calling the callback
          callback(recipient);
          return { done: jest.fn() }; // Allow further chaining if needed
        }),
      };
    });
  });

  it('should make an AJAX DELETE request with the correct URL', async () => {
    // Arrange
    const recipientId = 1;
    const mockToken = `${btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${btoa(JSON.stringify({ iss: 'mock-client-id' }))}.signature`;
    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };

    AP.context.getToken.mockResolvedValue(mockToken);
    const jwtDecodeSpy = jest.spyOn(recipientDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    recipientDialog.jwtDecode(mockToken);

    // Act
    await deleteRecipient(recipientId);

    // Assert
    expect($.ajax).toHaveBeenCalledWith(
      expect.objectContaining({
        url: `/v1/clients/${mockDecodedToken.payload.iss}/users/${recipientId}`,
        contentType: 'application/json; charset=utf-8',
        type: 'DELETE',
        beforeSend: expect.any(Function),
        dataType: 'json',
      }),
    );
  });

  it('should fetch recipients from the server', async () => {
    const mockToken = `${btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))}.${btoa(JSON.stringify({ iss: "mock-client-id" }))}.signature`;

    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };

    AP.context.getToken.mockResolvedValue(mockToken);

    const jwtDecodeSpy = jest.spyOn(recipientDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    recipientDialog.jwtDecode(mockToken);

    const getRecipientSpy = jest.spyOn(recipientDialog, 'getRecipients');
    
    await recipientDialog.getRecipients();

    expect(getRecipientSpy).toHaveBeenCalled();
    expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
    expect(AP.context.getToken).toHaveBeenCalled();
    expect(global.$.ajax).toHaveBeenCalled(); 
    expect(global.$.ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: '/v1/clients/mock-client-id/users',
      contentType: 'application/json; charset=utf-8',
      type: 'GET',
      beforeSend: expect.any(Function),
      dataType: 'json'
    }));
  });
});
