document.addEventListener('DOMContentLoaded', function () {
  /**
   * Populates a select element with options fetched from an API.
   * @param {string} selectElementId - The ID of the select element to populate.
   * @param {string} apiUrl - The API endpoint to fetch data from.
   * @param {function} optionBuilder - A callback function to create option elements.
   * @param {string} defaultText - (Optional) The default option text to show.
   */

  async function populateSelectElement (
    selectElementId,
    apiUrl,
    optionBuilder,
    defaultText = 'Choose an option...',
    optionData = []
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

  document
    .getElementById('open-create-role-dialog')
    .addEventListener('click', function () {
      const htmlString = `
            <section id="role-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
              <header class="aui-dialog2-header">
                <h2 class="aui-dialog2-header-main">{{title}}</h2>
              </header>
              <div class="aui-dialog2-content">
                <div
                  style='display:flex; justify-content: center; margin-left:10px margin-right:10px'
                >
                  <form id='roleform' class='aui top-label' novalidate>
                    <fieldset>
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
                          required
                        />
                      </div>

                      <div class='field-group'>
                        <label for='roleContent'>
                          Content
                          <span class='aui-icon icon-required'>
                            required
                          </span>
                        </label>
                        <select id='roleContent' name='roleContent' multiple required></select>
                      </div>
                      
                      
                      <div style='display: flex; justify-content:space-between; margin-top:2rem'>
                        <div>
                          <div class='checkbox'>
                            <input type='checkbox' name='createAnother' id='createAnother' />
                            <label for='createAnother'>Create another</label>
                          </div>
                        </div>
                        <div>
                          <button id="dialog-cancel" class="aui-button">Cancel</button>
                          <button id="dialog-submit" class="aui-button aui-button-primary" type="submit">
                            {{buttonLabel}}
                          </button>
                        </div>
                      </div>
                    </fieldset>
                  </form>
                </div>
              </div>
            </section>
            <script src='/js/forms/role-form.js'></script>
            `;

      const dialogTemplate = Handlebars.compile(htmlString);

      const dialogHtml = dialogTemplate({
        title: 'Create Role',
        buttonLabel: 'Create Role',
      });

      document.body.insertAdjacentHTML('beforeend', dialogHtml);

      const dialog = AJS.dialog2('#role-dialog');
      dialog.show();

      // Initialize the AUI selects
      AJS.$('#roleContent').auiSelect2();
      populateSelectElement(
        'roleContent',
        '',
        (content) => {
          const option = document.createElement('option');
          option.value = content;
          option.textContent = content;
          return option;
        },
        'Choose content...',
        [
          'Status',
          'Risks',
          'Capacity',
          'Debt',
          'Revenue',
          'Expansion',
          'Alignment',
          'Partnerships',
          'Budget',
          'Scope',
          'Sentiment',
          'Timesheets',
          'Invoiced',
          'CashFlow',
          'Satisfaction',
          'Deliverables',
          'Feedback',
          'Quality ',
        ]
      );

      $('#dialog-cancel').click(() => {
        dialog.hide();
        document.getElementById('role-dialog').remove();
      })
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
                data[key] += ',' + value
              } else {
                data[key] = value;
              }
            });

            const createAnother = data.createAnother === 'on';
            delete data.createAnother;

            form.reset();
            AJS.$('#roleContent').auiSelect2();

            submitForm(data);

            if (!createAnother) {
              dialog.hide();
              document.getElementById('role-dialog').remove();
            }
          } else {
            console.warn(
              'Validation failed. Please complete all required fields.',
            );
          }
        });
    });

  let roles = [];
  function updateRoles (newRoles) {
    roles = newRoles;
    renderRoles();
  }
  function renderRoles () {
    const $table = $('#roles-table');
    $table.empty();
    roles.forEach((role) => {
      const content = role.content.map(c => `<span>${c.charAt(0).toUpperCase() + c.slice(1)}</span>`).join('');
      $table.append(`<tr>
        <td class="role-name"><img src='/images/role-icon.svg' alt='role icon' /> ${role.name}</td>
        <td class="role-content">${content}</td>
        <td class="role-action"><img src='/images/edit-icon.svg' alt='edit icon' /><img class="delete-icon" id="${role.id}" src='/images/delete-icon.svg' alt='delete icon' /></td>
        </tr>`);
    });
  }

  $('#roles-table').on('click', '.delete-icon', (event) => {
    const roleId = event.target.id;
    AP.context.getToken().then((function (roleId) {
      return function (token) {
        const decodedToken = jwtDecode(token); $.ajax({
          url: `/v1/clients/${decodedToken.payload.iss}/roles/${roleId}`,
          contentType: "application/json; charset=utf-8",
          type: 'DELETE',
          beforeSend: function (request) {
            request.setRequestHeader('Authorization', 'JWT ' + token);
          },
          dataType: "json"
        }).done(() => { getRoles(); });
      };
    })(roleId));
  });

  function jwtDecode (t) {
    let token = {};
    token.raw = t;
    token.header = JSON.parse(window.atob(t.split('.')[0]));
    token.payload = JSON.parse(window.atob(t.split('.')[1]));

    return (token)
  }

  const submitForm = (data) => {
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      $.ajax({
        url: `/v1/clients/${decodedToken.payload.iss}/roles`,
        contentType: "application/json; charset=utf-8",
        type: 'POST',
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        data: JSON.stringify({ name: data.name, content: data.roleContent.split(',') }),
        dataType: "json"
      }).done(() => {
        getRoles();
      });
    });
  }

  const getRoles = () => {
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      $.ajax({
        url: `/v1/clients/${decodedToken.payload.iss}/roles`,
        contentType: "application/json; charset=utf-8",
        type: 'GET',
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        dataType: "json"
      }).done(function (data) {
        const sortedRoles = data.sort((r1, r2) => r1.name.localeCompare(r2.name))
        updateRoles(sortedRoles);
      });
    });
  }
  getRoles();

});
