const crypto = require("crypto");
const { v4: uuidv4 } = require("uuid");
exports.generateCpmAssetId = ({ IpAddress, MacAddress, SerialNumber, HostName }) => {
  //const orderedParts = [IpAddress?.trim(),MacAddress?.trim(),SerialNumber?.trim(),HostName?.trim()].filter(Boolean);  //Order matters as order change will ,lead to wrong hash value
  const orderedParts = [IpAddress?.trim()].filter(Boolean);
  /*
  if (orderedParts.length === 0) {
    return null; // No valid identifiers
  }
*/
  if (orderedParts.length === 0) {
    // Here we can do UUID based checking or directly pass null
    return `CPM-UNKNOWN-${uuidv4()}`;
    //return null;
  }
  const inputString = orderedParts.join("|");
  const hash = crypto.createHash("sha256").update(inputString).digest("hex");

  return `CPM-${hash.slice(0, 16)}`; // Its longer thah 16 but taking 16 diguts as of now.
}
