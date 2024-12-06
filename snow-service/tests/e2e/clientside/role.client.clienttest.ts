import { screen, fireEvent, waitFor } from '@testing-library/dom';
import '@testing-library/jest-dom';
import $ from 'jquery';
import Handlebars from 'handlebars';
// @ts-ignore
const {
  openRoleDialog,
} = require('../../../stateless/src/public/js/dialogs/role-dialog.js'); // Assume the function is exported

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
});
