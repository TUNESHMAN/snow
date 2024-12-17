import { fireEvent, screen, waitFor } from '@testing-library/dom';
import '@testing-library/jest-dom';
import Handlebars from 'handlebars';
import { openDeleteRoleDialog, openRoleDialog } from '../../stateless/src/public/js/dialogs/role-dialog.js';

if (typeof global !== 'undefined') {
  global.AP = global.AP || {};
}

global.Handlebars = Handlebars;

global.$ = jest.fn(() => ({
  click: jest.fn(),
}));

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

      trigger: jest.fn(function (event) {
        return this;
      }),
    };
    return mockElement;
  }),
  flag: jest.fn(),
};

describe('Role Dialog', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();

    global.AP = {
      context: {
        getToken: jest.fn(),
      },
    };

    document.body.innerHTML = '';
  });

  test('should open the role creation dialog', async () => {
    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');
    openRoleDialog();
    await waitFor(() => expect(dialogSpy).toHaveBeenCalled());
    const button = document.getElementById('dialog-submit');
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Create Role');
    expect(dialogSpy).toHaveBeenCalledWith(
      expect.stringContaining('#role-dialog'),
    );
  });

  test('should close the role creation dialog when clicking cancel', async () => {
    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');

    openRoleDialog();

    await waitFor(() => expect(dialogSpy).toHaveBeenCalled());

    const cancelButton = document.getElementById('dialog-cancel');
    fireEvent.click(cancelButton);

    global.AJS.dialog2('#role-dialog').hide();

    const roleDialog = document.getElementById('role-dialog');
    expect(roleDialog).toBeNull();
  });

  test('should validate required fields when submitting the form', async () => {
    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');
    openRoleDialog();
    await waitFor(() => expect(dialogSpy).toHaveBeenCalled());

    const submitButton = document.getElementById('dialog-submit');

    if (submitButton) {
      fireEvent.click(submitButton);
    }

    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Role content is required')).toBeInTheDocument();
  });

  test('should populate the form with role data', () => {
    const roleData = {
      name: 'Test Role',
      content: ['status', 'milestones'],
    };

    openRoleDialog(roleData);
    expect(document.getElementById('name').value).toBe('Test Role');
    global.AJS.$('#roleContent').val(roleData.content).trigger('change');
  });

  test('should open role delete dialog', async () => {
    const roleData = {
      roleId: '1',
      deleteLabel: 'Delete Role',
    };

    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');

    openDeleteRoleDialog(roleData);

    await waitFor(() => expect(dialogSpy).toHaveBeenCalled());
    const button = document.getElementById('delete-dialog-submit');
    expect(button).toBeInTheDocument();

    expect(screen.getByText(roleData.deleteLabel)).toBeInTheDocument();

    expect(dialogSpy).toHaveBeenCalledWith(
      expect.stringContaining('#delete-role-dialog'),
    );
  });

  test('should close role delete dialog', async () => {
    const roleData = {
      roleId: '1',
      deleteLabel: 'Delete Role',
    };
    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');

    openDeleteRoleDialog(roleData);

    await waitFor(() => expect(dialogSpy).toHaveBeenCalled());

    const cancelButton = document.getElementById('delete-dialog-cancel');
    fireEvent.click(cancelButton);

    global.AJS.dialog2('#delete-role-dialog').hide();

    const deleteRoleDialog = document.getElementById('delete-role-dialog');
    expect(deleteRoleDialog).toBeNull();
  });

  test('should close both role dialog and delete dialog', async () => {
    const roleData = {
      roleId: '1',
      deleteLabel: 'Delete Role',
    };
    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');

    openRoleDialog();
    await waitFor(() => expect(dialogSpy).toHaveBeenCalled());

    openDeleteRoleDialog(roleData);

    await waitFor(() => expect(dialogSpy).toHaveBeenCalled());

    const deleteRoleForm = document.getElementById('delete-role-form');
    fireEvent.submit(deleteRoleForm);

    global.AJS.dialog2('#delete-role-dialog').hide();

    const deleteRoleDialog = document.getElementById('delete-role-dialog');
    expect(deleteRoleDialog).toBeNull();

    AJS.dialog2('#role-dialog').hide();

    const roleDialog = document.getElementById('role-dialog');
    expect(roleDialog).toBeNull();
  });
});
