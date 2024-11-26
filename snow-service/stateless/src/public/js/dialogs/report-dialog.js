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
  ) {
    const selectElement = document.getElementById(selectElementId);

    if (!selectElement) {
      console.error(`No select element found with ID: ${selectElementId}`);
      return;
    }

    try {
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();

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
    .getElementById('open-create-report-dialog')
    .addEventListener('click', function () {
      const htmlString = `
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
                        <label for='recipients'>
                          Recipients
                          <span class='aui-icon icon-required'>
                            required
                          </span>
                        </label>
                        <select id='recipients' name='recipients' multiple required></select>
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
                            <label for='role'>
                              Role
                              <span class='aui-icon icon-required'>
                                required
                              </span>
                            </label>
                            <select id='role' name='role' required></select>
                          </div>
                        </div>
                        <div class='aui-item'>
                          <div class='field-group'>
                            <label for='frequency'>
                              Frequency
                              <span class='aui-icon icon-required'>
                                required
                              </span>
                            </label>
                            <select id='frequency' name='frequency' required>
                              <option value=''>Choose an option...</option>
                              <option value='bi-weekly'>Bi-weekly</option>
                              <option value='weekly'>Weekly</option>
                              <option value='fornightly'>Fornightly</option>
                            </select>
                          </div>
                        </div>
                      </div>
                      <div class='field-group'>
                        <label for='projects'>
                          Projects
                          <span class='aui-icon icon-required'>
                            required
                          </span>
                        </label>
                        <select id='projects' name='projects' multiple required></select>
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
            <script src='/js/forms/report-form.js'></script>
            `;

      const dialogTemplate = Handlebars.compile(htmlString);

      const dialogHtml = dialogTemplate({
        title: 'Create Report',
        buttonLabel: 'Create Report',
      });

      document.body.insertAdjacentHTML('beforeend', dialogHtml);

      const dialog = AJS.dialog2('#report-dialog');
      dialog.show();

      // Initialize the AUI selects
      AJS.$('#recipients').auiSelect2();
      AJS.$('#role').auiSelect2();
      AJS.$('#projects').auiSelect2();
      AJS.$('#frequency').auiSelect2();

      populateSelectElement(
        'recipients',
        'https://jsonplaceholder.typicode.com/users',
        (user) => {
          const option = document.createElement('option');
          option.value = user.id; // Set the value to user ID
          option.textContent = user.firstName; // Set the display text to user name
          return option;
        },
        'Choose recipients...',
      );

      populateSelectElement(
        'role',
        'https://jsonplaceholder.typicode.com/posts/',
        (post) => {
          const option = document.createElement('option');
          option.value = post.id; // Set the value to post ID
          option.textContent = post.title; // Set the display text to post title
          return option;
        },
        'Choose a role...',
      );

      populateSelectElement(
        'projects',
        'https://jsonplaceholder.typicode.com/albums',
        (album) => {
          const option = document.createElement('option');
          option.value = album.id; // Set the value to album ID
          option.textContent = album.title; // Set the display text to album title
          return option;
        },
        'Choose projects...',
      );

      // document
      //   .getElementById('dialog-submit')
      //   .addEventListener('click', function () {
      //     alert('Button Clicked!');
      //     dialog.hide();
      //     document.getElementById('report-dialog').remove(); // Clean up
      //   });

      document
        .getElementById('dialog-cancel')
        .addEventListener('click', function () {
          dialog.hide();
          document.getElementById('report-dialog').remove(); // Clean up
        });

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
              data[key] = value;
            });

            const createAnother = data.createAnother === 'on';
            delete data.createAnother;

            form.reset();

            AJS.$('#recipients').auiSelect2('val', '');
            AJS.$('#role').auiSelect2('val', '');
            AJS.$('#projects').auiSelect2('val', '');

            console.log(formData);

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
    });

  let reports = [];

  function updateReports(newReports) {
    reports = newReports;
    renderReports();
  }

  function parseProjects(items, className) {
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
        let projectHtml = parseProjects(report.projects, 'ltn-project-label');
        let recipientsHtml = parseRecipients(report.recipients);

        $table.append(`<tr>
          <td class="report-title">${report.emailTitleSubject}</td>
          <td class="report-frequency">${report.frequency}</td>
          <td class="report-role">
            <label class='aui-label ltn-label ltn-role-label'>  
              ${report.role}
            </label>
          </td>
          <td class="report-projects">
            <label class="aui-label ltn-label ltn-project-label">
              ${projectHtml}
            </label>
          </td>
          <td class="report-recipients">
            <aui-avatar-group size='medium'>
              ${recipientsHtml}
            </aui-avatar-group>
          </td>
          <td class="report-action">
            <img src='/images/edit-icon.svg' alt='edit icon' />
            <img class="delete-icon" src='/images/delete-icon.svg' alt='delete icon' />
          </td>`);
      });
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
