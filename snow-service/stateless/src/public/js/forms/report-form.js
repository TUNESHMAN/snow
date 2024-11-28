document
  .getElementById('reportform')
  .addEventListener('submit', function (event) {
    event.preventDefault(); // Prevent default form submission

    const form = this;
    const requiredFields = form.querySelectorAll('[required]');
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
        errorMessage.textContent = `${field.name || 'This field'} is required`;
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

      // Until recipients work is done remove it from payload
      delete data.recipients;

      submitForm(data);

      if (createAnother) {
        form.reset();

        AJS.$('#recipients').auiSelect2('val', '');
        AJS.$('#role').auiSelect2('val', '');
        AJS.$('#projects').auiSelect2('val', '');

        form.querySelector('input, select, textarea').focus();
      } else {
        alert('submitted - closing');
        console.log('Form submission complete.');
      }
    } else {
      console.warn('Validation failed. Please complete all required fields.');
    }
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
      getRoles();
    });
  });
};
