document.addEventListener('DOMContentLoaded', function() {

        const guardarConfiguracionButton = document.getElementById('guardar-config');
    
        const temaSelect = document.getElementById('tema');
    
        const tamanoFuenteSelect = document.getElementById('tamano-fuente');
    
        const fuenteSelect = document.getElementById('fuente');
    
        const idiomaSelect = document.getElementById('idioma');
    
        const body = document.body;
    
    
    
        // Función para aplicar la configuración visual
    
        function aplicarConfiguracionVisual(tema, tamanoFuente, fuenteTexto) {
    
            console.log('Aplicando configuración:', tema, tamanoFuente, fuenteTexto);
    
            body.className = ''; // Limpiar todas las clases existentes
    
            if (tema !== 'claro') {
    
                body.classList.add(tema);
    
            }
    
            if (tamanoFuente !== 'mediano') {
    
                body.classList.add(`fuente-${tamanoFuente}`);
    
            }
    
            if (fuenteTexto !== 'default') {
    
                body.classList.add(`fuente-${fuenteTexto}`);
    
            }
    
            console.log('Clases del body después de aplicar:', body.className);
    
        }
    
    
    
        // Evento al hacer clic en "Guardar Configuración"
    
        guardarConfiguracionButton.addEventListener('click', function() {
    
            const temaSeleccionado = temaSelect.value;
    
            const tamanoFuenteSeleccionado = tamanoFuenteSelect.value;
    
            const fuenteSeleccionada = fuenteSelect.value;
    
            const idiomaSeleccionado = idiomaSelect.value;
    
    
    
            // Aplicar la configuración visual
    
            aplicarConfiguracionVisual(temaSeleccionado, tamanoFuenteSeleccionado, fuenteSeleccionada);
    
    
    
            // Guardar la configuración en localStorage
    
            localStorage.setItem('tema', temaSeleccionado);
    
            localStorage.setItem('tamanoFuente', tamanoFuenteSeleccionado);
    
            localStorage.setItem('fuente', fuenteSeleccionada);
    
            localStorage.setItem('idioma', idiomaSeleccionado);
    
    
    
            // *** AQUÍ DEBERÍAS IMPLEMENTAR LA LÓGICA PARA CAMBIAR EL IDIOMA DE LA PÁGINA ***
    
            console.log('Idioma seleccionado para guardar:', idiomaSeleccionado);
    
            // Ejemplo: window.location.href = '?lang=' + idiomaSeleccionado; // Recargar con parámetro
    
    
    
            alert('Configuración guardada.');
    
        });
    
    
    
        // Cargar la configuración guardada al cargar la página
    
        function cargarConfiguracion() {
    
            const temaGuardado = localStorage.getItem('tema');
    
            const tamanoFuenteGuardado = localStorage.getItem('tamanoFuente');
    
            const fuenteGuardada = localStorage.getItem('fuente');
    
            const idiomaGuardado = localStorage.getItem('idioma');
    
    
    
            let temaInicial = 'claro';
    
            let tamanoFuenteInicial = 'mediano';
    
            let fuenteInicial = 'default';
    
            let idiomaInicial = 'es'; // Establece el idioma español como predeterminado
    
    
    
            if (temaGuardado) {
    
                temaSelect.value = temaGuardado;
    
                temaInicial = temaGuardado;
    
            }
    
            if (tamanoFuenteGuardado) {
    
                tamanoFuenteSelect.value = tamanoFuenteGuardado;
    
                tamanoFuenteInicial = tamanoFuenteGuardado;
    
            }
    
            if (fuenteGuardado) {
    
                fuenteSelect.value = fuenteGuardado;
    
                fuenteInicial = fuenteGuardada;
    
            }
    
            if (idiomaGuardado) {
    
                idiomaSelect.value = idiomaGuardado;
    
                idiomaInicial = idiomaGuardado;
    
                // *** AQUÍ DEBERÍAS IMPLEMENTAR LA LÓGICA PARA APLICAR EL IDIOMA GUARDADO AL CARGAR ***
    
                console.log('Idioma cargado:', idiomaInicial);
    
                // Ejemplo: cargarTextosSegunIdioma(idiomaInicial);
    
            } else {
    
                idiomaSelect.value = idiomaInicial; // Establecer el valor por defecto en el select
    
                console.log('Idioma predeterminado:', idiomaInicial);
    
                // *** AQUÍ DEBERÍAS IMPLEMENTAR LA LÓGICA PARA APLICAR EL IDIOMA PREDETERMINADO AL CARGAR ***
    
                // Ejemplo: cargarTextosSegunIdioma(idiomaInicial);
    
            }
    
    
    
            // Aplicar la configuración inicial al cargar
    
            aplicarConfiguracionVisual(temaInicial, tamanoFuenteInicial, fuenteInicial);
    
        }
    
    
    
        cargarConfiguracion(); // Llamar al cargar la página
    
    });
    
    