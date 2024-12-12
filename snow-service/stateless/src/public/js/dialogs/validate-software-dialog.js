const enterSoftwareKeyDialogHTML = ` 
  <section id="software-key-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true" data-aui-remove-on-hide="true">
    <header class="aui-dialog2-header">
      <h2 class="aui-dialog2-header-main">Input software key</h2>
    </header>
    <div class="aui-dialog2-content">
      <div
        class="ltn-dialog-container"
      >
        <form id='software-key-form' class='aui top-label' style='flex: 1' novalidate>
          <div class="ltn-software-key">
            <label for="software-key" class="ltn-software-label">Software key</label>
            <input type="text" id="software-key" name="software-key" class="text full-width-field" required>
          </div>
          <div class="ltn-software-btn-grp">
              <button id="software-key-cancel" class="aui-button">Cancel</button>
              <button id="software-key-submit" class="aui-button aui-button-primary" type="submit">
                Submit
              </button>
          </div>
        </form>
      </div>
    </div>
  </section>
`;

document.addEventListener('DOMContentLoaded', () => {
  function openSoftwareKeyDialog() {
    const dialogTemplate = Handlebars.compile(enterSoftwareKeyDialogHTML);
    const dialogHtml = dialogTemplate();

    document.body.insertAdjacentHTML('beforeend', dialogHtml);

    const dialog = AJS.dialog2('#software-key-dialog');
    dialog.show();

    const form = document.getElementById('software-key-form');
    const softwareKeyInput = document.getElementById('software-key');
    const submitButton = document.getElementById('software-key-submit');
    const updateSubmitButtonState = () => {
      submitButton.disabled = softwareKeyInput.value.length === 0;
    };

    updateSubmitButtonState();
    softwareKeyInput.addEventListener('input', updateSubmitButtonState);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const softwareKey = softwareKeyInput.value;
      form.reset();
      submitSoftwareKey(softwareKey, dialog, form);
      updateSubmitButtonState();
    });

    document
      .getElementById('software-key-cancel')
      .addEventListener('click', () => {
        form.reset();
        dialog.hide();
        dialog.remove();
      });
  }

  function jwtDecode(t) {
    let token = {};
    token.raw = t;
    token.header = JSON.parse(window.atob(t.split('.')[0]));
    token.payload = JSON.parse(window.atob(t.split('.')[1]));

    return token;
  }

  function submitSoftwareKey(softwareKey, dialog, form) {
    AP.context.getToken().then((token) => {
      const decodedToken = jwtDecode(token);
      const url = `/v1/clients/${decodedToken.payload.iss}`;
      $.ajax({
        url: url,
        contentType: 'application/json',
        type: 'PATCH',
        beforeSend: (request) => {
          request.setRequestHeader('Authorization', 'JWT ' + token);
        },
        data: JSON.stringify({
          softwareKey: softwareKey,
        }),
        dataType: 'json',
      })
        .done(() => {
          AP.navigator.reload();
        })
        .fail(() => {
          form.reset();
          AJS.$('#software-key').focus();
          AJS.flag({
            type: 'error',
            body: 'Failed to validate software key',
            close: 'auto',
            duration: 5000,
          });
        });
    });
  }
  document
    .getElementById('open-software-key-dialog')
    .addEventListener('click', openSoftwareKeyDialog);
});
