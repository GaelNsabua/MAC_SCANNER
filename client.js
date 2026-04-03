import axios from 'axios';
import macaddress from 'macaddress';
import ora from 'ora';
import chalk from 'chalk';
import readline from 'readline';
import fs from 'fs';
import path from 'path';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const CONFIG_FILE = path.join(process.cwd(), '.client-config.json');

function getSavedIP() {
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      return data.lastIP;
    } catch {
      return null;
    }
  }
  return null;
}

function saveIP(ip) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({ lastIP: ip }));
}

async function getMac() {
  return new Promise((resolve, reject) => {
    macaddress.one((err, addr) => {
      if (err) reject(err);
      else resolve(addr);
    });
  });
}

function prompt(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function run() {
  console.log(chalk.bold.cyan('\n--- MAC Scanner Client ---\n'));

  const savedIP = getSavedIP();
  const defaultIP = savedIP || '127.0.0.1';
  
  let serverIP = await prompt(chalk.yellow(`Enter Server IP [${defaultIP}]: `));
  serverIP = serverIP.trim() || defaultIP;
  
  // SANITIZATION: Remove protocol and path if user typed it
  serverIP = serverIP.replace(/^(https?:\/\/)+/i, '').split('/')[0].trim();
  
  saveIP(serverIP);

  const spinner = ora('Scanning and sending...').start();

  try {
    const mac = await getMac();
    spinner.text = `MAC found: ${chalk.green(mac)}. Sending to ${serverIP}...`;

    const response = await axios.post(`http://${serverIP}:3000/record`, {
      mac: mac
    }, {
      timeout: 5000
    });

    if (response.status === 200) {
      spinner.succeed(chalk.bold.green('Sent! Server is recording...'));
    } else {
      spinner.fail('Server responded with an error');
    }

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      spinner.fail(chalk.red(`Connection refused. Is the server running on ${serverIP}:3000?`));
    } else if (error.code === 'ETIMEDOUT') {
      spinner.fail(chalk.red('Connection timed out. Check the IP and network.'));
    } else {
      spinner.fail(chalk.red('Error: ') + error.message);
    }
  } finally {
    console.log(chalk.yellow('\nPressez ENTREE pour quitter...'));
    await prompt('');
    rl.close();
    console.log(chalk.cyan('\nClient terminé. 🚪\n'));
  }
}

run();
