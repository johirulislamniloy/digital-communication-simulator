// Warns the user if the script files are missing, for example when
// index.html is opened from inside the ZIP without extracting it.
(function () {
  if (document.documentElement.dataset.ready) return; // everything loaded

  const show = () => {
    document.getElementById('error').textContent =
      'Some files are missing. Extract the whole ZIP, then open index.html.';
  };
  show();
  document.getElementById('form').addEventListener('submit', (event) => {
    event.preventDefault();
    show();
  });
}());
