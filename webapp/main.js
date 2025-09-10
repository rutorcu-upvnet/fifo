document.getElementById('sendBtn').addEventListener('click', async () => {
    const input = document.getElementById('fileInput');
    const file = input.files[0];
    if (!file || file.name !== 'FIFO.sv') {
        alert('El archivo debe llamarse exactamente FIFO.sv');
        return;
    }
    const reader = new FileReader();
    reader.onload = async function (e) {
        const content = e.target.result;
        // Validar el contenido del archivo
        const moduleRegex = /module\s+FIFO/ms;
        let match = content.match(moduleRegex);
        if (!match) {

            alert('No se encontró el módulo FIFO en el archivo.');
            return;
        }
        // Validar parámetros DEPTH y WIDTH
        if (!/parameter\s+DEPTH/.test(content) || !/parameter\s+WIDTH/.test(content)) {
            alert('Faltan los parámetros DEPTH y WIDTH en el módulo FIFO.');
            return;
        }
        // Validar puertos
        const requiredInputs = [
            /input\s+logic\s+CLOCK/ms,
            /input\s+logic\s+RESET_N/ms,
            /input\s+logic\s+CLEAR_N/ms,
            /input\s+logic\s+READ/ms,
            /input\s+logic\s+WRITE/ms,
            /input\s+logic\s+\[WIDTH-1:0\]\s*DATA_IN/ms
        ];
        const requiredOutputs = [
            /output\s+logic\s+\[WIDTH-1:0\]\s*DATA_OUT/ms,
            /output\s+logic\s+\[\$clog2\(DEPTH\):0\]\s*USE_DW/ms,
            /output\s+logic\s+F_EMPTY_N/ms,
            /output\s+logic\s+F_FULL_N/ms
        ];
        let valid = true;
        for (const r of requiredInputs) {
            if (!r.test(content)) {
                valid = false;
                alert('El módulo FIFO falla en el puerto ' + r);
                return;
            }
        }
        for (const r of requiredOutputs) {            
            if (!r.test(content)) {
                valid = false;
                alert('El módulo FIFO falla en el puerto ' + r);
                return;
            }
        }
        if (!valid) {
            alert('El módulo FIFO no tiene todos los puertos requeridos.');
            return;
        }
        // Codifica en base64 y envía el JSON
        const base64Content = btoa(unescape(encodeURIComponent(content)));
        const json = {
            filename: file.name,
            filedata: base64Content
        };
        document.getElementById('jsonOutput').textContent = JSON.stringify(json, null, 2);

        // Enviar a la app receptora
        try {
            const response = await fetch('http://localhost:3001/upload', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(json)
            });
            const result = await response.json();
            alert('Archivo enviado correctamente: ' + JSON.stringify(result));
        } catch (err) {
            alert('Error al enviar el archivo: ' + err);
        }
    };
    reader.readAsText(file);
});
