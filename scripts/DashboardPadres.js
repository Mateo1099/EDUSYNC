// Inicializar FullCalendar cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function () {
    var calendarEl = document.getElementById('mini-calendar');

    if (calendarEl) {
        var calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            height: 350,
            locale: 'es', // Configura el calendario en español
            headerToolbar: {
                left: 'prev,next',   // Botones de navegación
                center: 'title',     // Muestra el mes/año actual
                right: ''            // Sin botones adicionales a la derecha
            },
            events: [
                // Ejemplo de eventos académicos
                {
                    title: 'Examen de Matemáticas',
                    start: '2024-06-12'
                },
                {
                    title: 'Entrega de Boletas',
                    start: '2024-06-15'
                },
                {
                    title: 'Vacaciones',
                    start: '2024-06-20',
                    end: '2024-06-25'
                }
            ]
        });

        calendar.render(); // Renderiza el calendario
    }
});