import bigInt from "big-integer";

export function decodeBase64FromDecimal(decimalString: string): string {
  let hexString = bigInt(decimalString).toString(16);
  const buffer = Buffer.from(hexString, "hex");
  return buffer.toString("base64");
}

export function decimalToAscii(decimalString: string): string {
  const outputHex = bigInt(decimalString).toString(16);
  let result = Buffer.from(outputHex, "hex").toString();
  return result.split("").reverse().join("");
}

export function decimalToEthereumAddress(decimalString: string): `0x${string}` {
  const hexString = bigInt(decimalString).toString(16).padStart(40, "0");
  return `0x${hexString}`;
}
