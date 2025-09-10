import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Ajusta el límite según el tamaño esperado

// Ruta para recibir el archivo
app.post('/upload', (req, res) => {
  const { filename, filedata } = req.body;
  if (!filename || !filedata) {
    return res.status(400).json({ error: 'Faltan datos en el JSON' });
  }

  // Fecha en formato YYYYMMDDHHMMSS
  const now = new Date();
  const folderName = now.toISOString().replace(/[-:T.]/g, '').slice(0, 14);
  const saveDir = path.join(process.cwd(), folderName);
  fs.mkdirSync(saveDir, { recursive: true });

  // Decodifica el archivo (base64)
  const buffer = Buffer.from(filedata, 'base64');
  const savePath = path.join(saveDir, filename);
  fs.writeFileSync(savePath, buffer);

  res.json({ status: 'ok', path: savePath });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Receiver app escuchando en puerto ${PORT}`);
});
