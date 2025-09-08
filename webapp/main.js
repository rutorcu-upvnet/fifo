document.getElementById('sendBtn').addEventListener('click', async () => {
    const input = document.getElementById('fileInput');
    const file = input.files[0];
    if (!file || file.name !== 'FIFO.sv') {
        alert('El archivo debe llamarse exactamente FIFO.sv');
        return;
    }
    const reader = new FileReader();
    reader.onload = function (e) {
        const content = e.target.result;
        // Validar el contenido del archivo
        const moduleRegex = /module\s+FIFO\s*#\s*\(([^)]*)\)\s*\(([^)]*)\)/s;
        const match = content.match(moduleRegex);
        if (!match) {
            alert('No se encontró el módulo FIFO con parámetros en el archivo.');
            return;
        }
        // Validar parámetros DEPTH y WIDTH
        const params = match[1];
        if (!/DEPTH/.test(params) || !/WIDTH/.test(params)) {
            alert('Faltan los parámetros DEPTH y WIDTH en el módulo FIFO.');
            return;
        }
        // Validar puertos
        const ports = match[2];
        const requiredInputs = [
            /input\s+logic\s+CLOCK[ ,)]/,
            /input\s+logic\s+RESET_N[ ,)]/,
            /input\s+logic\s+CLEAR_N[ ,)]/,
            /input\s+logic\s+READ[ ,)]/,
            /input\s+logic\s+WRITE[ ,)]/,
            new RegExp(`input logic \[WIDTH-1:0\] DATA_IN[ ,)]`)
        ];
        const requiredOutputs = [
            new RegExp(`output logic \[WIDTH-1:0\] DATA_OUT[ ,)]`),
            new RegExp(`output logic \[\$clog2\(DEPTH\)-1:0\] USE_DW[ ,)]`),
            /output\s+logic\s+F_EMPTY_N[ ,)]/,
            /output\s+logic\s+F_FULL_N[ ,)]/
        ];
        let valid = true;
        for (const r of requiredInputs) {
            if (!r.test(ports)) valid = false;
        }
        for (const r of requiredOutputs) {
            if (!r.test(ports)) valid = false;
        }
        if (!valid) {
            alert('El módulo FIFO no tiene todos los puertos requeridos.');
            return;
        }
        // Si todo es válido, mostrar el JSON con el fichero original
        const json = {
            filename: file.name,
            content: content
        };
        document.getElementById('jsonOutput').textContent = JSON.stringify(json, null, 2);
    };
    reader.readAsText(file);
});
