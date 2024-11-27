let reports = [];

const reportFormHTML = `
            <section id="report-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
              <header class="aui-dialog2-header">
                <h2 class="aui-dialog2-header-main">{{title}}</h2>
              </header>
              <div class="aui-dialog2-content">
                <div
                  style='display:flex; justify-content: center; margin-left:10px margin-right:10px'
                >
                  <form id='reportform' class='aui top-label' novalidate>
                    <fieldset>
                      <div class='field-group'>
                        <label for='userId'>
                          Recipient
                          <span class='aui-icon icon-required'>
                            required
                          </span>
                        </label>
                        <select id='userId' name='userId'></select>
                      </div>
                      <div class='field-group'>
                        <label for='emailSubject'>
                          Email Title/Subject
                          <span class='aui-icon icon-required'>
                            required
                          </span>
                        </label>
                        <input
                          class='text full-width-field'
                          type='text'
                          id='emailSubject'
                          name='emailSubject'
                          title='email subject/title'
                          required
                        />
                      </div>

                      <div class='aui-group aui-group-split'>
                        <div class='aui-item'>
                          <div class='field-group'>
                            <label for='reminderDate'>
                              Report Date
                              <span class='aui-icon icon-required'>
                                required
                              </span>
                            </label>
                            <input
                              class='text full-width-field'
                              type='date'
                              id='reminderDate'
                              name='reminderDate'
                              title='email subject/title'
                              required
                            />
                          </div>
                        </div>
                        <div class='aui-item'>
                          <div class='field-group'>
                            <label for='reminderDateCron'>
                              Report Frequency
                            </label>
                            <select id='reminderDateCron' name='reminderDateCron'>
                              <option value=''>Choose an option...</option>
                              <option value='bi-weekly'>Bi-weekly</option>
                              <option value='weekly'>Weekly</option>
                              <option value='fornightly'>Fornightly</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div class='aui-group aui-group-split'>
                        <div class='aui-item'>
                          <div class='field-group'>
                            <label for='roleTypeId'>
                              Role
                              <span class='aui-icon icon-required'>
                                required
                              </span>
                            </label>
                            <select id='roleTypeId' name='roleTypeId' required></select>
                          </div>
                        </div>
                        <div class='aui-item'>
                          <div class='field-group'>
                            <label for='projectIds'>
                              Projects
                              <span class='aui-icon icon-required'>
                                required
                              </span>
                            </label>
                            <select id='projectIds' name='projectIds' multiple required>
                              <option value=''>Choose an option...</option>      
                              <option value='HW'>HW</option>
                              <option value='HW1'>HW1</option>
                            </select>
                          </div>
                        </div>
                      </div>
  
                      <div style='display: flex; justify-content:space-between; margin-top:2rem'>
                        <div>
                          <div id="create-another-container" class='checkbox'>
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
            <script src='/js/forms/report-form.js'></script>
            `;

function populateForm(data) {
  // Populate simple input fields
  document.getElementById('emailSubject').value = data.emailSubject || '';

  // Populate select field (single value)
  document.getElementById('roleTypeId').value = data.roleTypeId || '';

  // Populate multi-select fields
  AJS.$('#projectIds').val(data.projectIds).trigger('change');

  // Recipients (Users) Update when payload returns Ids for recipients
  AJS.$('#userId').val(data.userId).trigger('change');

  AJS.$('#roleTypeId').val(data.roleTypeId).trigger('change');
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
    token,
  ) {
    const selectElement = document.getElementById(selectElementId);

    if (!selectElement) {
      console.error(`No select element found with ID: ${selectElementId}`);
      return;
    }

    try {
      const response = await new Promise((resolve, reject) => {
        $.ajax({
          url: apiUrl,
          contentType: 'application/json; charset=utf-8',
          type: 'GET',
          beforeSend: function (request) {
            request.setRequestHeader('Authorization', 'JWT ' + token);
          },
          dataType: 'json',
        })
          .done(resolve)
          .fail(reject);
      });

      const data = response;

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

  async function openReportDialog(reportData = null) {
    const dialogTemplate = Handlebars.compile(reportFormHTML);

    // Set template props based on whether we are editing or creating
    const dialogTemplateProps = reportData
      ? {
          title: 'Edit Report',
          buttonLabel: 'Update Report',
        }
      : {
          title: 'Create Report',
          buttonLabel: 'Submit Report',
        };

    // Render dialog HTML and append to the body
    const dialogHtml = dialogTemplate(dialogTemplateProps);
    document.body.insertAdjacentHTML('beforeend', dialogHtml);

    const dialog = AJS.dialog2('#report-dialog');
    dialog.show();

    // Initialize the AUI selects
    AJS.$('#userId').auiSelect2();
    AJS.$('#roleTypeId').auiSelect2();
    AJS.$('#projectIds').auiSelect2();
    AJS.$('#reminderDateCron').auiSelect2();

    try {
      const token = await AP.context.getToken();
      const decodedToken = jwtDecode(token);

      populateSelectElement(
        'roleTypeId',
        `/v1/clients/${decodedToken.payload.iss}/roles`,
        (role) => {
          const option = document.createElement('option');
          option.value = role.id; // Set the value to post ID
          option.textContent = role.name; // Set the display text to post title
          return option;
        },
        'Choose a role...',
        token,
      );

      populateSelectElement(
        'userId',
        `/v1/clients/${decodedToken.payload.iss}/users`,
        (user) => {
          const option = document.createElement('option');
          option.value = user.id; // Set the value to post ID
          option.textContent = `${user.firstName} ${user.surname}`; // Set the display text to post title
          return option;
        },
        'Choose a role...',
        token,
      );
    } catch (error) {
      console.error('Error fetching data:', error);
    }

    // Populate form if reportData is provided
    if (reportData) {
      populateForm(reportData);
    }

    // Cancel button handler
    document
      .getElementById('dialog-cancel')
      .addEventListener('click', function () {
        dialog.hide();
        document.getElementById('report-dialog').remove(); // Clean up
      });

    // Submit handler
    document
      .getElementById('reportform')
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
            // Check if the key already exists in the data object
            if (data[key]) {
              // Convert the value to an array if it's not already
              data[key] = Array.isArray(data[key]) ? data[key] : [data[key]];
              // Push the new value into the array
              data[key].push(value);
            } else {
              // Use getAll for fields with multiple values like <select multiple>
              data[key] =
                formData.getAll(key).length > 1 ? formData.getAll(key) : value;
            }
          });

          const createAnother = data.createAnother === 'on';
          delete data.createAnother;

          // Do data submission to EP
          console.log('Form submission form obj', form);
          console.log('Form submission data', data);

          submitForm(data);

          form.reset();

          AJS.$('#userId').auiSelect2('val', '');
          AJS.$('#role').auiSelect2('val', '');
          AJS.$('#projects').auiSelect2('val', '');

          if (!createAnother) {
            alert('submitted - closing');
            console.log('Form submission complete');
            dialog.hide();
            document.getElementById('report-dialog').remove();
          } else {
            alert('submitted - creating another');
          }
        } else {
          console.warn(
            'Validation failed. Please complete all required fields.',
          );
        }
      });
  }

  document
    .getElementById('open-create-report-dialog')
    .addEventListener('click', async function () {
      await openReportDialog();
    });

  const submitForm = (data) => {
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      $.ajax({
        url: `/v1/clients/${decodedToken.payload.iss}/reports`,
        contentType: 'application/json; charset=utf-8',
        type: 'POST',
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        data: JSON.stringify(data),
        dataType: 'json',
      }).done(() => {
        getReports();
      });
    });
  };

  function attachReportIdClickHandler(selector = '[data-report-id]') {
    document.querySelectorAll(selector).forEach((element) => {
      element.addEventListener('click', async function () {
        const reportId = this.getAttribute('data-report-id');
        const reportData = reports.find((r) => r.id === reportId);
        await openReportDialog(reportData);
      });
    });
  }

  function updateReports(newReports) {
    reports = newReports;
    renderReports();
  }

  function parseProjects(items, className) {
    if (!items || items.length === 0) return '';
    return items
      .map(
        (item) => `
          <label class='aui-label ltn-label ${className}'>
            ${item}
          </label>
        `,
      )
      .join('');
  }

  function parseRecipients(items) {
    if (!items || items.length === 0) return '';
    return items
      .map(
        (item) => `
          <aui-avatar size="medium" type="user"
            src="https://icon-library.com/images/avatar-icon-images/avatar-icon-images-4.jpg" title="my-customer-avatar"
            alt="">
            <span style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; color: #8c8d92; font-weight: bold;">
              ${item.toUpperCase().slice(0, 2)}
            </span>
          </aui-avatar>
        `,
      )
      .join('');
  }

  function renderReports() {
    if (reports.length === 0) {
      const $container = $('#reports-container');
      $container.empty();
      $container.append(`
        <div class='no-reports'>
          <img
            src='/images/no-reports-logo.svg'
            alt='logo showing there are no reports to display'
          />
          <h3>No reports available!</h3>
          <p>
            Create a report to allow users to start receiving email reports
            directly to their inbox
          </p>
        </div>
        `);
    } else {
      const $table = $('#reports-table');
      $table.empty();
      reports.forEach((report) => {
        let projectHtml = parseProjects(report.projectIds, 'ltn-project-label');
        // let recipientsHtml = parseRecipients(report.userId);

        $table.append(`<tr>
          <td class="report-title">${report.emailSubject}</td>
          <td class="report-frequency">${report.reminderDateCron ?? ''}</td>
          <td class="report-role">
            <label class='aui-label ltn-label ltn-role-label'>  
              ${report.roleTypeId}
            </label>
          </td>
          <td class="report-projects">
            <label class="aui-label ltn-label ltn-project-label">
              ${projectHtml}
            </label>
          </td>
          <td class="report-recipients">
            <aui-avatar-group size='medium'>
              ${report.userId}
            </aui-avatar-group>
          </td>
          <td class="report-action">
            <button class="ltn-icon-btn" data-report-id='${report.id}'>
              <img src='/images/edit-icon.svg' alt='edit icon' />
            </button>
            <button class="ltn-icon-btn" data-delete-report-id='${report.id}'>
              <img class="delete-icon" src='/images/delete-icon.svg' alt='delete icon' />
            </button>
          </td>`);
      });
      attachReportIdClickHandler();
    }
  }

  function jwtDecode(t) {
    let token = {};
    token.raw = t;
    token.header = JSON.parse(window.atob(t.split('.')[0]));
    token.payload = JSON.parse(window.atob(t.split('.')[1]));

    return token;
  }

  const getReports = () => {
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      $.ajax({
        url: `/v1/clients/${decodedToken.payload.iss}/reports`,
        contentType: 'application/json; charset=utf-8',
        type: 'GET',
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        dataType: 'json',
      }).done(function (data) {
        updateReports(data);
      });
    });
  };

  getReports();
});
