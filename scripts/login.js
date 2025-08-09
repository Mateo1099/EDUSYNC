document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('password');
    const togglePassword = document.querySelector('.toggle-password');
    const loginForm = document.getElementById('login-form'); // Seleccionamos el formulario

    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.querySelector('i').classList.toggle('fa-eye');
            this.querySelector('i').classList.toggle('fa-eye-slash');
        });
    }

    // Event listener para el envío del formulario de inicio de sesión
    loginForm.addEventListener('submit', function(event) {
        event.preventDefault(); // Evita la recarga de la página

        // Obtener valores del formulario
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Simulación de autenticación basada en el email para demostración
        // En un sistema real, esto se haría con una API backend
        if (email && password) {
            // Determinar el tipo de usuario basado en el dominio del email
            if (email.includes('admin') || email.includes('director')) {
                // Redirigir al dashboard de administrador
                window.location.href = 'DashboardAdmin.html';
            } else if (email.includes('padre') || email.includes('parent')) {
                // Redirigir al dashboard de padres
                window.location.href = 'DashboardPadres.html';
            } else {
                // Por defecto, redirigir al dashboard de alumnos
                window.location.href = 'DashboardAlumnos.html';
            }
        } else {
            alert('Por favor, completa todos los campos.');
        }
    });
});