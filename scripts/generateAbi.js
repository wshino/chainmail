const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");

const abiFilePath = path.join(__dirname, "../app/src/lib/abi/abiChainmail.ts");

const command = "forge inspect Chainmail abi";

exec(
  command,
  { cwd: path.join(__dirname, "../foundry") },
  (error, stdout, stderr) => {
    if (error) {
      console.error(`Error executing forge inspect: ${error.message}`);
      return;
    }
    if (stderr) {
      console.error(`Error: ${stderr}`);
      return;
    }

    const abiData = stdout.trim();

    const formattedAbi = `export const abi = ${abiData} as const;\n`;

    fs.writeFileSync(abiFilePath, formattedAbi, "utf8");

    console.log("ABI has been successfully written to abiChainmail.ts");
  }
);
