document.getElementById('sendBtn').addEventListener('click', async () => {
    const input = document.getElementById('fileInput');
    const file = input.files[0];
    if (!file || !file.name.endsWith('.sv')) {
        alert('Por favor, selecciona un archivo con extensión .sv');
        return;
    }
    const reader = new FileReader();
    reader.onload = function (e) {
        const content = e.target.result;
        // Puedes usar btoa(content) si prefieres base64
        const json = {
            filename: file.name,
            content: content
        };
        document.getElementById('jsonOutput').textContent = JSON.stringify(json, null, 2);
        // Aquí podrías enviar el JSON a una API si lo necesitas
    };
    reader.readAsText(file);
});
