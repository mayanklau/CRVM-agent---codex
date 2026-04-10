
const { connectToAnsibleServer } = require('../../../core/ansible.js');

const REMOTE_PLAYBOOK_PATH = '/etc/ansible/playbooks/2play.yml';
const REMOTE_HOST = '/etc/ansible/hosts';
const REMOTE_OUTPUT_PATH = '/etc/ansible/playbooks/final_system_inventory.json';
const tableAlias = require("../../../config/tableAlias.js")
const cfAssets = tableAlias.cfAssets
const sequelizeDb = require("../../../core/mysql-db.js")
const {QueryTypes} = require('sequelize');
exports.runSystemInventory = async (req, res, next) => {
  let ssh;

  try {
    ssh = await connectToAnsibleServer();

    // const exportCmd = `export LANG=en_IN.UTF-8 && export LC_ALL=en_IN.UTF-8`;
    // const exportResult = await ssh.execCommand(exportCmd);

    // if (exportResult.stderr) {
    //   console.error("Locale export error:", exportResult.stderr);
    //   return res.status(500).json({
    //     success: "False",
    //     message: "Failed to set locale environment on Ansible server",
    //     error: exportResult.stderr,
    //   });
    // }

    const ansibleCmd = `sudo ansible-playbook ${REMOTE_PLAYBOOK_PATH} -i ${REMOTE_HOST} -v`;
    const result = await ssh.execCommand(ansibleCmd);

    if (result.stderr && !result.stdout.includes("PLAY RECAP")) {
      console.error("Ansible execution error:", result.stderr);
      return res.status(500).json({
        success: "False",
        message: "Error while running Ansible playbook",
        error: result.stderr,
      });
    }

    return res.status(200).json({
      success: "True",
      message: "System inventory collected successfully",
      // output: result.stdout,
    });
  } catch (error) {
    return res.status(500).json({
      success: "False",
      message: "Error while collecting system inventory",
      error: error.message || error,
    });
  } finally {
    if (ssh) ssh.dispose();
  }
};



// exports.getSystemInventory = async (req, res, next) => {
//   let ssh;

//   try {
//     ssh = await connectToAnsibleServer();

//     const remoteJson = await ssh.execCommand(`cat ${REMOTE_OUTPUT_PATH}`);
//     const jsonData = JSON.parse(remoteJson.stdout);

//     return res.status(200).json({
//       success: "True",
//       message: "System inventory fetched successfully",
//       payload: jsonData,
//     });

//   } catch (error) {
//     return res.status(500).json({
//       success: "False",
//       message: "Error while fetching system inventory",
//       error: error.message || error,
//     });
//   } finally {
//     if (ssh) ssh.dispose();
//   }
// };

exports.getSystemInventory = async (req, res, next) => {
  try {
    const { hostIp, hostName } = req.query;

    let whereClause = `WHERE IsActive = 1`;
    let replacements = {};

    if (hostIp) {
      whereClause += ` AND IpAddress = :hostIp`;
      replacements.hostIp = hostIp.trim();
    }

    if (hostName) {
      whereClause += ` AND Hostname LIKE :hostName`;
      replacements.hostName = `%${hostName.trim()}%`;
    }

    const query = `
      SELECT
        Id,
        Hostname,
        IpAddress,
        MacAddress,
        SerialNumber,
        Manufacturer,
        Model,
        BiosVersion,
        OsDistribution,
        OsVersion,
        OsFamily,
        SystemType,
        SshActive,
        DateCollected,
        Architecture,
        Kernel,
        CpuModel,
        UptimeSeconds,
        BootTime,
        MemoryTotalMb,
        CpuCount,
        RunningProcesses,
        LoadAverage,
        DiskUsage,
        NetworkInterfaces,
        LoggedInUsers,
        LastLoggedInUser,
        PrivilegedUsers,
        NonPrivilegedUsers,
        InstalledPackages,
        LastPatchUpdateDate,
        PackagesRequiringUpdate,
        RequiredPatchCount,
        PatchRemarks,
        SecurityUpdates,
        MajorInstalledPackages,
        VulnerablePackages,
        VulnerabilityScanSource,
        VulnerabilityScanTime,
        IsActive,
        CreatedDate,
        UpdatedDate
      FROM ${cfAssets}
      ${whereClause}
      ORDER BY UpdatedDate DESC
    `;

    const result = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const parseJsonSafely = (value) => {
      if (!value) return null;
      if (typeof value === "object") return value;
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    };

    const formattedResult = result.map(row => ({
      ...row,
      LoadAverage: parseJsonSafely(row.LoadAverage),
      NetworkInterfaces: parseJsonSafely(row.NetworkInterfaces),
      LoggedInUsers: parseJsonSafely(row.LoggedInUsers),
      PrivilegedUsers: parseJsonSafely(row.PrivilegedUsers),
      NonPrivilegedUsers: parseJsonSafely(row.NonPrivilegedUsers),
      InstalledPackages: parseJsonSafely(row.InstalledPackages),
      PackagesRequiringUpdate: parseJsonSafely(row.PackagesRequiringUpdate),
      SecurityUpdates: parseJsonSafely(row.SecurityUpdates),
      MajorInstalledPackages: parseJsonSafely(row.MajorInstalledPackages),
      VulnerablePackages: parseJsonSafely(row.VulnerablePackages),
    }));

    return res.status(200).json({
      success: true,
      message: "System inventory fetched successfully",
      payload: formattedResult,
      payloadCount: formattedResult.length,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error while fetching system inventory",
      error: error.message || error,
    });
  }
};

exports.runApplyPatches = async (req, res, next) => {
  let ssh;

  try {
    const { targetIp } = req.body;

    if (!targetIp) {
      return res.status(400).json({
        success: "False",
        message: "targetIp is required in the request body",
      });
    }

    ssh = await connectToAnsibleServer();

    // // Set locale
    // const exportCmd = `export LANG=en_IN.UTF-8 && export LC_ALL=en_IN.UTF-8`;
    // const exportResult = await ssh.execCommand(exportCmd);

    // if (exportResult.stderr) {
    //   return res.status(500).json({
    //     success: "False",
    //     message: "Failed to set locale environment on Ansible server",
    //     error: exportResult.stderr,
    //   });
    // }

    const ansibleCmd = `ansible-playbook -i /etc/ansible/hosts /etc/ansible/playbooks/runPatch.yml --extra-vars "target_ip=${targetIp}" -v`;
    const result = await ssh.execCommand(ansibleCmd);

    if (result.stderr && !result.stdout.includes("PLAY RECAP")) {
      return res.status(500).json({
        success: "False",
        message: "Error while applying patches",
        error: result.stderr,
      });
    }

    return res.status(200).json({
      success: "True",
      message: "Patch Started Please Check Back After 30 Minutes",
      target: targetIp,
      // stdout: result.stdout,
    });

  } catch (error) {
    return res.status(500).json({
      success: "False",
      message: "Error while applying patches",
      error: error.message || error,
    });
  } finally {
    if (ssh) ssh.dispose();
  }
};


exports.runUpdateDb = async (req, res) => {
  let ssh;

  try {
    ssh = await connectToAnsibleServer();

    const vaultPassword = "L!$!@nthu$@143#ans";
    const vaultFilePath = "/tmp/.vault_pass_db";

    const createVaultCmd = `
      echo '${vaultPassword}' | sudo tee ${vaultFilePath} > /dev/null &&
      sudo chmod 600 ${vaultFilePath}
    `;
    const vaultResult = await ssh.execCommand(createVaultCmd);

    if (vaultResult.stderr) {
      return res.status(500).json({
        success: "False",
        message: "Failed to create vault password file",
        error: vaultResult.stderr,
      });
    }

    const ansibleCmd = `
      sudo ansible-playbook /etc/ansible/playbooks/update_db.yml \
      --vault-password-file ${vaultFilePath} -v
    `;

    const result = await ssh.execCommand(ansibleCmd);

    await ssh.execCommand(`sudo rm -f ${vaultFilePath}`);

    if (result.stderr && !result.stdout.includes("PLAY RECAP")) {
      return res.status(500).json({
        success: "False",
        message: "Error while running update_db.yml",
        error: result.stderr,
      });
    }

    return res.status(200).json({
      success: "True",
      message: "Database update playbook executed successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: "False",
      message: "Error while updating database",
      error: error.message || error,
    });
  } finally {
    if (ssh) ssh.dispose();
  }
};
