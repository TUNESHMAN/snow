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

  const getRecipientDialogHtml = ({ title, buttonLabel, recipient = {} }) => `
  <section id="recipient-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
    <header class="aui-dialog2-header">
      <h2 class="aui-dialog2-header-main">${title}</h2>
    </header>
    <div class="aui-dialog2-content">
      <div style="display:flex; justify-content: center; margin-left:10px; margin-right:10px">
        <form id="recipientform" class="aui top-label" novalidate>
          <fieldset>
            <div class="field-group">
              <label for="jiraUserId">JIRA User ID</label>
              <input class="text full-width-field" type="text" id="jiraUserId" name="jiraUserId" value="${recipient.jiraUserId || ''}" required />
            </div>
            <div class="field-group">
              <label for="firstName">First Name</label>
              <input class="text full-width-field" type="text" id="firstName" name="firstName" value="${recipient.firstName || ''}" required />
            </div>
            <div class="field-group">
              <label for="surname">Surname</label>
              <input class="text full-width-field" type="text" id="surname" name="surname" value="${recipient.surname || ''}" required />
            </div>
            <div class="field-group">
              <label for="email">Email Address</label>
              <input class="text full-width-field" type="email" id="email" name="email" value="${recipient.email || ''}" required />
            </div>
            <div class="field-group">
              <label for="communicationPreferences">Content</label>
              <select id="communicationPreferences" name="communicationPreferences" multiple required></select>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top:2rem">
              <button id="dialog-cancel" class="aui-button">Cancel</button>
              <button id="dialog-submit" class="aui-button aui-button-primary" type="submit">${buttonLabel}</button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  </section>
`;


  document
    .getElementById('open-create-recipient-dialog')
    .addEventListener('click', function () {
      const dialogHtml = getRecipientDialogHtml({
        title: 'Create Recipient',
        buttonLabel: 'Create Recipient',
      });

    // document.body.insertAdjacentHTML('beforeend', dialogHtml);
    // const dialog = AJS.dialog2('#recipient-dialog');
    // dialog.show();
  
      // const htmlString = `
      //       <section id="recipient-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
      //         <header class="aui-dialog2-header">
      //           <h2 class="aui-dialog2-header-main">{{title}}</h2>
      //         </header>
      //         <div class="aui-dialog2-content">
      //           <div
      //             style='display:flex; justify-content: center; margin-left:10px margin-right:10px'
      //           >
      //             <form id='recipientform' class='aui top-label' novalidate>
      //               <fieldset>

      //                 <div class='field-group'>
      //                   <label for='jiraUserId'>
      //                     JIRA User ID
      //                     <span class='aui-icon icon-required'>
      //                       required
      //                     </span>
      //                   </label>
      //                   <input
      //                     class='text full-width-field'
      //                     type='text'
      //                     id='jiraUserId'
      //                     name='jiraUserId'
      //                     title='jiraUserId'
      //                     required
      //                   />
      //                 </div>

      //                 <div class='field-group'>
      //                   <label for='firstName'>
      //                     First Name
      //                     <span class='aui-icon icon-required'>
      //                       required
      //                     </span>
      //                   </label>
      //                   <input
      //                     class='text full-width-field'
      //                     type='text'
      //                     id='firstName'
      //                     name='firstName'
      //                     title='firstName'
      //                     required
      //                   />
      //                 </div>

      //                 <div class='field-group'>
      //                   <label for='surname'>
      //                     Surname
      //                     <span class='aui-icon icon-required'>
      //                       required
      //                     </span>
      //                   </label>
      //                   <input
      //                     class='text full-width-field'
      //                     type='text'
      //                     id='surname'
      //                     name='surname'
      //                     title='surname'
      //                     required
      //                   />
      //                 </div>

      //                 <div class='field-group'>
      //                   <label for='email'>
      //                     Email Address
      //                     <span class='aui-icon icon-required'>
      //                       required
      //                     </span>
      //                   </label>
      //                   <input
      //                     class='text full-width-field'
      //                     type='email'
      //                     id='email'
      //                     name='email'
      //                     title='email'
      //                     required
      //                   />
      //                 </div>

      //                 <div class='field-group'>
      //                   <label for='communicationPreferences'>
      //                     Content
      //                     <span class='aui-icon icon-required'>
      //                       required
      //                     </span>
      //                   </label>
      //                   <select id='communicationPreferences' name='communicationPreferences' multiple required></select>
      //                 </div>
                      
                      
      //                 <div style='display: flex; justify-content:space-between; margin-top:2rem'>
      //                   <div>
      //                     <div class='checkbox'>
      //                       <input type='checkbox' name='createAnother' id='createAnother' />
      //                       <label for='createAnother'>Create another</label>
      //                     </div>
      //                   </div>
      //                   <div>
      //                     <button id="dialog-cancel" class="aui-button">Cancel</button>
      //                     <button id="dialog-submit" class="aui-button aui-button-primary" type="submit">
      //                       {{buttonLabel}}
      //                     </button>
      //                   </div>
      //                 </div>
      //               </fieldset>
      //             </form>
      //           </div>
      //         </div>
      //       </section>
      //       `;

      const dialogTemplate = Handlebars.compile(htmlString);

      // const dialogHtml = dialogTemplate({
      //   title: 'Create Recipient',
      //   buttonLabel: 'Create Recipient',
      // });

      document.body.insertAdjacentHTML('beforeend', dialogHtml);

      const dialog = AJS.dialog2('#recipient-dialog');
      dialog.show();

      // Initialize the AUI selects
      AJS.$('#communicationPreferences').auiSelect2();

      populateSelectElement(
        'communicationPreferences',
        '',
        (content) => {
          const option = document.createElement('option');
          option.value = content;
          option.textContent = content;
          return option;
        },
        'Choose content...',
        [
          'High-level',
          'Detailed',
          'Formal',
          'Concise',
          'Bullet Points',
          'Paragraphs',
        ],
      );

      $('#dialog-cancel').click(() => {
        dialog.hide();
        document.getElementById('recipient-dialog').remove();
      });
      document
        .getElementById('recipientform')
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
            AJS.$('#userContent').auiSelect2();
            AJS.$('#communicationPreferences').auiSelect2();

            submitForm(data);

            if (!createAnother) {
              dialog.hide();
              document.getElementById('recipient-dialog').remove();
            }
          } else {
            console.warn(
              'Validation failed. Please complete all required fields.',
            );
          }
        });
    });

  let recipients = [];

  function updateRecipients(newRecipients) {
    recipients = newRecipients;
    renderRecipients();
  }

  // Update recipients
  $('#recipients-table').on(
    'click',
    '.recipient-action img[src="/images/edit-icon.svg"]',
    function (event) {
      const recipientRow = $(event.target).closest('tr');
      const recipient = {
        id: recipientRow.find('.delete-icon').attr('id'),
        firstName: recipientRow.find('.recipient-name').text().split(' ')[0],
        surname: recipientRow.find('.recipient-name').text().split(' ')[1],
        email: recipientRow.find('.recipient-email').text(),
        communicationPreferences: recipientRow
          .find('.recipient-content span')
          .map(function () {
            return $(this).text().toLowerCase(); // Get text and convert to lowercase for matching
          })
          .toArray(),
      };
      const dialogHtml = getRecipientDialogHtml({
        title: 'Edit Recipient',
        buttonLabel: 'Save Changes',
        recipient,
      });

    //   const htmlString = `
    //       <section id="recipient-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
    //         <header class="aui-dialog2-header">
    //           <h2 class="aui-dialog2-header-main">Edit Recipient</h2>
    //         </header>
    //         <div class="aui-dialog2-content">
    //           <div style="display:flex; justify-content: center; margin-left:10px; margin-right:10px">
    //             <form id="recipientform" class="aui top-label" novalidate>
    //               <fieldset>
    //                 <div class="field-group">
    //                   <label for="jiraUserId">JIRA User ID</label>
    //                   <input class="text full-width-field" type="text" id="jiraUserId" name="jiraUserId" value="${recipient.id}" required />
    //                 </div>
    //                 <div class="field-group">
    //                   <label for="firstName">First Name</label>
    //                   <input class="text full-width-field" type="text" id="firstName" name="firstName" value="${recipient.firstName}" required />
    //                 </div>
    //                 <div class="field-group">
    //                   <label for="surname">Surname</label>
    //                   <input class="text full-width-field" type="text" id="surname" name="surname" value="${recipient.surname}" required />
    //                 </div>
    //                 <div class="field-group">
    //                   <label for="email">Email Address</label>
    //                   <input class="text full-width-field" type="email" id="email" name="email" value="${recipient.email}" required />
    //                 </div>
    //                 <div class="field-group">
    //                   <label for="communicationPreferences">Content</label>
    //                   <select id="communicationPreferences" name="communicationPreferences" multiple required></select>
    //                 </div>
    //                 <div style="display: flex; justify-content: space-between; margin-top:2rem">
    //                   <button id="dialog-cancel" class="aui-button">Cancel</button>
    //                   <button id="dialog-submit" class="aui-button aui-button-primary" type="submit">Save Changes</button>
    //                 </div>
    //               </fieldset>
    //             </form>
    //           </div>
    //         </div>
    //       </section>
    // `;

      // Insert the dialog HTML into the DOM
      document.body.insertAdjacentHTML('beforeend', htmlString);

      const dialog = AJS.dialog2('#recipient-dialog');
      dialog.show();

      // Populate the communicationPreferences select element
      const contentOptions = [
        'High-level',
        'Detailed',
        'Formal',
        'Concise',
        'Bullet Points',
        'Paragraphs',
      ];

      // Populate the select element
      const selectElement = document.getElementById('communicationPreferences');
      contentOptions.forEach((optionText) => {
        const option = document.createElement('option');
        option.value = optionText.toLowerCase();
        option.textContent = optionText;
        selectElement.appendChild(option);
      });

      // Initialize AUI Select2
      AJS.$('#communicationPreferences').auiSelect2();

      // Pre-fill selected values
      AJS.$('#communicationPreferences')
        .val(recipient.communicationPreferences)
        .trigger('change');

      // Cancel button handler
      $('#dialog-cancel').click(() => {
        dialog.hide();
        document.getElementById('recipient-dialog').remove();
      });

      // Form submission handler for editing
      $('#recipientform').on('submit', function (event) {
        event.preventDefault();

        const formData = new FormData(this);
        const updatedRecipient = {};
        formData.forEach((value, key) => {
          if (key === 'communicationPreferences') {
            updatedRecipient[key] = updatedRecipient[key]
              ? [...updatedRecipient[key], value]
              : [value];
          } else {
            updatedRecipient[key] = value;
          }
        });

        // Submit the updated recipient to the server
        AP.context.getToken().then(function (token) {
          const decodedToken = jwtDecode(token);
          $.ajax({
            url: `/v1/clients/${decodedToken.payload.iss}/users/${recipient.id}`,
            contentType: 'application/json; charset=utf-8',
            type: 'PUT',
            beforeSend: function (request) {
              request.setRequestHeader('Authorization', 'JWT ' + token);
            },
            data: JSON.stringify(updatedRecipient),
            dataType: 'json',
          })
            .done(() => {
              getRecipients();
              dialog.hide();
              document.getElementById('recipient-dialog').remove();
            })
            .fail(() => {
              alert('Error: Could not update the recipient. Please try again.');
            });
        });
      });
    },
  );

  function renderRecipients() {
    const $table = $('#recipients-table');
    $table.empty();
    recipients.forEach((recipient) => {
      const communicationPreferences = recipient.communicationPreferences
        .map((c) => `<span>${c.charAt(0).toUpperCase() + c.slice(1)}</span>`)
        .join('');
      $table.append(`<tr>
        <td class="recipient-name">${recipient.firstName} ${recipient.surname}</td>
        <td class="recipient-email">${recipient.email}</td>
        <td class="recipient-content">${communicationPreferences}</td>
        <td class="recipient-action"><img src='/images/edit-icon.svg' alt='edit icon' /><img class="delete-icon" id="${recipient.id}" src='/images/delete-icon.svg' alt='delete icon' /></td>
        </tr>`);
    });
  }

  $('#recipients-table').on('click', '.delete-icon', (event) => {
    const recipientId = event.target.id;
    const recipientRow = $(event.target).closest('tr');
    const recipientName = recipientRow.find('.recipient-name').text();
    const deleteRecipientDialogHTML = ` 
    <section id="delete-recipient-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
      <header class="aui-dialog2-header">
        <h2 class="aui-dialog2-header-main">Delete Recipient</h2>
      </header>
      <div class="aui-dialog2-content">
        <div
          style='display:flex; justify-content: center; margin-left:10px margin-right:10px'
        >
          <form id='delete-recipient-form' class='aui top-label' novalidate>
            <input type='hidden' name='recipientId' value='{{recipientId}}' />
            <p>You are deleting <strong>a recipient</strong></p>
            <p>User</p>
            <p>{{recipient.firstName}} {{recipient.surname}}</p>
            <p>Date</p>
            <p>{{recipient.updated}}</p>
            <div style='display: flex; justify-content:space-between; margin-top:2rem'>
                <div>
                </div>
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

    // Render the delete confirmation dialog
    const deleteDialogTemplate = Handlebars.compile(deleteRecipientDialogHTML);
    const dialogHtml = deleteDialogTemplate({
      recipientId: recipientId,
      recipient: {
        firstName: recipientName.split(' ')[0],
        surname: recipientName.split(' ')[1],
      },
    });

    // Append the dialog to the body and display it
    $('body').append(dialogHtml);
    const dialog = AJS.dialog2('#delete-recipient-dialog');
    dialog.show();

    // Cancel button handler
    $('#delete-dialog-cancel').click(() => {
      dialog.hide();
      $('#delete-recipient-dialog').remove();
    });

    // Submit (delete) button handler
    // $('#delete-recipient-form').on('submit', (event) => {
    //   event.preventDefault();
    //   AP.context.getToken().then(
    //     (function (recipientId) {
    //       return function (token) {
    //         const decodedToken = jwtDecode(token);
    //         $.ajax({
    //           url: `/v1/clients/${decodedToken.payload.iss}/users/${recipientId}`,
    //           contentType: 'application/json; charset=utf-8',
    //           type: 'DELETE',
    //           beforeSend: function (request) {
    //             request.setRequestHeader('Authorization', 'JWT ' + token);
    //           },
    //           dataType: 'json',
    //         }).done(() => getRecipients()

    //         );
    //       };
    //     })(recipientId),
    //   );
    // });

    $('#delete-recipient-form').on('submit', (event) => {
      event.preventDefault();
      AP.context.getToken().then(
        (function (recipientId) {
          return function (token) {
            const decodedToken = jwtDecode(token);
            $.ajax({
              url: `/v1/clients/${decodedToken.payload.iss}/users/${recipientId}`,
              contentType: 'application/json; charset=utf-8',
              type: 'DELETE',
              beforeSend: function (request) {
                request.setRequestHeader('Authorization', 'JWT ' + token);
              },
              dataType: 'json',
            })
              .done(() => {
                getRecipients(); // Refresh the recipients list
                dialog.hide(); // Hide the dialog
                $('#delete-recipient-dialog').remove(); // Remove the dialog from the DOM
              })
              .fail(() => {
                const bodyMessage = recipientId;
                ('Could not delete the recipient. Please try again.');
                const flag = AJS.flag({
                  type: 'error',
                  body: bodyMessage,
                });
              });
          };
        })(recipientId),
      );
    });
  });

  function jwtDecode(t) {
    let token = {};
    token.raw = t;
    token.header = JSON.parse(window.atob(t.split('.')[0]));
    token.payload = JSON.parse(window.atob(t.split('.')[1]));

    return token;
  }

  const getRecipients = () => {
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      $.ajax({
        url: `/v1/clients/${decodedToken.payload.iss}/users`,
        contentType: 'application/json; charset=utf-8',
        type: 'GET',
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        dataType: 'json',
      }).done(function (data) {
        updateRecipients(data);
      });
    });
  };

  const submitForm = (data) => {
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      $.ajax({
        url: `/v1/clients/${decodedToken.payload.iss}/users`,
        contentType: 'application/json; charset=utf-8',
        type: 'POST',
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        data: JSON.stringify({
          firstName: data.firstName,
          surname: data.surname,
          email: data.email,
          jiraUserId: data.jiraUserId,
          communicationPreferences: data.communicationPreferences.split(','),
        }),
        dataType: 'json',
      }).done(() => {
        getRecipients();
      });
    });
  };

  getRecipients();
});
