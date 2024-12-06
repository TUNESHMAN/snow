let roles = [];

const roleFormHtml = `
<section id="role-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
   <header class="aui-dialog2-header">
      <h2 class="aui-dialog2-header-main">{{title}}</h2>
   </header>
   <div class="aui-dialog2-content">
      <form id='roleform' class='aui top-label' novalidate>
         <fieldset>
            <div class='aui-item'>
               <div class='field-group'>
                  <label for='name'>
                  Role name
                  <span class='aui-icon icon-required'>
                  required
                  </span>
                  </label>
                  <input
                     class='text full-width-field'
                     type='text'
                     id='name'
                     name='name'
                     title='name'
                     {{#if editMode}}disabled{{/if}}
                     required
                     />
               </div>
            </div>
            <div class='aui-item'>
               <div class='field-group'>
                  <label for='roleContent'>
                  Content
                  <span class='aui-icon icon-required'>
                  required
                  </span>
                  </label>
                  <select id='roleContent' name='roleContent' multiple required>
                     <option value='status'>Status</option>
                     <option value='risks'>Risks</option>
                     <option value='blockers'>Blockers</option>
                     <option value='dependencies'>Dependencies</option>
                     <option value='sentiment'>Sentiment</option>
                     <option value='milestones'>Milestones</option>
                     <option value='budget'>Budget</option>
                     <option value='sprintStatus'>Sprint Status</option>
                     <option value='sprintGoal'>Sprint Goal</option>
                  </select>
               </div>
            </div>
            <div class="ltn-dialog-2-btn-grp">
               <div>
                  {{#if editMode}}
                  <div id="delete-role-container">
                     <button id="dialog-delete" data-delete-role-id="{{roleId}}" class="aui-button aui-button-danger" type="button">{{deleteLabel}}</button>
                  </div>
                  {{else}}
                  <div id="create-another-container" class='checkbox'>
                     <input type='checkbox' name='createAnother' id='createAnother' />
                     <label for='createAnother'>Create another</label>
                  </div>
                  {{/if}}
               </div>
               <div>
                  <button id="dialog-cancel" class="aui-button" >Cancel</button>
                  <button id="dialog-submit" class="aui-button aui-button-primary" type="submit">
                  {{buttonLabel}}
                  </button>
               </div>
            </div>
         </fieldset>
      </form>
   </div>
</section>
`;

const deleteRoleDialogHTML = ` 
<section id="delete-role-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
   <header class="aui-dialog2-header">
      <h2 class="aui-dialog2-header-main">Delete Role</h2>
   </header>
   <div class="aui-dialog2-content">
      <div
         class="ltn-dialog-container"
         >
         <form id='delete-role-form' class='aui top-label' style='flex: 1' novalidate>
            <input type='hidden' name='roleId' value='{{roleId}}' />
            <p class='ltn-delete-p'>You are deleting <strong>a role</strong></p>
            <small class='ltn-small'>Role</small>
            <p class='ltn-delete-p'>{{roleTitle}}</p>
            <div class="ltn-dialog-btn-grp">
               <div>
                  <button id="delete-dialog-cancel" class="aui-button">Cancel</button>
                  <button id="delete-dialog-submit" class="aui-button aui-button-danger" type="submit">
                  Delete
                  </button>
               </div>
            </div>
         </form>
      </div>
   </div>
</section>
`;

function populateForm(data) {
  // Populate simple input fields
  document.getElementById('name').value = data.name || '';

  // Populate multi-select fields
  AJS.$('#roleContent').val(data.content).trigger('change');
}

function openRoleDialog(roleData = null) {
  const dialogTemplate = Handlebars.compile(roleFormHtml);

  const dialogTemplateProps = roleData
    ? {
        title: 'Edit Role',
        buttonLabel: 'Save Role',
        editMode: true,
        roleId: roleData.id,
        deleteLabel: 'Delete Role',
      }
    : {
        title: 'Create Role',
        buttonLabel: 'Create Role',
        editMode: false,
      };

  const dialogHtml = dialogTemplate(dialogTemplateProps);

  document.body.insertAdjacentHTML('beforeend', dialogHtml);

  const roleDialog = AJS.dialog2('#role-dialog');
  roleDialog.show();

  // Initialize the AUI selects
  AJS.$('#roleContent').auiSelect2();
  // Populate form if roleData is provided
  if (roleData) {
    populateForm(roleData);

    document
      .getElementById('dialog-delete')
      .addEventListener('click', function (event) {
        event.preventDefault();
        const roleId = this.getAttribute('data-delete-role-id');
        if (roleId) {
          const roleData = roles.find((r) => r.id === roleId);
          openDeleteRoleDialog(roleData);
        }
      });
  }

  // Commenting temporarily, we might require this if this data will be dynamic, Also need to consider the value of options to match with enum ContentTag
  // populateSelectElement(
  //   'roleContent',
  //   '',
  //   (content) => {
  //     const option = document.createElement('option');
  //     option.value = content;
  //     option.textContent = content;
  //     return option;
  //   },
  //   'Choose content...',
  //   [
  //     'Status',
  //     'Risks',
  //     'Blockers',
  //     'Dependencies',
  //     'Sentiment',
  //     'Milestones',
  //     'Budget',
  //     'Sprint Status',
  //     'Sprint Goal',
  //   ],
  // );

  $('#dialog-cancel').click(() => {
    roleDialog.hide();
    document.getElementById('role-dialog').remove();
  });
  document
    .getElementById('roleform')
    .addEventListener('submit', function (event) {
      event.preventDefault();

      const form = this;
      const requiredFields = form.querySelectorAll('[required]');

      const camelToCapitalized = (str) =>
        str.replace(/^[a-z]|[A-Z]/g, (match, offset) =>
          offset === 0 ? match.toUpperCase() : ' ' + match.toLowerCase(),
        );

      let isValid = true;

      // Reset validation messages
      requiredFields.forEach((field) => {
        const existingError = field.parentNode.querySelector('.error');
        if (existingError) {
          existingError.remove();
        }
      });

      // Check required fields
      requiredFields.forEach((field) => {
        if (!field.value.trim()) {
          isValid = false;

          // Add error message below the field
          const errorMessage = document.createElement('div');
          errorMessage.classList.add('error');
          errorMessage.textContent = `${camelToCapitalized(field.name) || 'This field'} is required`;
          field.parentNode.appendChild(errorMessage);
        }
      });

      if (isValid) {
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
          if (data[key]) {
            data[key] += ',' + value;
          } else {
            data[key] = value;
          }
        });

        const createAnother = data.createAnother === 'on';
        delete data.createAnother;

        form.reset();
        AJS.$('#roleContent').auiSelect2();

        submitForm(data, roleData?.id);

        if (!createAnother) {
          roleDialog.hide();
          document.getElementById('role-dialog').remove();
        }
      } else {
        console.warn(
          'Validation failed. Please complete all required fields.',
        );
      }
    });
}

document.addEventListener('DOMContentLoaded', function () {
  /**
   * Populates a select element with options fetched from an API.
   * @param {string} selectElementId - The ID of the select element to populate.
   * @param {string} apiUrl - The API endpoint to fetch data from.
   * @param {function} optionBuilder - A callback function to create option elements.
   * @param {string} defaultText - (Optional) The default option text to show.
   */

  async function populateSelectElement(
    selectElementId,
    apiUrl,
    optionBuilder,
    defaultText = 'Choose an option...',
    optionData = [],
  ) {
    const selectElement = document.getElementById(selectElementId);

    if (!selectElement) {
      console.error(`No select element found with ID: ${selectElementId}`);
      return;
    }

    try {
      let data = [];

      if (apiUrl.includes('https://')) {
        const response = await fetch(apiUrl);

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        data = await response.json();
      } else {
        data = optionData;
      }

      // Clear existing options
      selectElement.innerHTML = '';

      // Add default option
      const defaultOption = document.createElement('option');
      defaultOption.textContent = defaultText;
      defaultOption.value = '';
      selectElement.appendChild(defaultOption);

      // Populate select element with options built by optionBuilder
      data.forEach((item) => {
        const option = optionBuilder(item);
        if (option instanceof HTMLElement) {
          selectElement.appendChild(option);
        } else {
          console.warn('Option builder did not return an HTMLElement:', option);
        }
      });
    } catch (error) {
      console.error('Error fetching data:', error);
      selectElement.innerHTML =
        '<option value="">Error loading options</option>';
    }
  }

  function openRoleDialog(roleData = null) {
    const dialogTemplate = Handlebars.compile(roleFormHtml);

    const dialogTemplateProps = roleData
      ? {
          title: 'Edit Role',
          buttonLabel: 'Save Role',
          editMode: true,
          roleId: roleData.id,
          deleteLabel: 'Delete Role',
        }
      : {
          title: 'Create Role',
          buttonLabel: 'Create Role',
          editMode: false,
        };

    const dialogHtml = dialogTemplate(dialogTemplateProps);

    document.body.insertAdjacentHTML('beforeend', dialogHtml);

    const roleDialog = AJS.dialog2('#role-dialog');
    roleDialog.show();

    // Initialize the AUI selects
    AJS.$('#roleContent').auiSelect2();
    // Populate form if roleData is provided
    if (roleData) {
      populateForm(roleData);

      document
        .getElementById('dialog-delete')
        .addEventListener('click', function (event) {
          event.preventDefault();
          const roleId = this.getAttribute('data-delete-role-id');
          if (roleId) {
            const roleData = roles.find((r) => r.id === roleId);
            openDeleteRoleDialog(roleData);
          }
        });
    }

    // Commenting temporarily, we might require this if this data will be dynamic, Also need to consider the value of options to match with enum ContentTag
    // populateSelectElement(
    //   'roleContent',
    //   '',
    //   (content) => {
    //     const option = document.createElement('option');
    //     option.value = content;
    //     option.textContent = content;
    //     return option;
    //   },
    //   'Choose content...',
    //   [
    //     'Status',
    //     'Risks',
    //     'Blockers',
    //     'Dependencies',
    //     'Sentiment',
    //     'Milestones',
    //     'Budget',
    //     'Sprint Status',
    //     'Sprint Goal',
    //   ],
    // );

    $('#dialog-cancel').click(() => {
      roleDialog.hide();
      document.getElementById('role-dialog').remove();
    });
    document
      .getElementById('roleform')
      .addEventListener('submit', function (event) {
        event.preventDefault();

        const form = this;
        const requiredFields = form.querySelectorAll('[required]');

        const camelToCapitalized = (str) =>
          str.replace(/^[a-z]|[A-Z]/g, (match, offset) =>
            offset === 0 ? match.toUpperCase() : ' ' + match.toLowerCase(),
          );

        let isValid = true;

        // Reset validation messages
        requiredFields.forEach((field) => {
          const existingError = field.parentNode.querySelector('.error');
          if (existingError) {
            existingError.remove();
          }
        });

        // Check required fields
        requiredFields.forEach((field) => {
          if (!field.value.trim()) {
            isValid = false;

            // Add error message below the field
            const errorMessage = document.createElement('div');
            errorMessage.classList.add('error');
            errorMessage.textContent = `${camelToCapitalized(field.name) || 'This field'} is required`;
            field.parentNode.appendChild(errorMessage);
          }
        });

        if (isValid) {
          const formData = new FormData(form);
          const data = {};
          formData.forEach((value, key) => {
            if (data[key]) {
              data[key] += ',' + value;
            } else {
              data[key] = value;
            }
          });

          const createAnother = data.createAnother === 'on';
          delete data.createAnother;

          submitForm(data, roleData?.id);

          form.reset();

          AJS.$('#roleContent').auiSelect2();

          if (!createAnother) {
            roleDialog.hide();
            document.getElementById('role-dialog').remove();
          }
        } else {
          console.warn(
            'Validation failed. Please complete all required fields.',
          );
        }
      });
  }

  document
    .getElementById('open-create-role-dialog')
    .addEventListener('click', async function () {
      await openRoleDialog();
    });

  function updateRoles(newRoles) {
    roles = newRoles;
    renderRoles();
  }

  function renderRoles() {
    const $container = $('#roles-container');
    if (roles.length === 0) {
      $container.empty();
      $container.append(`
          <div class='no-roles'>
            <img
              src='/images/no-reports-logo.svg'
              alt='logo showing there are no roles to display'
            />
            <h3>No roles available!</h3>
            <p>
              Create a role to get started.
            </p>
          </div>
          `);
    } else {
      $container.empty();
      $container.append(`
        <table class="aui aui-table roles-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Content</th>
              <th class='role-action-heading'>Action</th>
            </tr>
          </thead>
          <tbody id='roles-table'>
          </tbody>
        </table>
        `);

      const $tbody = $container.find('tbody');
      roles.forEach((role) => {
        const content = role.content
          .map((c) => `<span>${c.charAt(0).toUpperCase() + c.slice(1)}</span>`)
          .join('');
        $tbody.append(`<tr>
          <td class="role-name"><img src='/images/role-icon.svg' alt='role icon' /> ${role.name}</td>
          <td class="role-content">${content}</td>
          <td class="role-action">
              <button class="ltn-icon-btn" data-role-id='${role.id}'>
                <img src='/images/edit-icon.svg' alt='edit icon' />
              </button>
              <button class="ltn-icon-btn" data-delete-role-id='${role.id}'>
                <img class="delete-icon" src='/images/delete-icon.svg' alt='delete icon' />
              </button>
          </td>
          </tr>`);
      });
      attachRoleIdClickHandler();
      attachDeleteRoleIdClickHandler();
    }
  }

  function attachRoleIdClickHandler(selector = '[data-role-id]') {
    document.querySelectorAll(selector).forEach((element) => {
      element.addEventListener('click', async function () {
        const roleId = this.getAttribute('data-role-id');
        const roleData = roles.find((r) => r.id === roleId);
        await openRoleDialog(roleData);
      });
    });
  }

  function attachDeleteRoleIdClickHandler() {
    document.querySelectorAll('[data-delete-role-id]').forEach((element) => {
      element.addEventListener('click', async function () {
        const roleId = this.getAttribute('data-delete-role-id');
        const roleData = roles.find((r) => r.id === roleId);
        await openDeleteRoleDialog(roleData);
      });
    });
  }

  function openDeleteRoleDialog(roleData) {
    const dialogTemplate = Handlebars.compile(deleteRoleDialogHTML);

    // Render dialog HTML and append to the body
    const dialogHtml = dialogTemplate({
      roleTitle: roleData.name,
      roleId: roleData.id,
    });
    document.body.insertAdjacentHTML('beforeend', dialogHtml);

    const deleteDialog = AJS.dialog2('#delete-role-dialog');
    deleteDialog.show();

    document
      .getElementById('delete-dialog-cancel')
      .addEventListener('click', function () {
        deleteDialog.hide();
        document.getElementById('delete-role-dialog').remove(); // Clean up
      });

    document
      .getElementById('delete-role-form')
      .addEventListener('submit', function (event) {
        event.preventDefault();

        const form = this;
        const formData = new FormData(form);
        const data = {};

        formData.forEach((value, key) => {
          if (data[key]) {
            data[key] += ',' + value;
          } else {
            data[key] = value;
          }
        });

        if (data.roleId) {
          deleteRole(data.roleId);
        }

        deleteDialog.hide();
        document.getElementById('delete-role-dialog').remove();
        AJS.dialog2('#role-dialog').hide();
        document.getElementById('role-dialog').remove();
      });
  }

  const deleteRole = (roleId) => {
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      $.ajax({
        url: `/v1/clients/${decodedToken.payload.iss}/roles/${roleId}`,
        contentType: 'application/json; charset=utf-8',
        type: 'DELETE',
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        dataType: 'json',
      }).done(() => {
        AJS.flag({
          type: 'success',
          body: 'Role deleted successfully',
          close: 'auto',
          duration: 5000,
        });
        getRoles();
      });
    });
  };

  function jwtDecode(t) {
    let token = {};
    token.raw = t;
    token.header = JSON.parse(window.atob(t.split('.')[0]));
    token.payload = JSON.parse(window.atob(t.split('.')[1]));

    return token;
  }

  const submitForm = (data, roleId) => {
    const method = roleId ? 'PATCH' : 'POST';
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      const url = roleId
        ? `/v1/clients/${decodedToken.payload.iss}/roles/${roleId}`
        : `/v1/clients/${decodedToken.payload.iss}/roles`;
      $.ajax({
        url: url,
        contentType: 'application/json; charset=utf-8',
        type: method,
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        data: JSON.stringify({
          name: data.name,
          content: data.roleContent.split(','),
        }),
        dataType: 'json',
      }).done(() => {
        const bodyMessage = roleId
          ? 'Role updated successfully'
          : 'Role submitted successfully';
        AJS.flag({
          type: 'success',
          body: bodyMessage,
          close: 'auto',
          duration: 5000,
        });
        getRoles();
      });
    });
  };

  const getRoles = () => {
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      $.ajax({
        url: `/v1/clients/${decodedToken.payload.iss}/roles`,
        contentType: 'application/json; charset=utf-8',
        type: 'GET',
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        dataType: 'json',
      }).done(function (data) {
        const sortedRoles = data.sort((r1, r2) =>
          r1.name.localeCompare(r2.name),
        );
        updateRoles(sortedRoles);
      });
    });
  };
  getRoles();
});

module.exports = {openRoleDialog}