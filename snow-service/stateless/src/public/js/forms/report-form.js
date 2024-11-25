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

document.addEventListener('DOMContentLoaded', function () {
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
});
