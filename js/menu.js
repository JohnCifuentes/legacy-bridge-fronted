document.addEventListener("DOMContentLoaded", () => {
  fetch("./components/menu.html")
    .then(response => response.text())
    .then(html => {
      document.getElementById("menu-container").innerHTML = html;
    })
    .catch(error => console.error("Error cargando el menú:", error));
});
