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
});
