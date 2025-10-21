import { Command } from 'commander';
import fs from 'fs'; 
import http from 'http';
import url from 'url';
import { XMLBuilder } from 'fast-xml-parser'; 

const program = new Command();

program
  .version('1.0.0')
  .description('Просто HTTP сервер')
  .requiredOption('-i, --input <path>', "шлях до вхідного JSON файлу")
  .requiredOption('-h, --host <string>', "адреса сервера") 
  .requiredOption('-p, --port <number>', "порт сервера")
  .parse(process.argv);

const options = program.opts();
const inputPath = options.input;
const host = options.host;
const port = options.port;

try {
  fs.accessSync(inputPath); 
} catch (error) {
  console.error("Cannot find input file"); 
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  try {
    const baseURL = `http://${host}:${port}`;
    const parsedUrl = new url.URL(req.url, baseURL);
    const params = parsedUrl.searchParams;

    const mfoParam = params.get('mfo'); 
    const normalParam = params.get('normal'); 
    
    const fileContent = await fs.promises.readFile(inputPath, 'utf8');
    const data = JSON.parse(fileContent);

    let filteredData = data;

    if (normalParam === 'true') {
      filteredData = filteredData.filter(bank => bank.COD_STATE === 1);
    }
    
    const mappedData = filteredData.map(bank => {
        const bankRecord = {};
        if (mfoParam === 'true') {
            bankRecord.mfo_code = bank.MFO; 
        }
        bankRecord.name = bank.SHORTNAME;
        bankRecord.state_code = bank.COD_STATE;
        return bankRecord;
    });

    const xmlObject = {
      banks: {
        bank: mappedData 
      }
    };
    
    const builder = new XMLBuilder();
    const xmlString = builder.build(xmlObject);

    res.writeHead(200, { 'Content-Type': 'application/xml' }); 
    res.end(xmlString); 

  } catch (error) {
    console.error('Помилка при обробці запиту:', error);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Internal Server Error');
  }
});

server.listen(port, host, () => {
  console.log(`Сервер запущено на http://${host}:${port}`);
  console.log(`Використовується файл: ${inputPath}`);
});