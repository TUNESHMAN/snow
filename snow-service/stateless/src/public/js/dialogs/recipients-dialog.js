let recipients = [];

const recipientFormHTML = `
  <section id="recipient-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
    <header class="aui-dialog2-header">
      <h2 class="aui-dialog2-header-main">{{title}}</h2>
    </header>
    <div class="aui-dialog2-content">
      <div
        style='display:flex; justify-content: center; margin-left:10px margin-right:10px'
      >
        <form style="width:100%" id='recipientform' class='aui top-label' novalidate>
          <fieldset>
            <div class='field-group'>
              <label for='jiraUserId'>
               User ID
                <span class='aui-icon icon-required'>
                  required
                </span>
              </label>
              <input  class='text full-width-field'
              type='text' id='jiraUserId' name='jiraUserId'  {{#if editMode}}disabled{{/if}}></input>
            </div>
            <div class='field-group'>
              <label for='email'>
                Email
                <span class='aui-icon icon-required'>
                  required
                </span>
              </label>
              <input
                class='text full-width-field'
                type='text'
                id='email'
                name='email'
                {{#if editMode}}disabled{{/if}}
                title='email'
                required
              />
            </div>

            <div class='field-group'>
            <label for='firstName'>
              First Name
              <span class='aui-icon icon-required'>
                required
              </span>
            </label>
            <input
              class='text full-width-field'
              type='text'
              id='firstName'
              name='firstName'
              {{#if editMode}}disabled{{/if}}
              title='firstName'
              required
            />
          </div>

          <div class='field-group'>
          <label for='surname'>
            Surname
            <span class='aui-icon icon-required'>
              required
            </span>
          </label>
          <input
            class='text full-width-field'
            type='text'
            id='surname'
            name='surname'
            {{#if editMode}}disabled{{/if}}
            title='surname'
            required
          />
        </div>
        <div class="field-group">
        <label for="communicationPreferences">Communication Preferences</label>
        <select id="communicationPreferences" name="communicationPreferences" multiple required>
        <option value=''>Choose an option...</option>
        <option value='high-level'>High-level</option>
        <option value= 'detailed'>Detailed</option>
        <option value='formal'>Formal</option>
        <option value='concise'>Concise</option>
        <option value='bullet points'>Bullet Points</option>
        <option value='paragraphs'>Paragraphs</option>
        </select>
      </div>

     <div style='display: flex; justify-content:space-between; margin-top:2rem'>
              <div>
                {{#if editMode}}
                <div id="delete-recipient-container">
                  <button id="dialog-delete" data-delete-recipient-id="{{recipientId}}" class="aui-button aui-button-danger" type="button">{{deleteLabel}}</button>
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
    </div>
  </section>
  <script src='/js/forms/recipient-form.js'></script>
`;

const deleteRecipientDialogHTML = `<section id="delete-recipient-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
<header class="aui-dialog2-header">
  <h2 class="aui-dialog2-header-main">Delete Recipient</h2>
</header>
<div class="aui-dialog2-content">
  <div
    class="ltn-dialog-container"
  >
    <form id='delete-recipient-form' class='aui top-label' style='flex: 1' novalidate>
      <input type='hidden' name='recipientId' value='{{recipientId}}' />
      <p class='ltn-delete-p'>You are deleting <strong>a recipient</strong></p>
      <small class='ltn-small'>User</small>
      <p class='ltn-delete-p'>{{recipientName}}</p>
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
  document.getElementById('jiraUserId').value = data.jiraUserId || '';
  document.getElementById('jiraUserId').disabled = true;
  document.getElementById('firstName').value = data.firstName || '';
  document.getElementById('firstName').disabled = true;
  document.getElementById('surname').value = data.surname || '';
  document.getElementById('surname').disabled = true;
  document.getElementById('email').value = data.email || '';
  document.getElementById('email').disabled = true;

  AJS.$('#communicationPreferences')
    .val(data.communicationPreferences)
    .trigger('change');
}
 function openRecipientDialog(recipientData = null) {
  const dialogTemplate = Handlebars.compile(recipientFormHTML);

  const dialogTemplateProps = recipientData
    ? {
        title: 'Edit Recipient',
        buttonLabel: 'Update Recipient',
        editMode: true,
        recipientId: recipientData.id,
        deleteLabel: 'Delete Recipient',
      }
    : {
        title: 'Create Recipient',
        buttonLabel: 'Submit Recipient',
        editMode: false,
      };

  const dialogHtml = dialogTemplate(dialogTemplateProps);
  document.body.insertAdjacentHTML('beforeend', dialogHtml);

  const recipientDialog = AJS.dialog2('#recipient-dialog');
  recipientDialog.show();

  AJS.$('#communicationPreferences').auiSelect2();

  if (recipientData) {
    populateForm(recipientData);
    document.getElementById('jiraUserId').disabled = true;
    document.getElementById('firstName').disabled = true;
    document.getElementById('surname').disabled = true;
    document.getElementById('email').disabled = true;

    document
      .getElementById('dialog-delete')
      .addEventListener('click', function (event) {
        event.preventDefault();
        const recipientId = this.getAttribute('data-delete-recipient-id');
        if (recipientId) {
          const recipientData = recipients.find((r) => r.id === recipientId);
          openDeleteRecipientDialog(recipientData);
        }
      });
  } else {
    document.getElementById('jiraUserId').disabled = false;
    document.getElementById('firstName').disabled = false;
    document.getElementById('surname').disabled = false;
    document.getElementById('email').disabled = false;
  }

  document
    .getElementById('dialog-cancel')
    .addEventListener('click', function () {
      recipientDialog.hide();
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

      // Email validation
      const emailField = document.getElementById('email');
      const email = emailField.value.trim();
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

      if (email && !emailRegex.test(email)) {
        isValid = false;
        const emailError = document.createElement('div');
        emailError.classList.add('error');
        emailError.textContent = 'Please enter a valid email address';
        emailField.parentNode.appendChild(emailError);
      }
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

        submitForm(data, recipientData?.id);

        form.reset();

        if (!createAnother) {
          recipientDialog.hide();
          document.getElementById('recipient-dialog').remove();
        }
      } else {
        console.warn(
          'Validation failed. Please complete all required fields.',
        );
      }
    });
}

document.addEventListener('DOMContentLoaded', async function () {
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
   function openRecipientDialog(recipientData = null) {
    const dialogTemplate = Handlebars.compile(recipientFormHTML);

    const dialogTemplateProps = recipientData
      ? {
          title: 'Edit Recipient',
          buttonLabel: 'Update Recipient',
          editMode: true,
          recipientId: recipientData.id,
          deleteLabel: 'Delete Recipient',
        }
      : {
          title: 'Create Recipient',
          buttonLabel: 'Submit Recipient',
          editMode: false,
        };

    const dialogHtml = dialogTemplate(dialogTemplateProps);
    document.body.insertAdjacentHTML('beforeend', dialogHtml);

    const recipientDialog = AJS.dialog2('#recipient-dialog');
    recipientDialog.show();

    AJS.$('#communicationPreferences').auiSelect2();

    if (recipientData) {
      populateForm(recipientData);
      document.getElementById('jiraUserId').disabled = true;
      document.getElementById('firstName').disabled = true;
      document.getElementById('surname').disabled = true;
      document.getElementById('email').disabled = true;

      document
        .getElementById('dialog-delete')
        .addEventListener('click', function (event) {
          event.preventDefault();
          const recipientId = this.getAttribute('data-delete-recipient-id');
          if (recipientId) {
            const recipientData = recipients.find((r) => r.id === recipientId);
            openDeleteRecipientDialog(recipientData);
          }
        });
    } else {
      document.getElementById('jiraUserId').disabled = false;
      document.getElementById('firstName').disabled = false;
      document.getElementById('surname').disabled = false;
      document.getElementById('email').disabled = false;
    }

    document
      .getElementById('dialog-cancel')
      .addEventListener('click', function () {
        recipientDialog.hide();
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

        // Email validation
        const emailField = document.getElementById('email');
        const email = emailField.value.trim();
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        if (email && !emailRegex.test(email)) {
          isValid = false;
          const emailError = document.createElement('div');
          emailError.classList.add('error');
          emailError.textContent = 'Please enter a valid email address';
          emailField.parentNode.appendChild(emailError);
        }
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

          submitForm(data, recipientData?.id);

          form.reset();

          if (!createAnother) {
            recipientDialog.hide();
            document.getElementById('recipient-dialog').remove();
          }
        } else {
          console.warn(
            'Validation failed. Please complete all required fields.',
          );
        }
      });
  }
  

  document
    .getElementById('open-create-recipient-dialog')
    .addEventListener('click', async function () {
      await openRecipientDialog();
    });

  const deleteRecipient = (recipientId) => {
    {
      AP.context.getToken().then((token) => {
        const decodedToken = jwtDecode(token);
        $.ajax({
          url: `/v1/clients/${decodedToken.payload.iss}/users/${recipientId}`,
          contentType: 'application/json; charset=utf-8',
          type: 'DELETE',
          beforeSend: function (request) {
            request.setRequestHeader('Authorization', 'JWT ' + token);
          },
          dataType: 'json',
        }).done(() => {
          const flag = AJS.flag({
            type: 'success',
            body: 'Recipient deleted successfully',
            close: 'auto',
            duration: 5000,
          });
         
          const recipientDialog = AJS.dialog2('#recipient-dialog');
          if (recipientDialog) {
            recipientDialog.hide();
          }
          document.getElementById('recipient-dialog').remove();
          getRecipients();
        });
      });
    }
  };

  const submitForm = (data, recipientId) => {
    const method = recipientId ? 'PATCH' : 'POST';
    AP.context.getToken().then(function (token) {
      const decodedToken = jwtDecode(token);
      const url = recipientId
        ? `/v1/clients/${decodedToken.payload.iss}/users/${recipientId}`
        : `/v1/clients/${decodedToken.payload.iss}/users`;
      $.ajax({
        url: url,
        contentType: 'application/json; charset=utf-8',
        type: method,
        beforeSend: function (request) {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        data: JSON.stringify({
          ...data,
          communicationPreferences: data.communicationPreferences.split(','),
        }),
        dataType: 'json',
      }).done(() => {
        const bodyMessage = recipientId
          ? 'Recipient updated successfully'
          : 'Recipient submitted successfully';
        const flag = AJS.flag({
          type: 'success',
          body: bodyMessage,
          close: 'auto',
          duration: 5000,
        });
        getRecipients();
      });
    });
  };

  function attachRecipientIdClickHandler() {
    document.querySelectorAll('[data-recipient-id]').forEach((element) => {
      element.addEventListener('click', async function () {
        const recipientId = this.getAttribute('data-recipient-id');
        const recipientData = recipients.find((r) => r.id === recipientId);
        await openRecipientDialog(recipientData);
      });
    });
  }

  function openDeleteRecipientDialog(recipientData) {
    const dialogTemplate = Handlebars.compile(deleteRecipientDialogHTML);

    // Render dialog HTML and append to the body
    const dialogHtml = dialogTemplate({
      recipientName: recipientData.firstName + ' ' + recipientData.surname,
      recipientDate: recipientData.updated,
      recipientId: recipientData.id,
    });
    document.body.insertAdjacentHTML('beforeend', dialogHtml);

    const dialog = AJS.dialog2('#delete-recipient-dialog');
    dialog.show();

    document
      .getElementById('delete-dialog-cancel')
      .addEventListener('click', function () {
        dialog.hide();
        document.getElementById('delete-recipient-dialog').remove(); // Clean up
      });

    document
      .getElementById('delete-recipient-form')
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

        if (data.recipientId) {
          deleteRecipient(data.recipientId);
        }

        dialog.hide();
        document.getElementById('delete-recipient-dialog').remove();
      });
  }

  function attachDeleteRecipientIdClickHandler() {
    document
      .querySelectorAll('[data-delete-recipient-id]')
      .forEach((element) => {
        element.addEventListener('click', async function () {
          const recipientId = this.getAttribute('data-delete-recipient-id');
          const recipientData = recipients.find((r) => r.id === recipientId);
          await openDeleteRecipientDialog(recipientData);
        });
      });
  }

  function updateRecipients(newRecipients) {
    const processedRecipients = newRecipients.map((r) => {
      let userLabel = '';

      const userObj = recipients.find((u) => u.id === r.userId);
      if (userObj) {
        userLabel = `${userObj.firstName} ${userObj.surname}`;
      }

      return { ...r, userLabel };
    });
    recipients = processedRecipients;
    renderRecipients();
  }

  function parseCommunicationPreferences(items, className) {
    if (!items || items.length === 0) return '';
    return items
      .map(
        (item) => `
            <label class='aui-label ltn-label ${className}'>
              ${item === 'bullet points' ? 'Bullet Points' : item === 'paragraphs' ? 'Paragraphs' : item === 'high-level' ? 'High-level' : item === 'detailed' ? 'Detailed' : item === 'formal' ? 'Formal' : item === 'concise' ? 'Concise' : ''} 
            </label>
          `,
      )
      .join('');
  }

  function renderRecipients() {
    const $container = $('#recipients-container');
    if (recipients.length === 0) {
      $container.empty();
      $container.append(`
          <div class='no-recipient'>
            <img
              src='/images/no-reports-logo.svg'
              alt='logo showing there are no recipients to display'
            />
            <h3>No recipients available!</h3>
            <p>
              Create a recipient to get started.
            </p>
          </div>
          `);
    } else {
      $container.empty();
      $container.append(`
        <table class="aui aui-table recipients-table">
          <thead>
            <tr>
              <th>User Name</th>
              <th>Email Address</th>
              <th>Communication Preferences</th>
              <th class="recipient-action-heading">Action</th>
            </tr>
          </thead>
          <tbody id="recipients-table">
          </tbody>
        </table>
        `);

      const $tbody = $container.find('tbody');
      recipients.forEach((recipient) => {
        let communicationPreferences = parseCommunicationPreferences(
          recipient.communicationPreferences,
          'ltn-project-label',
        );
        $tbody.append(`
          <tr>
            <td class="recipient-name">${recipient.firstName} ${recipient.surname}</td>
            <td class="recipient-email">${recipient.email}</td>
            <td class="recipient-content">${communicationPreferences}</td>
            <td class="report-action">
            <button class="ltn-icon-btn" data-recipient-id='${recipient.id}'>
              <img src='/images/edit-icon.svg' alt='edit icon' />
            </button>
            <button class="ltn-icon-btn" data-delete-recipient-id='${recipient.id}'>
              <img class="delete-icon" src='/images/delete-icon.svg' alt='delete icon' />
            </button>
          </td>
            </tr>`);
      });
      attachRecipientIdClickHandler();
      attachDeleteRecipientIdClickHandler();
    }
  }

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

  function makeEmptyOption() {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'Choose an option...';
    return option;
  }

  async function initialiseArrays() {
    try {
      const token = await AP.context.getToken();
      const decodedToken = jwtDecode(token);

      getRecipients();
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  await initialiseArrays();
});

module.exports = {openRecipientDialog}