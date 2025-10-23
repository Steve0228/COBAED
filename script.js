document.addEventListener('DOMContentLoaded', () => {
    // --- Elementos del DOM ---
    const loginContainer = document.getElementById('login-container');
    const appContainer = document.getElementById('app-container');
    const loginForm = document.getElementById('login-form');
    const loginMessage = document.getElementById('login-message');
    const logoutButton = document.getElementById('logout-button');
    const sidebar = document.getElementById('sidebar');
    const dynamicContent = document.getElementById('dynamic-content');
    const maintenancePanel = document.getElementById('maintenance-panel');
    const welcomeMessage = document.getElementById('welcome-message');

    // Mantenimiento
    const materialSubjectSelect = document.getElementById('material-subject');
    const materialTopicInput = document.getElementById('material-topic');
    const materialEditor = document.getElementById('material-editor');
    const generateIAButton = document.getElementById('generate-ia-content');
    const saveMaterialButton = document.getElementById('save-material');
    const iaOutputStatus = document.getElementById('ia-output-status');

    // --- Bases de Datos de Usuarios (Simulación) ---
    const USERS = {
        // Alumnos 
        'alumno123': { password: 'passA', role: 'alumno' },
        '2024001': { password: 'cobaed24', role: 'alumno' },
        // Maestros (únicos que acceden a Mantenimiento)
        'maestro456': { password: 'passM', role: 'maestro' },
        'profesorXYZ': { password: 'masterkey', role: 'maestro' }
    };

    let currentUser = null; 

    // --- Estructura de Menú para poblar el selector de Mantenimiento ---
    const MENU_STRUCTURE = [
        { 
            semestre: 'Primer Semestre', 
            materias: [
                "Pensamiento Matemático I", "Lengua y Comunicación I", "Inglés I", 
                "Química I", "Cultura Digital", "Taller de Lectura, Redacción I"
            ] 
        },
        { 
            semestre: 'Tercer Semestre', 
            materias: [
                "Matemáticas III", "Física I", "Biología I", "Historia de México II", 
                "Inglés III", "Taller de Lectura y Redacción e Investigación Documental III", "Filosofía I"
            ] 
        },
        { 
            semestre: 'Quinto Semestre', 
            materias: ["Programación", "Sistemas de Información"] 
        }
    ];

    // Función para llenar el selector de materias en el panel de mantenimiento
    function populateSubjectSelect() {
        materialSubjectSelect.innerHTML = '<option value="">-- Seleccione una Materia --</option>';
        MENU_STRUCTURE.forEach(semestre => {
            const optgroup = document.createElement('optgroup');
            optgroup.label = semestre.semestre;
            semestre.materias.forEach(materia => {
                const option = document.createElement('option');
                option.value = materia;
                option.textContent = materia;
                optgroup.appendChild(option);
            });
            materialSubjectSelect.appendChild(optgroup);
        });
    }
    populateSubjectSelect(); // Llenar al cargar

    // --- Funcionalidad de Inicio de Sesión ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        
        loginMessage.textContent = ''; 
        const user = USERS[username];

        if (user && user.password === password) {
            currentUser = user;
            loginContainer.classList.add('hidden');
            appContainer.classList.remove('hidden');
            
            // Personaliza el mensaje de bienvenida y el menú
            const roleText = currentUser.role === 'maestro' ? 'Profesor(a)' : 'Alumno(a)';
            welcomeMessage.textContent = `Bienvenido(a) ${roleText} al Portal COBAED Plantel Lerdo`;
            
            // Muestra/Oculta el ítem de Mantenimiento
            const adminMenuItem = document.querySelector('[data-target="mantenimiento"]').parentNode;
            if (currentUser.role === 'maestro') {
                adminMenuItem.style.display = 'block';
            } else {
                adminMenuItem.style.display = 'none';
            }
            
            // Resetear el contenido al iniciar sesión
            dynamicContent.innerHTML = '<h3>Selecciona una Opción</h3><p>Usa el menú lateral para acceder a las materias o la sección de Mantenimiento.</p>';
            maintenancePanel.classList.add('hidden');
            
        } else {
            loginMessage.textContent = 'Usuario o Contraseña incorrectos.';
        }
    });

    // --- Funcionalidad de Cierre de Sesión ---
    logoutButton.addEventListener('click', () => {
        currentUser = null;
        loginContainer.classList.remove('hidden');
        appContainer.classList.add('hidden');
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
        loginMessage.textContent = '';
        // Ocultar cualquier panel activo
        dynamicContent.classList.remove('hidden');
        maintenancePanel.classList.add('hidden');
    });


    // --- Funcionalidad del Menú de Navegación ---
    sidebar.addEventListener('click', (e) => {
        e.preventDefault(); 
        const target = e.target;
        
        // Ocultar el panel de Mantenimiento por defecto al seleccionar otra opción
        maintenancePanel.classList.add('hidden');
        dynamicContent.classList.remove('hidden');

        // 1. Manejo de Submenús (Semestres)
        if (target.classList.contains('menu-item') && target.hasAttribute('data-target') && target.dataset.target.startsWith('semestre')) {
            const submenuId = target.dataset.target;
            const submenu = document.querySelector(`[data-submenu="${submenuId}"]`);

            // Cerrar otros submenús abiertos
            document.querySelectorAll('.submenu').forEach(sub => {
                if (sub !== submenu) {
                    sub.classList.remove('open');
                }
            });

            // Abrir/Cerrar el submenú clickeado
            if (submenu) {
                submenu.classList.toggle('open');
            }
            
            // Mostrar contenido genérico del Semestre
            dynamicContent.innerHTML = `
                <h3>Contenido del ${target.textContent.replace(' ▼', '')}</h3>
                <p>Haz clic en una materia para ver el material específico. Tu rol es: <strong>${currentUser.role}</strong>.</p>
            `;
        }

        // 2. Manejo de Clic en Ítems del Submenú (Materias)
        if (target.classList.contains('submenu-item')) {
            const itemText = target.textContent.trim();
            const materia = target.dataset.materia;
            
            dynamicContent.innerHTML = `
                <h3>Materia: ${materia}</h3>
                <p>Aquí se cargaría el material de estudio para <strong>${materia}</strong>, publicado por el profesor y ordenado por fechas.</p>
                <div style="padding: 10px; background-color: #e3f2fd; border: 1px solid #bbdefb; border-radius: 4px;">
                    <h4>Publicación de Ejemplo (2025-10-22)</h4>
                    <p><strong>Tema:</strong> Repaso de Fórmulas Cuadráticas.</p>
                    <p><em>(El contenido generado o editado aparecería aquí)</em></p>
                    ${currentUser.role === 'maestro' ? '<p style="color: green;">(Como Maestro, ves opciones adicionales para editar o eliminar este material).</p>' : ''}
                </div>
            `;
        }

        // 3. Manejo de Clic en Mantenimiento (Solo Maestros)
        if (target.dataset.target === 'mantenimiento') {
            if (currentUser.role === 'maestro') {
                dynamicContent.classList.add('hidden');
                maintenancePanel.classList.remove('hidden');
            } else {
                dynamicContent.innerHTML = '<h3 style="color: red;">Acceso Denegado</h3><p>Solo personal con rol de Maestro tiene acceso a esta sección.</p>';
            }
        }
    });

    // --- Funcionalidad del Panel de Mantenimiento (Simulación de IA) ---

    // Habilitar el botón de Guardar si hay contenido en el editor
    materialEditor.addEventListener('input', () => {
        saveMaterialButton.disabled = materialEditor.value.trim().length === 0;
    });

    // Simulación de Generación de Contenido por IA
    generateIAButton.addEventListener('click', () => {
        const topic = materialTopicInput.value.trim();
        const subject = materialSubjectSelect.value;

        if (!subject) {
            iaOutputStatus.innerHTML = '<span style="color: red;">⚠️ Debe seleccionar una Materia.</span>';
            return;
        }

        if (topic.length < 5) {
            iaOutputStatus.innerHTML = '<span style="color: red;">⚠️ Ingrese un tema más específico para la IA.</span>';
            return;
        }

        iaOutputStatus.innerHTML = '<span style="color: blue;">⚙️ Consultando modelo de IA (Simulación)...</span>';
        generateIAButton.disabled = true;

        // Simulación de un Retardo de Red (API de IA)
        setTimeout(() => {
            const generatedContent = `
--- Contenido Generado por IA (Simulación Gemini/Otro Modelo) ---
Materia: ${subject}
Tema: ${topic}

**[FECHA: ${new Date().toLocaleDateString()}]**

Hola alumnos. Como introducción a **${topic}** en su clase de **${subject}**, la IA sugiere el siguiente resumen:

El concepto de ${topic} es fundamental en la materia. Su origen se remonta a [dato histórico simple].
Los puntos clave que deben dominar son:
1. [Punto clave 1]
2. [Punto clave 2]
3. [Punto clave 3]

**Actividad sugerida por la IA:** Investigue tres ejemplos prácticos de ${topic} en su vida diaria.

--- Fin de Contenido IA ---
`;
            materialEditor.value = generatedContent;
            iaOutputStatus.innerHTML = '<span style="color: green;">✅ Borrador de IA generado. ¡Ahora modifique y Guarde!</span>';
            generateIAButton.disabled = false;
            saveMaterialButton.disabled = false;

        }, 2000); // 2 segundos de espera simulada
    });

    // Funcionalidad de Guardar Material (Simulación)
    saveMaterialButton.addEventListener('click', () => {
        const date = document.getElementById('material-date').value;
        const subject = materialSubjectSelect.value;
        const topic = materialTopicInput.value.trim();
        const content = materialEditor.value.trim();

        if (!date || !subject || content.length < 10) {
            alert("Error: Faltan datos (Fecha, Materia o Contenido).");
            return;
        }

        // En una aplicación real, esta información se enviaría a una base de datos (Backend)
        // con una petición AJAX (fetch).
        console.log("Material a Guardar (Simulación de Envío al Servidor):", { date, subject, topic, content });

        alert(`¡Material para ${subject} guardado exitosamente para la fecha ${date}!\n(Simulación de base de datos exitosa)`);
        
        // Limpiar la interfaz
        materialEditor.value = '';
        materialTopicInput.value = '';
        document.getElementById('material-date').value = '';
        materialSubjectSelect.value = '';
        iaOutputStatus.textContent = '';
        saveMaterialButton.disabled = true;
    });

});