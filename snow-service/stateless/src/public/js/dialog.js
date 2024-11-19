// Shows the dialog when the "Show dialog" button is clicked
AJS.$('#open-create-report-dialog').on('click', function (e) {
  e.preventDefault();
  AJS.dialog2('#create-report-dialog').show();
});

// Hides the dialog
AJS.$('#close-dialog-button').on('click', function (e) {
  e.preventDefault();
  AJS.dialog2('#create-report-dialog').hide();
});
