import macaddress from 'macaddress';
import ExcelJS from 'exceljs';
import open from 'open';
import ora from 'ora';
import chalk from 'chalk';
import path from 'path';
import fs from 'fs';

const FILE_NAME = 'mac_addresses.xlsx';
const FILE_PATH = path.join(process.cwd(), FILE_NAME);

async function run() {
  console.log(chalk.bold.cyan('\n--- Terminal MAC Scanner ---\n'));

  const spinner = ora({
    text: 'Scanning for MAC address...',
    color: 'magenta'
  }).start();

  try {
    // 1. Get MAC address
    const mac = await new Promise((resolve, reject) => {
      macaddress.one((err, addr) => {
        if (err) reject(err);
        else resolve(addr);
      });
    });

    spinner.text = `Found MAC: ${chalk.green(mac)}`;
    await new Promise(r => setTimeout(r, 1000)); // Just for animation feel

    // 2. Prepare Excel
    spinner.text = 'Updating Excel file...';
    let workbook = new ExcelJS.Workbook();
    let worksheet;

    if (fs.existsSync(FILE_PATH)) {
      await workbook.xlsx.readFile(FILE_PATH);
      worksheet = workbook.getWorksheet('Scans') || workbook.addWorksheet('Scans');
    } else {
      worksheet = workbook.addWorksheet('Scans');
      worksheet.columns = [
        { header: 'Date', key: 'date', width: 25 },
        { header: 'MAC Address', key: 'mac', width: 25 },
        { header: 'Status', key: 'status', width: 15 }
      ];
      // Style header
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFD3D3D3' }
      };
    }

    // Add new row
    worksheet.addRow({
      date: new Date().toLocaleString(),
      mac: mac,
      status: 'Success'
    });

    // 3. Save File
    try {
      await workbook.xlsx.writeFile(FILE_PATH);
      spinner.succeed(chalk.bold.green('Scan recorded successfully!'));
    } catch (saveErr) {
      if (saveErr.code === 'EBUSY') {
        spinner.fail(chalk.red(`Error: The file "${FILE_NAME}" is currently open in another program.`));
        console.log(chalk.yellow('\nPlease close Excel and try again.'));
        process.exit(1);
      }
      throw saveErr;
    }

    // 4. Open File
    const openSpinner = ora('Opening Excel file...').start();
    await open(FILE_PATH);
    await new Promise(r => setTimeout(r, 1000));
    openSpinner.succeed(chalk.blue('File opened!'));

    console.log(chalk.cyan('\nProcess complete. Happy auditing! 🚀\n'));

  } catch (error) {
    spinner.fail(chalk.red('An unexpected error occurred.'));
    console.error(error);
  }
}

run();
