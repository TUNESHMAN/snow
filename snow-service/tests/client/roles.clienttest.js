import { fireEvent, screen } from '@testing-library/dom';
import '@testing-library/jest-dom';
import Handlebars from 'handlebars';
import * as roleDialog from '../../stateless/src/public/js/dialogs/role-dialog.js';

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

const roles = [
  {
    "id": "1",
    "clientId": "d1",
    "content": ["status", "budget", "sentiment"],
    "name": "CEO"
  },
  {
    "id": "2",
    "clientId": "d2",
    "content": ["sentiment", "milestones", "budget", "sprintStatus", "sprintGoal"],
    "name": "Test2"
  }
];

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

describe('Role Dialog', () => {
  beforeEach(() => {

    global.$.ajax = jest.fn(() => {
      // Create a mock promise that we can chain `.done()` on
      return {
        done: jest.fn((callback) => {
          // Simulate a successful response by immediately calling the callback
          callback(roles);
          return { done: jest.fn() }; // Allow further chaining if needed
        }),
      };
    });

    global.AP = {
      context: {
        getToken: jest.fn(),
      },
    };

    jest.spyOn(console, 'warn').mockImplementation(() => { });

    document.body.innerHTML = '';
  });

  afterEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  test('should open the role creation dialog', async () => {
    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');
    roleDialog.openRoleDialog();
    const button = document.getElementById('dialog-submit');
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Create Role');
    expect(dialogSpy).toHaveBeenCalledWith(
      expect.stringContaining('#role-dialog'),
    );
  });

  test('should close the role creation dialog when clicking cancel', async () => {
    roleDialog.openRoleDialog();

    const cancelButton = document.getElementById('dialog-cancel');
    fireEvent.click(cancelButton);

    const dialog = document.getElementById('role-dialog');
    expect(dialog).toBeNull();
  });

  test('should validate required fields when submitting the form', async () => {
    roleDialog.openRoleDialog();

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

    roleDialog.openRoleDialog(roleData);
    expect(document.getElementById('name').value).toBe('Test Role');
    global.AJS.$('#roleContent').val(roleData.content).trigger('change');
  });

  test('should open role delete dialog', async () => {
    const roleData = {
      roleId: '1',
    };

    const dialogSpy = jest.spyOn(global.AJS, 'dialog2');

    roleDialog.openDeleteRoleDialog(roleData);

    const button = document.getElementById('delete-dialog-submit');
    expect(button).toBeInTheDocument();

    expect(screen.getByText('Delete Role')).toBeInTheDocument();

    expect(dialogSpy).toHaveBeenCalledWith(
      expect.stringContaining('#delete-role-dialog'),
    );
  });

  test('should close role delete dialog', async () => {
    const roleData = {
      roleId: '1',
    };

    roleDialog.openDeleteRoleDialog(roleData);

    const cancelButton = document.getElementById('delete-dialog-cancel');
    fireEvent.click(cancelButton);

    const deleteRoleDialog = document.getElementById('delete-role-dialog');
    expect(deleteRoleDialog).toBeNull();
  });

  test('should close both role dialog and delete dialog', async () => {
    const roleData = {
      roleId: '1',
    };

    roleDialog.openRoleDialog();

    roleDialog.openDeleteRoleDialog(roleData);

    const deleteRoleForm = document.getElementById('delete-role-form');
    fireEvent.submit(deleteRoleForm);

    const deleteRoleDialog = document.getElementById('delete-role-dialog');
    expect(deleteRoleDialog).toBeNull();

    const dialog = document.getElementById('role-dialog');
    expect(dialog).toBeNull();
  });

  test('should trigger fetch roles', async () => {
    const mockToken = `${btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))}.${btoa(JSON.stringify({ iss: "mock-client-id" }))}.signature`;

    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };

    AP.context.getToken.mockResolvedValue(mockToken);

    const jwtDecodeSpy = jest.spyOn(roleDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    roleDialog.jwtDecode(mockToken);

    const getRolesSpy = jest.spyOn(roleDialog, 'getRoles');
    
    await roleDialog.getRoles();

    expect(getRolesSpy).toHaveBeenCalled();
    expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
    expect(AP.context.getToken).toHaveBeenCalled();
    expect(global.$.ajax).toHaveBeenCalled(); 
    expect(global.$.ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: '/v1/clients/mock-client-id/roles',
      contentType: 'application/json; charset=utf-8',
      type: 'GET',
      beforeSend: expect.any(Function),
      dataType: 'json'
    }));

  });

  test('should trigger delete role', async () => {
    const mockToken = `${btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))}.${btoa(JSON.stringify({ iss: "mock-client-id" }))}.signature`;
    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };
    const mockRoleId = '1';
    
    // Mocking the necessary functions
    AP.context.getToken.mockResolvedValue(mockToken);
    const jwtDecodeSpy = jest.spyOn(roleDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    roleDialog.jwtDecode(mockToken);
   
    await roleDialog.deleteRole(mockRoleId);
    
    // Asserting that the necessary functions are called
    expect(AP.context.getToken).toHaveBeenCalled();
    expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
    expect(global.$.ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: `/v1/clients/mock-client-id/roles/${mockRoleId}`,
      contentType: 'application/json; charset=utf-8',
      type: 'DELETE',
      beforeSend: expect.any(Function),
      dataType: 'json',
    }));
    expect(global.AJS.flag).toHaveBeenCalledWith({
      type: "success",
      body: "Role deleted successfully",
      close: "auto",
      duration: 5000,
    });

  });
  
  test('should trigger submit new role (POST)', async () => {
    const mockToken = `${btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))}.${btoa(JSON.stringify({ iss: "mock-client-id" }))}.signature`;
    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };
    const mockData = {
      "name": "test",
      "roleContent": "Milestones"
    };
  
    // Mocking the necessary functions
    AP.context.getToken.mockResolvedValue(mockToken);
    const jwtDecodeSpy = jest.spyOn(roleDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    roleDialog.jwtDecode(mockToken);
  
    // Calling submitForm for a new role (POST)
    await roleDialog.submitForm(mockData);
  
    // Asserting that the necessary functions are called
    expect(AP.context.getToken).toHaveBeenCalled();
    expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
    expect(global.$.ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: '/v1/clients/mock-client-id/roles',
      contentType: 'application/json; charset=utf-8',
      type: 'POST',
      beforeSend: expect.any(Function),
      data: JSON.stringify({
        name: mockData.name,
        content: mockData.roleContent.split(','),
      }),
      dataType: 'json',
    }));
    expect(global.AJS.flag).toHaveBeenCalledWith({
      type: 'success',
      body: 'Role submitted successfully',
      close: 'auto',
      duration: 5000,
    });

  });
  
  test('should trigger update existing role (PATCH)', async () => {
    const mockToken = `${btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))}.${btoa(JSON.stringify({ iss: "mock-client-id" }))}.signature`;
    const mockDecodedToken = { payload: { iss: 'mock-client-id' } };
    const mockData = {
      "name": "test",
      "roleContent": "Milestones,Budget"
    };
    const mockRoleId = '1';
  
    // Mocking the necessary functions
    AP.context.getToken.mockResolvedValue(mockToken);
    const jwtDecodeSpy = jest.spyOn(roleDialog, 'jwtDecode');
    jwtDecodeSpy.mockReturnValue(mockDecodedToken);
    roleDialog.jwtDecode(mockToken);
  
    // Calling submitForm for an existing role (PATCH)
    await roleDialog.submitForm(mockData, mockRoleId);
  
    // Asserting that the necessary functions are called
    expect(AP.context.getToken).toHaveBeenCalled();
    expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
    expect(global.$.ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: `/v1/clients/mock-client-id/roles/${mockRoleId}`,
      contentType: 'application/json; charset=utf-8',
      type: 'PATCH',
      beforeSend: expect.any(Function),
      data: JSON.stringify({
        name: mockData.name,
        content: mockData.roleContent.split(','),
      }),
      dataType: 'json',
    }));
    expect(global.AJS.flag).toHaveBeenCalledWith({
      type: 'success',
      body: 'Role updated successfully',
      close: 'auto',
      duration: 5000,
    });
  });
});
