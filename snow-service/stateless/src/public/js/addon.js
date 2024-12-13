/* App frontend script */
document
  .getElementById('navigateToRecipients')
  .addEventListener('click', function (event) {
    event.preventDefault();
    AP.context.getContext((context) => {
      const addonKey = context.addonKey;
      AP.navigator.go('addonmodule', {
        addonKey,
        moduleKey: 'recipients-page-jira',
      });
    });
  });

document
  .getElementById('navigateToReports')
  .addEventListener('click', function (event) {
    event.preventDefault();
    AP.context.getContext((context) => {
      const addonKey = context.addonKey;
      AP.navigator.go('addonmodule', {
        addonKey,
        moduleKey: 'reports-page-jira',
      });
    });
  });

document
  .getElementById('navigateToRoles')
  .addEventListener('click', function (event) {
    event.preventDefault();
    AP.context.getContext((context) => {
      const addonKey = context.addonKey;
      AP.navigator.go('addonmodule', {
        addonKey,
        moduleKey: 'roles-page-jira',
      });
    });
  });

function scrollToTop() {
  document
    .getElementById('page')
    .scrollIntoView({ behavior: 'instant', block: 'start' });
}
