const fs = require('fs');
const path = require('path');
const { program } = require('commander');

Program
    .version('1.0.0')
    .description('Just a JS program')
    .option('-i, --input - шлях до файлу, який даємо для читання')
    .option('-h, --host - адреса сервера')
    .option('-p, --port - порт сервера')
Program.parse(process.argv)