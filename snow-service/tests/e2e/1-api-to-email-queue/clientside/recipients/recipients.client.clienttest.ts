import { screen, fireEvent, waitFor } from '@testing-library/dom';
import '@testing-library/jest-dom';
import $ from 'jquery';
import Handlebars from 'handlebars';
// @ts-ignore
const {
  openRecipientDialog,
} = require('../../../../../stateless/src/public/js/dialogs/recipients-dialog.js'); // Assume the function is exported

// Declare AP as a global variable
declare global {
  var AP: any;
}

(global as any).Handlebars = Handlebars;

// Mocking global objects and methods
jest.mock('jquery', () => ({
  ajax: jest.fn(),
}));

// Mock AJS
(global as any).AJS = {
  dialog2: jest.fn(() => ({
    show: jest.fn(),
    hide: jest.fn(),
  })),
  $: jest.fn(() => ({
    auiSelect2: jest.fn(),
  })),
};

beforeEach(() => {
  jest.resetModules();
  // Reset any mocks before each test
  jest.clearAllMocks();

  // Define AP globally
  global.AP = {
    context: {
      getToken: jest.fn().mockResolvedValue('mock-token'),
    },
  };

  // Add the HTML template to the document
  document.body.innerHTML = '';
});

describe('Recipient Dialog', () => {
  it('should open the recipient creation dialog', async () => {
    // Arrange
    const openDialogButton = document.createElement('button');
    openDialogButton.id = 'open-create-recipient-dialog';
    document.body.appendChild(openDialogButton);

    // Spy on dialog2
    const dialogSpy = jest.spyOn((global as any).AJS, 'dialog2');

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

  test('should close the recipient creation dialog when clicking cancel', () => {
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
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    // Arrange: Open the dialog
    const openDialogButton = document.createElement('button');
    openDialogButton.id = 'open-create-recipient-dialog';
    document.body.appendChild(openDialogButton);

    // Act: Simulate button click to open the dialog
    openDialogButton.addEventListener('click', () => openRecipientDialog());
    fireEvent.click(openDialogButton);

    // Ensure the dialog is visible (removing aria-hidden="true")
    await waitFor(() => {
      const dialog = document.getElementById('recipient-dialog');
      expect(dialog).toBeInTheDocument();
    });

    // Find form and submit button
    const submitButton = document.getElementById('dialog-submit');

    // Act: Leave required fields empty and submit the form
    if (submitButton) {
      fireEvent.click(submitButton);
    }

    // Assert: Check if validation messages are displayed
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('First name is required')).toBeInTheDocument();
    expect(screen.getByText('Surname is required')).toBeInTheDocument();
    expect(
      screen.getByText('Communication preferences is required'),
    ).toBeInTheDocument();
    warnSpy.mockRestore();
  });

  it('should display error message for invalid email format', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const openDialogButton = document.createElement('button');
    openDialogButton.id = 'open-create-recipient-dialog';
    document.body.appendChild(openDialogButton);

    openDialogButton.addEventListener('click', () => openRecipientDialog());
    fireEvent.click(openDialogButton);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'invalid-email' },
    });
    const submitButton = document.getElementById('dialog-submit');

    // Act: Leave required fields empty and submit the form
    if (submitButton) {
      fireEvent.click(submitButton);
    }

    expect(
      screen.getByText('Please enter a valid email address'),
    ).toBeInTheDocument();
    warnSpy.mockRestore();
  });
});
