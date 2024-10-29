const button = document.getElementById('addUsers');

button?.addEventListener('button-click', (event) => {
  console.log(event.detail.message);
});
