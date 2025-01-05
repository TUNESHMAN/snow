import { fireEvent, screen, waitFor } from '@testing-library/dom';
import '@testing-library/jest-dom';
import Handlebars from 'handlebars';
import { openRecipientDialog } from '../../stateless/src/public/js/dialogs/recipients-dialog.js';

if (typeof global !== 'undefined') {
  global.AP = global.AP || {};
}

global.Handlebars = Handlebars;

jest.mock('jquery', () => ({
  ajax: jest.fn(),
}));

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
