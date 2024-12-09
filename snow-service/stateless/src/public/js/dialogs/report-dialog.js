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
              <label for='userId'>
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
              />
            </div>

            <div class='aui-group aui-group-split'>
              <div class='aui-item ltn-align-left'>
                <div class='field-group'>
                  <label for='reportFrequency'>
                    Report Frequency
                    <span class='aui-icon icon-required'>
                      required
                    </span>
                  </label>
                  <select id='reportFrequency' name='reportFrequency' required>
                    <option value=''>Choose an option...</option>
                    <option value='specific-one-time'>Specific/One time</option>
                    <option value='weekly'>Weekly</option>
                    <option value='fortnightly'>Fortnightly</option>
                    <option value='monthly'>Monthly</option>
                  </select>
                 </div>
              </div>
              <div class='aui-item' id='report-frequency-container' style='display:none;'>
                <div class='field-group'>
                  <label for='reminderDate'>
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
                  />
                  <div class="description ltn-align-left" id="instant-report-help">
                    <button class="aui-button aui-button-compact aui-button-primary" type="button" id="instant-report-btn">Instant Report</button>
                  </div>
                  <input type='hidden' name='reminderDateCron' id='reminderDateCron' />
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
                  <select id='projectIds' name='projectIds' multiple required></select>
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
  document.getElementById('reportform').reset();
}

function populateForm(data, makeCopy = false) {
  if (!data) {
    resetForm();
    return;
  }
  try {
    const inferredCron = inferFrequencyFromCron(data.reminderDateCron);
    AJS.$('#reportFrequency').val(inferredCron).trigger('change');

    const setValue = (selector, value) => {
      if (value) {
        document.querySelector(selector).value = value;
        AJS.$(selector).trigger('change');
      }
    };

    if (!makeCopy) {
      setValue('#emailSubject', data.emailSubject);
      setValue(
        '#reminderDate',
        data.reminderDate
          ? new Date(data.reminderDate).toISOString().slice(0, 16)
          : '',
      );
      setValue('#projectIds', data.projectIds);
      setValue('#reminderDateCron', data.reminderDateCron);
      setValue('#userId', data.userId);
      setValue('#roleTypeId', data.roleTypeId);
    } else {
      setValue(
        '#reminderDate',
        data.reminderDate
          ? new Date(data.reminderDate).toISOString().slice(0, 16)
          : '',
      );
      setValue('#projectIds', data.projectIds);
      setValue('#roleTypeId', data.roleTypeId);
    }
  } catch (e) {
    AJS.flag({
      type: 'error',
      body: `Problem loading report: ${e.message}`,
    });
  }
}

function inferFrequencyFromCron(cronString) {
  const cronRegex = /^(\d{1,2}) (\d{1,2}) (\?|\d{1,2}) \* (\?|\w{3}) \*$/;

  const match = cronString.match(cronRegex);
  if (!match) {
    if (cronString.trim() === '14 days') {
      return 'fortnightly'; // Special case for 14 days
    }
    if (cronString.trim() === '') {
      return 'specific-one-time';
    }
    AJS.flag({
      type: 'error',
      body: `Problem loading report: invalid cron ${cronString}`,
    });
  }

  const [, minutes, hours, dayOfMonth, dayOfWeek] = match;

  if (dayOfMonth !== '?' && dayOfWeek === '?') {
    return 'monthly'; // Day-of-Month specified
  } else if (dayOfWeek !== '?' && dayOfMonth === '?') {
    return 'weekly'; // Day-of-Week specified
  } else {
    AJS.flag({
      type: 'error',
      body: `Problem loading report: Cannot infer frequency from cron string '${cronString}'`,
    });
  }
}

function generateCron(date, frequency) {
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) {
    throw new Error('Invalid date format, ISO date required.');
  }

  const dayOfWeek = parsedDate.getUTCDay();
  const dayOfMonth = parsedDate.getUTCMonth();
  const hours = parsedDate.getUTCHours();
  const minutes = '0';

  const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  switch (frequency) {
    case 'weekly':
      return `${minutes} ${hours} ? * ${weekdays[dayOfWeek]} *`;

    case 'fortnightly':
      return `14 days`;

    case 'monthly':
      return `${minutes} ${hours} ${dayOfMonth} * ? *`;

    default:
      break;
  }
}

document.addEventListener('DOMContentLoaded', function () {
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
      console.error('Error fetching data:', error);
      return [];
    }
  }

  function openReportDialog(reportData = null, makeCopy = false) {
    const dialogTemplate = Handlebars.compile(reportFormHTML);
    const dateToday = new Date().toISOString().slice(0, 10);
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

    // Initialize the AUI selects
    AJS.$('#userId').auiSelect2();
    recipientOptions.forEach((option) => AJS.$('#userId').append(option));

    AJS.$('#projectIds').auiSelect2();
    projectOptions.forEach((option) => AJS.$('#projectIds').append(option));

    AJS.$('#reportFrequency').auiSelect2();

    AJS.$('#roleTypeId').auiSelect2();
    roleOptions.forEach((option) => AJS.$('#roleTypeId').append(option));

    AJS.$('#edit-report').tooltip();
    AJS.$('#copy-report').tooltip();
    AJS.$('#delete-report').tooltip();

    AJS.$('#reportFrequency').on('change', function (e) {
      const selectedOption = e.target.value;

      const reportFrequencyContainer = $('#report-frequency-container');
      const instantReportHelp = $('#instant-report-help');

      switch (selectedOption) {
        case 'specific-one-time':
          reportFrequencyContainer.css({ display: 'block' });
          instantReportHelp.css({ display: 'block' });
          break;

        case 'weekly':
          reportFrequencyContainer.css({ display: 'block' });
          instantReportHelp.css({ display: 'none' });
          break;

        case 'fortnightly':
          reportFrequencyContainer.css({ display: 'block' });
          instantReportHelp.css({ display: 'none' });
          break;

        case 'monthly':
          reportFrequencyContainer.css({ display: 'block' });
          instantReportHelp.css({ display: 'none' });
          break;

        default:
          break;
      }
    });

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

    // set date to now for instant report
    document
      .getElementById('instant-report-btn')
      .addEventListener('click', function (e) {
        const now = new Date();

        const formattedNow = new Date(
          now.getTime() - now.getTimezoneOffset() * 60000,
        )
          .toISOString()
          .slice(0, 16);
        $('#reminderDate').val(formattedNow);
      });

    // set date to now for instant report
    document
      .getElementById('instant-report-btn')
      .addEventListener('click', function (e) {
        const now = new Date();

        const formattedNow = new Date(
          now.getTime() - now.getTimezoneOffset() * 60000,
        )
          .toISOString()
          .slice(0, 16);
        $('#reminderDate').val(formattedNow);
      });

    // Cancel button handler
    document
      .getElementById('dialog-cancel')
      .addEventListener('click', function () {
        resetForm();
        document.getElementById('report-dialog').remove();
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

            // Add error message below the field
            const errorMessage = document.createElement('div');
            errorMessage.classList.add('error');
            errorMessage.textContent = `${camelToCapitalized(field.name) || 'This field'} is required`;
            field.parentNode.appendChild(errorMessage);
          }

          // For other input fields
          if (field.tagName.toLowerCase() !== 'select' && !fieldValue) {
            isValid = false;

            // Add error message below the field
            const errorMessage = document.createElement('div');
            errorMessage.classList.add('error', 'ltn-align-left');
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

          // convert the date from datetime-local to ISO so it satisfies the BE schema
          data.reminderDate = new Date(data.reminderDate).toISOString();

          switch (data.reportFrequency) {
            case 'weekly':
              data.reminderDateCron = generateCron(data.reminderDate, 'weekly');
              break;

            case 'fortnightly':
              data.reminderDateCron = generateCron(
                data.reminderDate,
                'fortnightly',
              );
              break;

            case 'monthly':
              data.reminderDateCron = generateCron(
                data.reminderDate,
                'monthly',
              );
              break;

            default:
              break;
          }

          if (
            data.reportFrequency === 'instant' ||
            data.reportFrequency === 'specific-one-time'
          ) {
            data.reportFrequency = '';
          }

          if (data.reminderDate) {
            data.reminderDate = new Date(data.reminderDate).toISOString();
          }

          const createAnother = data.createAnother === 'on';
          delete data.createAnother;
          delete data.reportFrequency;

          submitForm(data, reportData?.id);

          form.reset();

          AJS.$('#userId').auiSelect2('val', '');
          AJS.$('#projectIds').auiSelect2('val', []);
          AJS.$('#reportFrequency').auiSelect2('val', '');
          AJS.$('#roleTypeId').auiSelect2('val', '');

          if (!createAnother) {
            reportDialog.hide();
            document.getElementById('report-dialog').remove();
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
    .addEventListener('click', function () {
      openReportDialog();
    });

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
              emailSubject: '',
            };
            await openReportDialog(copyReportData, true);
          } else {
            await openReportDialog(reportData);
          }
        });
      });
  }

  function openDeleteReportDialog(reportData) {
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
        document.getElementById('delete-report-dialog').remove(); // Clean up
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
        document.getElementById('delete-report-dialog').remove();
        AJS.dialog2('#report-dialog').hide();
        document.getElementById('report-dialog').remove();
      });
  }

  function attachDeleteReportIdClickHandler() {
    document.querySelectorAll('[data-delete-report-id]').forEach((element) => {
      element.addEventListener('click', async function () {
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
        <table class='aui aui-table reports-table'>
          <thead>
            <tr>
              <th>Email Title/Subject</th>
              <th>Report Date/Frequency</th>
              <th>Role</th>
              <th>Project(s)</th>
              <th>Recipient</th>
              <th class='report-action-heading'>Action</th>
            </tr>
          </thead>
          <tbody id='reports-table'>
          </tbody>
        </table>
      `);

      const $tbody = $container.find('tbody');

      reports.forEach((report) => {
        let projectHtml = parseProjects(report.projectIds, 'ltn-project-label');
        // let recipientsHtml = parseRecipients(report.userId);

        $tbody.append(`
          <tr>
            <td class="report-title">${report.emailSubject}</td>
            <td class="report-frequency">${new Date(report.reminderDate).toLocaleDateString('en-GB')}</td>
            <td class="report-role">
              <label class='aui-label ltn-label ltn-role-label'>  
                ${report.rolesLabel}
              </label>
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
        option.value = role.id; // Set the value to post ID
        option.textContent = role.name; // Set the display text to post title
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

      projects = await getProjects();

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

  const getProjects = async () => {
    const token = await AP.context.getToken();
    const decodedToken = jwtDecode(token);

    const projects = await fetchData(
      `/v1/clients/${decodedToken.payload.iss}/projects`,
      token,
    );
    return projects;
  };
  initialiseArrays();
});
