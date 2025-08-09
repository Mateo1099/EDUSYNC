document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('password');
    const togglePassword = document.querySelector('.toggle-password');
    const registroForm = document.getElementById('registro-form');
    const nombreInput = document.getElementById('nombre');
    const emailInput = document.getElementById('email');
    const telefonoInput = document.getElementById('telefono');
    const passwordErrorContainer = document.createElement('div'); // Creamos un contenedor para el error de contraseña
    passwordErrorContainer.className = 'error-message';
    passwordInput.parentNode.insertBefore(passwordErrorContainer, passwordInput.nextSibling);

    // Mostrar/ocultar contraseña
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.querySelector('i').classList.toggle('fa-eye');
            this.querySelector('i').classList.toggle('fa-eye-slash');
        });
    }

    // Validación del formulario del lado del cliente
    if (registroForm) {
        registroForm.addEventListener('submit', function(event) {
            event.preventDefault(); // Evitamos el envío real por ahora

            let isValid = true;

            // Validación del nombre (no vacío)
            if (nombreInput.value.trim() === '') {
                mostrarError(nombreInput, 'Por favor, ingresa tu nombre completo.');
                isValid = false;
            } else {
                limpiarError(nombreInput);
            }

            // Validación del email (formato básico)
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailInput.value)) {
                mostrarError(emailInput, 'Por favor, ingresa un correo electrónico válido.');
                isValid = false;
            } else {
                limpiarError(emailInput);
            }

            // Validación del teléfono (formato básico - solo números)
            const telefonoRegex = /^[0-9]+$/;
            if (!telefonoRegex.test(telefonoInput.value)) {
                mostrarError(telefonoInput, 'Por favor, ingresa un número de teléfono válido (solo números).');
                isValid = false;
            } else {
                limpiarError(telefonoInput);
            }

            // Validación de la contraseña
            const passwordValue = passwordInput.value;
            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&\/+-])[A-Za-z\d@$!%*?&\/+-]{8,}$/;// Al menos 8 caracteres, al menos una letra mayúscula, una letra minúscula, un número y un símbolo
            if (!passwordRegex.test(passwordValue)) {
                passwordErrorContainer.textContent = 'La contraseña debe tener al menos 8 caracteres y combinar letras mayúsculas y minúsculas, números y símbolos.';
                passwordInput.classList.add('error');
                isValid = false;
            } else {
                passwordErrorContainer.textContent = ''; // Limpiamos el mensaje de error
                passwordInput.classList.remove('error');
            }

            if (!document.getElementById('terminos').checked) {
                alert('Debes aceptar los términos y condiciones.');
                isValid = false;
            }

            if (isValid) {
                alert('Registro exitoso. Ahora puedes iniciar sesión.');
                // Redirigir al login después del registro exitoso
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            } else {
                registroForm.innerHTML = `
                    <h2>¡Gracias por tu registro!</h2>
                    <p>Te damos la bienvenida a EduSync.</p>
                    <div class="post-registro-options">
                        <button type="button" id="ir-login">Ir al inicio de sesión</button>
                        <button type="button" id="comprobar-registro">Comprobar registro</button>
                    </div>
                `;

                const irLoginBtn = document.getElementById('ir-login');
                const comprobarRegistroBtn = document.getElementById('comprobar-registro');

                if (irLoginBtn) {
                    irLoginBtn.addEventListener('click', function() {
                        // Redirección real a la página de inicio de sesión
                        window.location.href = 'login.html';
                    });
                }

                if (comprobarRegistroBtn) {
                    comprobarRegistroBtn.addEventListener('click', function() {
                        alert('Redirigiendo a la página de comprobación de registro (funcionalidad no implementada).');
                        // Aquí iría la lógica para redirigir a la página de comprobación de registro
                    });
                }
            }
        });

        function mostrarError(inputElement, mensaje) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = mensaje;
            inputElement.parentNode.insertBefore(errorDiv, inputElement.nextSibling);
            inputElement.classList.add('error');
        }

        function limpiarError(inputElement) {
            const errorDiv = inputElement.parentNode.querySelector('.error-message');
            if (errorDiv && errorDiv !== passwordErrorContainer) { // Evitamos limpiar el contenedor de error de contraseña aquí
                errorDiv.remove();
            }
            inputElement.classList.remove('error');
        }
    }
});