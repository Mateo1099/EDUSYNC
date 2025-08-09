window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});

// Conectar el botón "Comenzar" a login.html
const startButton = document.querySelector('.start-button'); // Seleccionamos por clase
if (startButton) { // Verificamos si el botón existe en el DOM
    startButton.addEventListener('click', () => {
        window.location.href = 'login.html';
    });
}



// Puedes agregar JavaScript aquí si necesitas algo específico para la página de inicio de sesión.
// Por ejemplo, validación del formulario del lado del cliente.
// Por ahora, lo dejamos vacío.