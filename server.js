import express from 'express';
import ExcelJS from 'exceljs';
import open from 'open';
import ora from 'ora';
import chalk from 'chalk';
import path from 'path';
import fs from 'fs';
import os from 'os';

const app = express();
const PORT = 3000;
const FILE_NAME = 'mac_addresses.xlsx';
// For pkg, we want to save files relative to the executable location, not the bundle
const FILE_PATH = path.join(process.cwd(), FILE_NAME);

app.use(express.json());

// Function to find local IP addresses
function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const k in interfaces) {
    for (const k2 in interfaces[k]) {
      const address = interfaces[k][k2];
      if (address.family === 'IPv4' && !address.internal) {
        addresses.push(address.address);
      }
    }
  }
  return addresses;
}

async function recordMac(mac, clientIp) {
  let workbook = new ExcelJS.Workbook();
  let worksheet;

  if (fs.existsSync(FILE_PATH)) {
    await workbook.xlsx.readFile(FILE_PATH);
    worksheet = workbook.getWorksheet('Scans') || workbook.addWorksheet('Scans');
  } else {
    worksheet = workbook.addWorksheet('Scans');
    worksheet.columns = [
      { header: 'Date', key: 'date', width: 25 },
      { header: 'Client IP', key: 'ip', width: 20 },
      { header: 'MAC Address', key: 'mac', width: 25 },
      { header: 'Status', key: 'status', width: 15 }
    ];
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFD3D3D3' }
    };
  }

  worksheet.addRow({
    date: new Date().toLocaleString(),
    ip: clientIp,
    mac: mac,
    status: 'Received'
  });

  await workbook.xlsx.writeFile(FILE_PATH);
}

app.post('/record', async (req, res) => {
  const { mac } = req.body;
  const clientIp = req.ip.replace('::ffff:', '');

  const spinner = ora(`Receiving MAC: ${chalk.green(mac)} from ${chalk.cyan(clientIp)}`).start();

  try {
    await recordMac(mac, clientIp);
    spinner.succeed(`Saved to ${FILE_NAME}`);
    
    // Clear and permanent message
    console.log(chalk.bold.green(`\n[SUCCESS] Received MAC: ${mac}`));
    console.log(chalk.cyan(`Source IP  : ${clientIp}`));
    console.log(chalk.gray(`Recorded at: ${new Date().toLocaleTimeString()}`));
    console.log(chalk.gray(`--------------------------------------------------\n`));
    
    // Auto-open
    await open(FILE_PATH);
    
    res.status(200).json({ message: 'Success' });
  } catch (error) {
    spinner.fail('Failed to save data');
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const startServer = () => {
    try {
        console.log(chalk.bold.cyan('\n--- MAC Scanner Server ---\n'));
        const ips = getLocalIPs();
        console.log(chalk.yellow('Listening for clients at:'));
        ips.forEach(ip => console.log(chalk.green(`  http://${ip}:${PORT}`)));
        console.log(chalk.gray('\nWaiting for data...\n'));

        const server = app.listen(PORT, '0.0.0.0').on('error', async (err) => {
            if (err.code === 'EADDRINUSE') {
                console.log(chalk.red(`\n[ERREUR] Le port ${PORT} est déjà utilisé.`));
            } else {
                console.log(chalk.red(`\n[ERREUR] Impossible de lancer le serveur: ${err.message}`));
            }
            console.log(chalk.yellow('\nPressez ENTREE pour quitter...'));
            rl.question('', () => {
                rl.close();
                process.exit(1);
            });
        });
    } catch (e) {
        console.log(e);
    }
}

startServer();
