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
        // Permitir saltos de línea, espacios y comentarios entre partes
        const moduleRegex = /module\s+FIFO\s*#\s*\(([^)]*)\)\s*\(([^)]*)\)/ms;
        let match = content.match(moduleRegex);
        if (!match) {
            // Intentar encontrar el módulo FIFO aunque los parámetros y puertos estén en líneas separadas
            const moduleStart = content.match(/module\s+FIFO\s*#\s*\(/m);
            if (!moduleStart) {
                alert('No se encontró el módulo FIFO en el archivo.');
                return;
            }
            // Extraer parámetros y puertos manualmente
            const afterModule = content.slice(moduleStart.index);
            // Buscar cierre de paréntesis de parámetros
            let parenCount = 1, i = afterModule.indexOf('(') + 1, params = '', ports = '';
            while (parenCount > 0 && i < afterModule.length) {
                if (afterModule[i] === '(') parenCount++;
                else if (afterModule[i] === ')') parenCount--;
                if (parenCount > 0) params += afterModule[i];
                i++;
            }
            // Buscar apertura de puertos
            const portStart = afterModule.indexOf('(', i);
            if (portStart === -1) {
                alert('No se encontraron los puertos del módulo FIFO.');
                return;
            }
            parenCount = 1; i = portStart + 1; ports = '';
            while (parenCount > 0 && i < afterModule.length) {
                if (afterModule[i] === '(') parenCount++;
                else if (afterModule[i] === ')') parenCount--;
                if (parenCount > 0) ports += afterModule[i];
                i++;
            }
            match = [null, params, ports];
        }
        // Validar parámetros DEPTH y WIDTH
        const params = match[1];
        if (!/DEPTH/.test(params) || !/WIDTH/.test(params)) {
            alert('Faltan los parámetros DEPTH y WIDTH en el módulo FIFO.');
            return;
        }
        // Validar puertos (permitiendo saltos de línea y espacios)
        const ports = match[2].replace(/\s+/g, ' ');
        const requiredInputs = [
            /input\s+logic\s+CLOCK[ ,)]/,
            /input\s+logic\s+RESET_N[ ,)]/,
            /input\s+logic\s+CLEAR_N[ ,)]/,
            /input\s+logic\s+READ[ ,)]/,
            /input\s+logic\s+WRITE[ ,)]/,
            /input\s+logic\s+\[WIDTH-1:0\]\s*DATA_IN[ ,)]/
        ];
        const requiredOutputs = [
            /output\s+logic\s+\[WIDTH-1:0\]\s*DATA_OUT[ ,)]/,
            /output\s+logic\s+\[\$clog2\(DEPTH\)-1:0\]\s*USE_DW[ ,)]/,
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
