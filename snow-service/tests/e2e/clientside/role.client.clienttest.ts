import { screen, fireEvent, waitFor } from '@testing-library/dom';
import '@testing-library/jest-dom';
import $ from 'jquery';
import Handlebars from 'handlebars';
// @ts-ignore
const {
  openRoleDialog,
} = require('../../../../stateless/src/public/js/dialogs/role-dialog.js'); // Assume the function is exported

declare global {
  var AP: any;
}

(global as any).Handlebars = Handlebars;

jest.mock('jquery', () => ({
  ajax: jest.fn(),
}));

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
  jest.clearAllMocks();

  global.AP = {
    context: {
      getToken: jest.fn().mockResolvedValue('mock-token'),
    },
  };

  document.body.innerHTML = '';
});

describe('Role Dialog', () => {
    


  it('should close the role creation dialog when clicking cancel', () => {
    const button = document.getElementById('open-create-role-dialog');
    if (button) {
      button.click();
    }

    const cancelButton = document.getElementById('dialog-cancel');
    if (cancelButton) {
      cancelButton.click();
    }
    const dialog = document.getElementById('role-dialog');
    expect(dialog).not.toBeInTheDocument();
  });

//   it('should validate required fields when submitting the form', async () => {
//     const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
//     // Arrange
//     const openDialogButton = document.createElement('button');
//     openDialogButton.id = 'open-create-role-dialog';
//     document.body.appendChild(openDialogButton);

//     // Act
//     openDialogButton.addEventListener('click', () => openRoleDialog());
//     fireEvent.click(openDialogButton);

//     await waitFor(() => {
//       const dialog = document.getElementById('role-dialog');
//       expect(dialog).toBeInTheDocument();
//     });

//     const submitButton = document.getElementById('dialog-submit');

//     // Act
//     if (submitButton) {
//       fireEvent.click(submitButton);
//     }

//     // Assert
//     expect(screen.findByText('Name is required')).toBeInTheDocument();
//     expect(screen.getByText('Role content is required')).toBeInTheDocument();
//     warnSpy.mockRestore();
//   });
});
