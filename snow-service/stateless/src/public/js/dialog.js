document.addEventListener('DOMContentLoaded', function () {
  document
    .getElementById('open-create-report-dialog')
    .addEventListener('click', function () {
      const htmlString = `
            <section id="my-dialog" role="dialog" class="aui-dialog2 aui-dialog2-medium" aria-hidden="true">
              <header class="aui-dialog2-header">
                <h2 class="aui-dialog2-header-main">{{title}}</h2>
              </header>
              <div class="aui-dialog2-content">
                {{content}}
              </div>
              <footer class="aui-dialog2-footer">
                <div class="aui-dialog2-footer-actions">
                  <button id="dialog-cancel" class="aui-button">Cancel</button>
                  <button id="dialog-submit" class="aui-button aui-button-primary">{{buttonLabel}}</button>
                </div>
              </footer>
            </section>
            `;

      const dialogTemplate = Handlebars.compile(htmlString);

      const dialogHtml = dialogTemplate({
        title: 'Create Report',
        buttonLabel: 'Create Report',
        content: 'This is the form for creating data.',
      });

      document.body.insertAdjacentHTML('beforeend', dialogHtml);

      const dialog = AJS.dialog2('#my-dialog');
      dialog.show();

      document
        .getElementById('dialog-submit')
        .addEventListener('click', function () {
          alert('Button Clicked!');
          dialog.hide();
          document.getElementById('my-dialog').remove(); // Clean up
        });

      document
        .getElementById('dialog-cancel')
        .addEventListener('click', function () {
          dialog.hide();
          document.getElementById('my-dialog').remove(); // Clean up
        });
    });
});
