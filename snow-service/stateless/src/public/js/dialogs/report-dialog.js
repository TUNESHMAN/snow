let reports = [];
let roles = [];
let recipients = [];
let projects = [];
let roleOptions = [];
let recipientOptions = [];
let projectOptions = [];

const reportFormHTML = `
  <section id="report-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true" data-aui-remove-on-hide="true">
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
              <label for='userId' id='userIdLabel'>
                Recipient
                <span class='aui-icon icon-required'>
                  required
                </span>
              </label>
              <select id='userId' name='userId' required></select>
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
                aria-required="true"
              />
            </div>

            <div class='aui-group aui-group-split'>
              <div class='aui-item ltn-align-left'>
                <div class='field-group'>
                  <label for='reminderDateCron' id='reminderDateCronLabel'>
                    Report Frequency
                    <span class='aui-icon icon-required'>
                      required
                    </span>
                  </label>
                  <select id='reminderDateCron' name='reminderDateCron' required aria-required="true">
                    <option value=''>Choose an option...</option>
                    <option value='instant'>Instant</option>
                    <option value='specific'>Specific/One time</option>
                    <option value='weekly'>Weekly</option>
                    <option value='fortnightly'>Fortnightly</option>
                    <option value='monthly'>Monthly</option>
                  </select>
                 </div>
              </div>
              <div class='aui-item' id='report-frequency-date-container' style='display:none'>
                <div class='field-group'>
                  <label for='reminderDate' id='reminderDateLabel'>
                    Report Date
                    <span class='aui-icon icon-required'>
                      required
                    </span>
                  </label>
                  <input
                    class='text full-width-field'
                    type='datetime-local'
                    id='reminderDate'
                    name='reminderDate'
                    title='email subject/title'
                    autocomplete='off'
                    min='{{dateToday}}'
                    required
                    aria-required="true"
                  />
                </div>
              </div>
            </div>

            <div class='aui-group aui-group-split'>
              <div class='aui-item'>
                <div class='field-group'>
                  <label for='roleTypeId' id='roleTypeIdLabel'>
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
                  <label for='projectIds' id="projectIdsLabel">
                    Projects
                    <span class='aui-icon icon-required'>
                      required
                    </span>
                  </label>
                  <select id='projectIds' name='projectIds' multiple required aria-required="true"></select>
                </div>
              </div>
            </div>

            <div class="ltn-dialog-2-btn-grp">
              <div>
                {{#if editMode}}
                <div id="delete-report-container">
                  <button id="dialog-delete" data-delete-report-id="{{reportId}}" class="aui-button aui-button-danger" type="button">{{deleteLabel}}</button>
                </div>
                {{else}}
                <div id="create-another-container" class='checkbox'>
                  <input type='checkbox' name='createAnother' id='createAnother' />
                  <label for='createAnother'>Create another</label>
                </div>
                {{/if}}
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

const deleteReportDialogHTML = ` 
  <section id="delete-report-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true" data-aui-remove-on-hide="true">
    <header class="aui-dialog2-header">
      <h2 class="aui-dialog2-header-main">Delete Report</h2>
    </header>
    <div class="aui-dialog2-content">
      <div
        class="ltn-dialog-container"
      >
        <form id='delete-report-form' class='aui top-label' style='flex: 1' novalidate>
          <input type='hidden' name='reportId' value='{{reportId}}' />
          <p class='ltn-delete-p'>You are deleting <strong>a report</strong></p>
          <small class='ltn-small'>Report</small>
          <p class='ltn-delete-p'>{{reportTitle}}</p>
          <small class='ltn-small'>Date</small>
          <p class='ltn-delete-p'>{{reportDate}}</p>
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

function resetForm() {
  if (AJS.$('#report-dialog').length) {
    AJS.$('#reportform')[0].reset();
  }
}

function isWithinFiveMinutes(isoDate) {
  const givenTime = new Date(isoDate).getTime();
  const currentTime = Date.now();
  const fiveMinutesInMillis = 5 * 60 * 1000;
  return Math.abs(currentTime - givenTime) <= fiveMinutesInMillis;
}

function populateForm(data, makeCopy = false) {
  if (!data) {
    resetForm();
    return;
  }
  try {
    const setValue = (selector, value) => {
      if (value) {
        document.querySelector(selector).value = value;
        AJS.$(selector).trigger('change');
      }
    };

    if (!makeCopy) {
      setValue('#userId', data.userId);
    }
    setValue('#emailSubject', data.emailSubject);
    setValue(
      '#reminderDate',
      data.reminderDate
        ? new Date(data.reminderDate).toISOString().slice(0, 16)
        : '',
    );

    if (
      // Deduce if its a `specific` cron
      !isWithinFiveMinutes(data.reminderDate) &&
      data.reminderDateCron === undefined
    ) {
      AJS.$('#reminderDateCron').val('specific').trigger('change');
    } else if (
      // or an `instant` if within five minutes
      isWithinFiveMinutes(data.reminderDate) &&
      data.reminderDateCron === undefined
    ) {
      AJS.$('#reminderDateCron').val('instant').trigger('change');
    } else {
      // otherwise set it to the stored value
      AJS.$('#reminderDateCron').val(data.reminderDateCron).trigger('change');
    }

    AJS.$('#projectIds').val(data.projectIds).trigger('change');
    AJS.$('#roleTypeId').val(data.roleTypeId).trigger('change');
  } catch (e) {
    AJS.flag({
      type: 'error',
      body: `Problem loading report: ${e.message}`,
    });
  }
}

async function fetchData(apiUrl, token) {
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
    return response;
  } catch (error) {
    throw new Error('Error fetching data:', error);
    return [];
  }
}

/**
 * Initializes a Select2 dropdown with AUI and ensures ARIA compliance for accessibility.
 *
 * This function performs the following:
 * - Initializes the Select2 component using AUI's `auiSelect2()` method.
 * - Adds the `aria-required="true"` attribute to the Select2 container for accessibility.
 * - Attaches an event listener to handle ARIA role and attribute fixes when the dropdown is opened.
 * - Adds `role="listbox"` to the results container (`.select2-results`).
 * - Ensures each result item's parent has `role="presentation"`.
 * - Adds the `aria-controls` attribute to the search input (`role="combobox"`) to associate it with the dropdown results container.
 *
 * @param {jQuery} selectElement - The jQuery object representing the select element to be initialized with Select2.
 */

function initializeAndFixSelect2(elementId) {
  const selectElement = AJS.$(`#${elementId}`);
  selectElement.auiSelect2();

  // Add aria-required to the container
  const select2Container = selectElement.data('select2').container;
  AJS.$(select2Container).attr('aria-required', 'true');

  // Attach event listener to fix roles when the dropdown is opened
  selectElement.on('select2-open', function () {
    const dropdown = selectElement.data('select2').dropdown;
    const resultsList = dropdown.find('.select2-results');
    const combobox = dropdown.find('.select2-input');

    if (resultsList.length) {
      resultsList.attr('role', 'listbox');
      resultsList.attr('aria-labelledby', `${elementId}Label`);

      // Ensure each result item is wrapped in a proper structure
      resultsList.find('.select2-result-label').each(function () {
        const parent = AJS.$(this).parent();
        if (!parent.attr('role')) {
          parent.attr('role', 'presentation');
        }
      });

      // Add aria-controls to the combobox if it exists
      if (combobox.length && resultsList.length) {
        combobox.attr('aria-controls', resultsList.attr('id'));
      }
    }
  });

  return selectElement;
}

export function openReportDialog(reportData = null, makeCopy = false) {
  const dialogTemplate = Handlebars.compile(reportFormHTML);
  const dateToday = new Date().toISOString().slice(0, 16);
  // Set template props based on whether we are editing or creating
  const dialogTemplateProps = !reportData
    ? {
        title: 'Create Report',
        buttonLabel: 'Submit Report',
        editMode: false,
        dateToday,
      }
    : makeCopy
      ? {
          title: 'Copy Report',
          buttonLabel: 'Submit Report',
          editMode: false,
        }
      : {
          title: 'Edit Report',
          buttonLabel: 'Update Report',
          editMode: true,
          reportId: reportData.id,
          deleteLabel: 'Delete Report',
          dateToday,
        };

  // Render dialog HTML and append to the body
  const dialogHtml = dialogTemplate(dialogTemplateProps);
  document.body.insertAdjacentHTML('beforeend', dialogHtml);

  const reportDialog = AJS.dialog2('#report-dialog');
  reportDialog.show();

  // Prevent the report modal from closing when Enter is pressed, except on actionable buttons (submit, cancel, delete).
  const dialog = document.querySelector('#report-dialog');
  dialog.addEventListener('keydown', (event) => {
    const submitButton = document.querySelector('#dialog-submit');
    const cancelButton = document.querySelector('#dialog-cancel');
    const deleteButton = document.querySelector('#dialog-delete');
    const activeElement = document.activeElement;
    if (
      event.key === 'Enter' &&
      activeElement !== submitButton &&
      activeElement !== cancelButton &&
      activeElement !== deleteButton
    ) {
      event.preventDefault();
    }
  });

  resetForm();

  const modalOverlay = document.querySelector('.aui-blanket');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  // Initialize the AUI selects - using the initialiseAndFixSelect2 for accessiblity issues
  const userIdSelect = initializeAndFixSelect2('userId');
  recipientOptions.forEach((option) => userIdSelect.append(option));
  userIdSelect.val('');

  const projectIdsSelect = initializeAndFixSelect2('projectIds');
  projectOptions.forEach((option) => projectIdsSelect.append(option));
  projectIdsSelect.val([]);

  const reminderDateCronSelect = initializeAndFixSelect2('reminderDateCron');
  reminderDateCronSelect.on('change', function (e) {
    const selectedOption = e.target.value;

    const reportFrequencyDateContainer = $('#report-frequency-date-container');

    switch (selectedOption) {
      case 'weekly':
      case 'fortnightly':
      case 'monthly':
      case 'specific':
        reportFrequencyDateContainer.css({ display: 'block' });
        $('#reminderDate').attr('required', true);
        $('#reminderDate').attr('aria-required', true);
        break;

      case 'instant':
      case '':
      default:
        reportFrequencyDateContainer.css({ display: 'none' });
        $('#reminderDate').attr('required', false);
        $('#reminderDate').attr('aria-required', false);
        break;
    }
  });
  reminderDateCronSelect.val('');

  const roleTypeIdSelect = initializeAndFixSelect2('roleTypeId');
  roleOptions.forEach((option) => roleTypeIdSelect.append(option));
  roleTypeIdSelect.val('');

  AJS.$('#edit-report').tooltip();
  AJS.$('#copy-report').tooltip();
  AJS.$('#delete-report').tooltip();

  // Populate form if reportData is provided
  if (reportData) {
    populateForm(reportData, makeCopy);

    // Check if delete dialog exists
    if (document.getElementById('dialog-delete')) {
      document
        .getElementById('dialog-delete')
        .addEventListener('click', function (event) {
          event.preventDefault();
          const reportId = this.getAttribute('data-delete-report-id');
          if (reportId) {
            const reportData = reports.find((r) => r.id === reportId);
            openDeleteReportDialog(reportData);
          }
        });
    }
  }

  // Cancel button handler
  document
    .getElementById('dialog-cancel')
    .addEventListener('click', function () {
      resetForm();
      reportDialog.hide();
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

      requiredFields.forEach((field) => {
        let fieldValue = field.value ? field.value.trim() : field.value;

        // For select elements, check if the value is empty or undefined
        if (
          field.tagName.toLowerCase() === 'select' &&
          (fieldValue === 'undefined' || fieldValue === '')
        ) {
          isValid = false;

          const errorMessage = document.createElement('div');
          errorMessage.classList.add('error', 'ltn-align-left');
          if (field.id === 'reminderDateCron') {
            errorMessage.textContent = 'Report Frequency is required';
          } else {
            errorMessage.textContent = `${camelToCapitalized(field.name) || 'This field'} is required`;
          }
          errorMessage.setAttribute('aria-live', 'polite');
          field.parentNode.appendChild(errorMessage);
        }

        // For other input fields
        if (field.tagName.toLowerCase() !== 'select' && !fieldValue) {
          isValid = false;

          // Add error message below the field
          const errorMessage = document.createElement('div');
          errorMessage.classList.add('error', 'ltn-align-left');
          errorMessage.textContent = `${camelToCapitalized(field.name) || 'This field'} is required`;
          errorMessage.setAttribute('aria-live', 'polite');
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

        switch (data.reminderDateCron) {
          case '':
          case 'instant':
            delete data.reminderDateCron;
            data.reminderDate = new Date().toISOString();
            break;

          case 'specific':
            delete data.reminderDateCron;
            data.reminderDate = new Date(data.reminderDate).toISOString();
            break;

          default:
            data.reminderDate = new Date(data.reminderDate).toISOString();
            break;
        }

        const createAnother = data.createAnother === 'on';
        delete data.createAnother;

        submitForm(data, reportData?.id);

        form.reset();

        AJS.$('#userId').auiSelect2('val', '');
        AJS.$('#projectIds').auiSelect2('val', []);
        AJS.$('#reminderDateCron').auiSelect2('val', '');
        AJS.$('#roleTypeId').auiSelect2('val', '');

        if (!createAnother) {
          reportDialog.hide();
        }
      } else {
        console.warn('Validation failed. Please complete all required fields.');
      }
    });
}

const deleteReport = (reportId) => {
  AP.context.getToken().then(function (token) {
    const decodedToken = jwtDecode(token);
    $.ajax({
      url: `/v1/clients/${decodedToken.payload.iss}/reports/${reportId}`,
      contentType: 'application/json; charset=utf-8',
      type: 'DELETE',
      beforeSend: function (request) {
        request.setRequestHeader('Authorization', 'JWT ' + token);
      },
      dataType: 'json',
    }).done(() => {
      const flag = AJS.flag({
        type: 'success',
        body: 'Report deleted successfully',
        close: 'auto',
        duration: 5000,
      });
      getReports();
    });
  });
};

const submitForm = (data, reportId) => {
  const method = reportId ? 'PATCH' : 'POST';
  AP.context.getToken().then(function (token) {
    const decodedToken = jwtDecode(token);
    const url = reportId
      ? `/v1/clients/${decodedToken.payload.iss}/reports/${reportId}`
      : `/v1/clients/${decodedToken.payload.iss}/reports`;
    $.ajax({
      url: url,
      contentType: 'application/json; charset=utf-8',
      type: method,
      beforeSend: function (request) {
        request.setRequestHeader('Authorization', 'JWT ' + token);
      },
      data: JSON.stringify({
        ...data,
        projectIds: data.projectIds.split(','),
      }),
      dataType: 'json',
    }).done(() => {
      const bodyMessage = reportId
        ? 'Report updated successfully'
        : 'Report submitted successfully';
      const flag = AJS.flag({
        type: 'success',
        body: bodyMessage,
        close: 'auto',
        duration: 5000,
      });
      getReports();
    });
  });
};

function attachReportIdClickHandler() {
  document
    .querySelectorAll('[data-report-id], [data-copy-report-id]')
    .forEach((element) => {
      element.addEventListener('click', async function () {
        scrollToTop();
        const reportId =
          this.getAttribute('data-report-id') ||
          this.getAttribute('data-copy-report-id');
        const reportData = reports.find((r) => r.id === reportId);
        if (this.hasAttribute('data-copy-report-id')) {
          const copyReportData = {
            ...reportData,
            id: '',
            userId: '',
            userLabel: '',
          };
          await openReportDialog(copyReportData, true);
        } else {
          await openReportDialog(reportData);
        }
      });
    });
}

export function openDeleteReportDialog(reportData) {
  const dialogTemplate = Handlebars.compile(deleteReportDialogHTML);

  // Render dialog HTML and append to the body
  const dialogHtml = dialogTemplate({
    reportTitle: reportData.emailSubject,
    reportDate: reportData.reminderDate,
    reportId: reportData.id,
  });
  document.body.insertAdjacentHTML('beforeend', dialogHtml);

  const dialog = AJS.dialog2('#delete-report-dialog');
  dialog.show();

  document
    .getElementById('delete-dialog-cancel')
    .addEventListener('click', function () {
      dialog.hide();
    });

  document
    .getElementById('delete-report-form')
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

      if (data.reportId) {
        deleteReport(data.reportId);
      }

      dialog.hide();
      if (document.getElementById('report-dialog')) {
        AJS.dialog2('#report-dialog').hide();
      }
    });
}

function attachDeleteReportIdClickHandler() {
  document.querySelectorAll('[data-delete-report-id]').forEach((element) => {
    element.addEventListener('click', async function () {
      scrollToTop();

      const reportId = this.getAttribute('data-delete-report-id');
      const reportData = reports.find((r) => r.id === reportId);
      await openDeleteReportDialog(reportData);
    });
  });
}

function updateReports(newReports) {
  const processedReports = newReports.map((r) => {
    let userLabel = '';
    let rolesLabel = '';

    const userObj = recipients.find((u) => u.id === r.userId);
    if (userObj) {
      userLabel = `${userObj.firstName} ${userObj.surname}`;
    }

    const roleObj = roles.find((rl) => rl.id === r.roleTypeId);
    if (roleObj) {
      rolesLabel = roleObj.name;
    }

    return { ...r, userLabel, rolesLabel };
  });
  reports = processedReports;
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
  const $container = $('#reports-container');
  if (reports.length === 0) {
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
    $container.empty();
    $container.append(`
      <table class='aui aui-table reports-table responsive-table'>
        <thead>
          <tr>
            <th data-label="Email Title">Email Title/Subject</th>
            <th data-label="Report Date">Report Date/Frequency</th>
            <th data-label="Role">Role</th>
            <th data-label="Project">Project(s)</th>
            <th data-label="Recipient">Recipient</th>
            <th data-label="Action" class='report-action-heading'>Action</th>
          </tr>
        </thead>
        <tbody id='reports-table'>
        </tbody>
      </table>
    `);

    const $tbody = $container.find('tbody');

    reports.forEach((report) => {
      let projectHtml = parseProjects(report.projectIds, 'ltn-project-label');
      $tbody.append(`
        <tr>
          <td class="report-title">${report.emailSubject}</td>
          <td class="report-frequency">${report.reminderDateCron ? report.reminderDateCron[0].toUpperCase() + report.reminderDateCron.substring(1) : new Date(report.reminderDate).toLocaleDateString('en-GB')}</td>
            <td class="report-role">
          ${report.rolesLabel ? `<label class='aui-label ltn-label ltn-role-label'>${report.rolesLabel}</label>` : ''}
          </td>
          <td class="report-projects">
            ${projectHtml}
          </td>
          <td class="report-recipients">
            <aui-avatar-group size='medium'>
              ${report.userLabel}
            </aui-avatar-group>
          </td>
          <td class="report-action">
            <button class="ltn-icon-btn" data-report-id='${report.id}' title='Edit Report' id='edit-report'>
              <img src='/images/edit-icon.svg' alt='edit report icon' />
            </button>
            <button class="ltn-icon-btn" data-copy-report-id='${report.id}' title='Copy Report' id='copy-report'>
              <img src='/images/copy-logo.svg' alt='copy report icon' />
            </button>
            <button class="ltn-icon-btn" data-delete-report-id='${report.id}' title='Delete Report' id='delete-report'>
              <img class="delete-icon" src='/images/delete-icon.svg' alt='delete report icon' />
            </button>
          </td>
        </tr>
      `);
    });

    attachReportIdClickHandler();
    attachDeleteReportIdClickHandler();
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

function makeEmptyOption() {
  const option = document.createElement('option');
  option.value = undefined;
  option.textContent = 'Choose an option...';
  return option;
}

async function initialiseArrays() {
  try {
    const token = await AP.context.getToken();
    const decodedToken = jwtDecode(token);

    roles = await fetchData(
      `/v1/clients/${decodedToken.payload.iss}/roles`,
      token,
    );
    const rolesOptionBuilder = (role) => {
      const option = document.createElement('option');
      option.value = role.id; 
      option.textContent = role.name;
      return option;
    };

    roleOptions.push(makeEmptyOption());

    roles.forEach((item) => {
      const option = rolesOptionBuilder(item);
      if (option instanceof HTMLElement) {
        roleOptions.push(option);
      } else {
        console.warn('Option builder did not return an HTMLElement:', option);
      }
    });

    recipients = await fetchData(
      `/v1/clients/${decodedToken.payload.iss}/users`,
      token,
    );
    const submitButton = document.getElementById('open-create-report-dialog');
    if (recipients.length > 0) {
      submitButton.disabled = false;
    } else {
      submitButton.disabled = true;
    }
    const recipientsOptionBuilder = (recipient) => {
      const option = document.createElement('option');
      option.value = recipient.id;
      option.textContent = `${recipient.firstName} ${recipient.surname}`;
      return option;
    };

    recipientOptions.push(makeEmptyOption());

    recipients.forEach((item) => {
      const option = recipientsOptionBuilder(item);
      if (option instanceof HTMLElement) {
        recipientOptions.push(option);
      } else {
        console.warn('Option builder did not return an HTMLElement:', option);
      }
    });

    const projects = await getProjects();

    const projectsOptionBuilder = (project) => {
      const option = document.createElement('option');
      option.value = project.key;
      option.textContent = project.key;
      return option;
    };

    projects.forEach((item) => {
      const option = projectsOptionBuilder(item);
      if (option instanceof HTMLElement) {
        projectOptions.push(option);
      } else {
        console.warn('Option builder did not return an HTMLElement:', option);
      }
    });

    getReports();
  } catch (error) {
    console.error('Error fetching data:', error);
  }
}

async function getProjects() {
  const response = await AP.request({
    url: '/rest/api/3/project',
    type: 'GET',
    contentType: 'application/json',
  });
  return JSON.parse(response.body);
}

document.addEventListener('DOMContentLoaded', async function () {
  
  const submitButton = document.getElementById('open-create-report-dialog');
  submitButton.disabled = true;

  await initialiseArrays();
  document
    .getElementById('open-create-report-dialog')
    .addEventListener('click', function () {
      openReportDialog();
    });
});

