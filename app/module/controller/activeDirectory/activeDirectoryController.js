
const { error, log } = require("winston");
const ad = require("../../../core/ldap.js");


function getSeverity(percentage) {
  if (percentage >= 75) return "Critical";
  if (percentage >= 50) return "High";
  if (percentage >= 25) return "Medium";
  if (percentage > 0) return "Low";
  return "None";
}



exports.getAllADUsers = (req, res) => {
  try {
    const attributes = ['cn','name', 'mail', 'sAMAccountName', 'department','sAMAccountName','userPrincipalName','lockoutTime','whenCreated','pwdLastSet','userAccountControl','employeeID','description','sn'];

    ad.findUsers('(objectClass=user)', attributes, (err, users) => {
      if (err) {
        console.error("Error fetching AD users:", err);
        return res.status(500).json({ error: "Failed to fetch AD users" });
      }

      if (!users || users.length === 0) {
        return res.status(404).json({ message: "No users found" });
      }

      return res.status(200).json({
        message: "Users fetched successfully",
        users: users.map(u => ({
          email: u.mail,
          username: u.sAMAccountName,
          department: u.department,
          accountName: u.sAMAccountName,
          principalName: u.userPrincipalName,
          fullName: u.cn,
          lockoutTime: u.lockoutTime,
          whenCreated: u.whenCreated,
          pwdLastSet: u.pwdLastSet,
          userAccountControl: u.userAccountControl,
          employeeID: u.employeeID,
          description: u.description,
          sn: u.sn  

        }))
      });
    });
  } catch (error) {
    console.log(error);
  }
};


exports.getAllADGroups = (req, res) => {
  try {
    const { ouName } = req.query;
    const attributes = ['cn', 'description', 'distinguishedName', 'objectCategory'];

    const adstructure = {
      filter: '(objectClass=group)',
      attributes
    };

    ad.findGroups(adstructure, (err, groups) => {
      if (err) {
        console.error("Error fetching AD groups:", err);
        return res.status(500).json({ error: "Failed to fetch AD groups" });
      }

      if (!groups || groups.length === 0) {
        return res.status(404).json({ message: "No groups found" });
      }

      let filteredGroups;
      if (ouName) {
        const ouPattern = `OU=${ouName},`;
        filteredGroups = groups.filter(g =>
          g.distinguishedName && g.distinguishedName.includes(ouPattern)
        );
      } else {
        filteredGroups = groups.filter(g =>
          g.distinguishedName && g.distinguishedName.includes("OU=")
        );
      }

      if (filteredGroups.length === 0) {
        return res.status(404).json({ message: ouName ? `No groups found under OU=${ouName}` : "No groups found under any OU" });
      }

      return res.status(200).json({
        message: ouName ? `Groups under OU=${ouName} fetched successfully` : "Groups under all OUs fetched successfully",
        groups: filteredGroups.map(u => ({
          cn: u.cn,
          description: u.description,
          distinguishedName: u.distinguishedName,
          objectCategory: u.objectCategory
        }))
      });
    });
  } catch (error) {
    console.error("Unexpected error:", error);
    res.status(500).json({ error: "An unexpected error occurred" });
  }
};

exports.Authenticate = async (req,res,next) => {
  let { username , password} = req.body;
  try{
    if (!username || !password){
      res.status(401).json({
        message: "usernanem and password required"
      })
    }
    else
      {
     ad.authenticate(username, password, function(err,auth) {
  if (err) {
    console.log('ERROR: '+JSON.stringify(err));
    return;
  }

  if (auth) {
    res.status(200).json({
      status: "Success",
      Message: "User is authenticated"
    })
    console.log('Authenticated!');
  }
  else {
    res.status(500).json({
      status: "Failed",
      Message: "Failed authentication"
    })
    console.log('Authentication failed!');
  }
});
    }
  }
  catch(error){
    console.log(error)
  }
}


async function buildADTree(ad, filters = {}) {
  const baseDN = ad.baseDN;
  const domain = baseDN.split(',').map(p => p.replace(/^DC=/i, '')).join('.');

  function escapeLDAP(value = '') {
    return String(value)
      .replace(/\\/g, '\\5c')
      .replace(/\*/g, '\\2a')
      .replace(/\(/g, '\\28')
      .replace(/\)/g, '\\29')
      .replace(/\0/g, '\\00')
      .replace(/\//g, '\\2f')
      .replace(/,/g, '\\2c')
      .replace(/=/g, '\\3d')
      .replace(/\+/g, '\\2b')
      .replace(/"/g, '\\22')
      .replace(/>/g, '\\3e')
      .replace(/</g, '\\3c')
      .replace(/;/g, '\\3b');
  }

  const toArray = v => (Array.isArray(v) ? v : (v ? [v] : []));
  const adFind = opts => new Promise((res, rej) => ad.find(opts, (err, r) => err ? rej(err) : res(r)));
  const adFindGroups = opts => new Promise((res, rej) => ad.findGroups(opts, (err, r) => err ? rej(err) : res(r)));
  const adFindUsers = opts => new Promise((res, rej) => ad.findUsers(opts, (err, r) => err ? rej(err) : res(r)));

  const { ouName, groupName, minGroupDepth, groupDepthGt, groupDepthLt, minMembers } = filters || {};

  function getGroupDepth(group) {
    if (!group || !Array.isArray(group.groups) || group.groups.length === 0) return 1;
    return 1 + Math.max(...group.groups.map(getGroupDepth));
  }

  function groupPassesFilters(group) {
    if (!group) return false;
    const depth = getGroupDepth(group);
    if (minGroupDepth && depth < parseInt(minGroupDepth, 10)) return false;
    if (groupDepthGt && depth <= parseInt(groupDepthGt, 10)) return false;
    if (groupDepthLt && depth >= parseInt(groupDepthLt, 10)) return false;
    if (minMembers && (group.members?.length || 0) < parseInt(minMembers, 10)) return false;
    return true;
  }

  function normalizeFindResult(result) {
    if (!result) return [];
    if (Array.isArray(result)) return result;
    if (result.other && Array.isArray(result.other)) return result.other;
    return [result];
  }

  async function getGroupDetails(groupOrObj) {
  if (groupOrObj && typeof groupOrObj === 'object' && (groupOrObj.cn || groupOrObj.dn || groupOrObj.distinguishedName || groupOrObj.name)) {
    return {
      dn: groupOrObj.dn || groupOrObj.distinguishedName,
      name: groupOrObj.cn || groupOrObj.sAMAccountName || groupOrObj.name,
      description: groupOrObj.description || '' 
    };
  }
  const groupDN = typeof groupOrObj === 'string' ? groupOrObj : (groupOrObj && (groupOrObj.dn || groupOrObj.distinguishedName));
  if (!groupDN) return { dn: groupDN, name: groupDN, description: '' };

  const safe = escapeLDAP(groupDN);
  const groupsRaw = await adFindGroups({
    filter: `(&(objectClass=group)(distinguishedName=${safe}))`,
    baseDN,
    scope: 'sub',
    attributes: ['distinguishedName', 'sAMAccountName', 'cn', 'description'] // explicitly request description
  });

  const arr = toArray(groupsRaw);
  const g = arr[0]; // take the first match
  if (!g) return { dn: groupDN, name: groupDN, description: '' };

  return {
    dn: g.dn || g.distinguishedName,
    name: g.cn || g.sAMAccountName || g.name,
    description: g.description || ''
  };
}

  async function computeEscalationPaths() {
    const allGroups = await new Promise((resolve, reject) => {
      ad.findGroups(
        { baseDN, scope: 'sub', filter: '(objectCategory=group)', attributes: ['distinguishedName','sAMAccountName','member'] },
        (err, groups) => err ? reject(err) : resolve(groups || [])
      );
    });

    const allUsers = await new Promise((resolve, reject) => {
      ad.findUsers(
        '(&(objectClass=user)(!(objectClass=computer)))',
        ['cn','sAMAccountName','distinguishedName','mail','title','department'],
        (err, users) => err ? reject(err) : resolve(users || [])
      );
    });

    const userDNMap = {};
    allUsers.forEach(u => {
      if (u.distinguishedName) userDNMap[u.distinguishedName.toLowerCase()] = u;
    });

    const groupDNMap = {};
    allGroups.forEach(g => {
      const dn = (g.distinguishedName || g.dn || '').toLowerCase();
      if (!dn) return;
      groupDNMap[dn] = {
        ...g,
        members: Array.isArray(g.member) ? g.member : g.member ? [g.member] : []
      };
    });

    const privilegedGroups = ['Domain Admins','Enterprise Admins','Administrators','Schema Admins'];
    const userEscalationMap = {};

    function traverseGroup(groupDN, path = []) {
      const group = groupDNMap[(groupDN || '').toLowerCase()];
      if (!group) return;
      const currentPath = [...path, group.sAMAccountName];

      group.members.forEach(memberDN => {
        const lowerDN = (memberDN || '').toLowerCase();
        if (groupDNMap[lowerDN]) {
          traverseGroup(lowerDN, currentPath);
        } else if (userDNMap[lowerDN]) {
          const username = (userDNMap[lowerDN].sAMAccountName || '').toLowerCase();
          if (!userEscalationMap[username]) userEscalationMap[username] = [];
          userEscalationMap[username].push(currentPath);
        }
      });
    }

    allGroups.forEach(g => {
      if (privilegedGroups.includes(g.sAMAccountName)) {
        traverseGroup(g.distinguishedName || g.dn, []);
      }
    });

    return { userEscalationMap };
  }

  const { userEscalationMap } = await computeEscalationPaths();

  async function fetchGroupHierarchy(groupObj, visited = new Set()) {
    const groupDN = (groupObj && (groupObj.dn || groupObj.distinguishedName)) || (typeof groupObj === 'string' ? groupObj : null);
    if (!groupDN) return null;

    const key = String(groupDN).toLowerCase();
    if (visited.has(key)) {
      const gd = await getGroupDetails(groupObj);
      return { dn: gd.dn, name: gd.name, members: [], groups: [] };
    }
    visited.add(key);

    const gd = await getGroupDetails(groupObj);
    const safeDN = escapeLDAP(groupDN);

    const usersRaw = await adFindUsers({ filter: `(&(objectClass=user)(memberOf=${safeDN}))`, baseDN, scope: 'sub' });
    const members = toArray(usersRaw).map(u => {
      const username = u.sAMAccountName?.toLowerCase();
      const pathsForThisGroup = (userEscalationMap[username] || []).filter(
        path => path[path.length - 1] === gd.name
      );

      return {
        name: u.cn,
        email: u.mail,
        samAccountName: u.sAMAccountName,
        title: u.title,
        department: u.department,
        escalationPath: pathsForThisGroup.length ? pathsForThisGroup.map(p => [...p].reverse()) : null
      };
    });

    const childGroupsRaw = await adFindGroups({ filter: `(&(objectClass=group)(memberOf=${safeDN}))`, baseDN, scope: 'sub' });
    const childGroups = toArray(childGroupsRaw);

    const jobs = childGroups.map(ng => fetchGroupHierarchy(ng, new Set(visited)));
    const groups = (await Promise.all(jobs)).filter(Boolean);

    return {
      dn: gd.dn,
      name: gd.name,
      description: gd.description,
      members,
      groups
    };
  }

  async function buildOUTree(ouObj) {
    const ouDN = ouObj.dn || ouObj.distinguishedName || '';
    const ouClean = ouObj.ou || ouObj.cn || ouObj.name || (() => {
      const m = /OU=([^,]+)/i.exec(ouDN);
      return m ? m[7] : ouDN;
    })();

    const usersRaw = await adFindUsers({ filter: '(objectClass=user)', baseDN: ouDN, scope: 'one' });
    const users = toArray(usersRaw).map(u => ({
      name: u.cn,
      email: u.mail,
      samAccountName: u.sAMAccountName,
      title: u.title,
      department: u.department
    }));

    const groupsRaw = await adFindGroups({ filter: '(objectClass=group)', baseDN: ouDN, scope: 'one' });
    const groupsHere = toArray(groupsRaw);

    let groups = (await Promise.all(groupsHere.map(g => fetchGroupHierarchy(g, new Set())))).filter(Boolean);

    if (minGroupDepth || groupDepthGt || groupDepthLt || minMembers) {
      groups = groups.filter(groupPassesFilters);
    }

    const compResult = await adFind({
      filter: '(objectClass=computer)', baseDN: ouDN, scope: 'one',
      attributes: ['cn', 'dNSHostName', 'operatingSystem', 'operatingSystemVersion', 'lastLogonTimestamp', 'sAMAccountName']
    });
    const computersRaw = toArray(compResult?.other || compResult || []);
    const computers = toArray(computersRaw).map(c => ({
      name: c.cn,
      host: c.dNSHostName,
      os: c.operatingSystem,
      osVersion: c.operatingSystemVersion,
      lastLogonTimestamp: c.lastLogonTimestamp,
      samAccountName: c.sAMAccountName
    }));

    return {
      ou: ouClean,
      dn: ouDN,
      users,
      groups,
      computers
    };
  }

  let ous = [];

  if (ouName) {
    const safe = escapeLDAP(ouName);
    const ousRaw = await adFind({
      filter: `(&(objectClass=organizationalUnit)(ou=${safe}))`,
      baseDN, scope: 'sub', attributes: ['dn', 'ou', 'cn']
    });
    ous = normalizeFindResult(ousRaw);
  } else {
    const ousRaw = await adFind({
      filter: '(objectClass=organizationalUnit)',
      baseDN, scope: 'sub', attributes: ['dn', 'ou', 'cn']
    });
    ous = normalizeFindResult(ousRaw);
  }

  const ouTrees = await Promise.all(ous.map(o => buildOUTree(o)));

  return { domain, tree: ouTrees };
}

exports.getADOrganizationTree = async (req, res) => {
  try {
    const {
      ouName,
      groupName,
      memberName,
      minGroupDepth,
      minMembers,
      groupDepthGt,
      groupDepthLt
    } = req.body || {};

    const toArrayLower = v =>
      v == null
        ? []
        : (Array.isArray(v) ? v : [v]).map(x => String(x).toLowerCase());

    const ouNames = toArrayLower(ouName);
    const groupNames = toArrayLower(groupName);
    const memberNames = toArrayLower(memberName);

    const toNumArray = v =>
      v == null
        ? []
        : (Array.isArray(v) ? v : [v]).map(Number).filter(n => !Number.isNaN(n));

    const minGroupDepthVals = toNumArray(minGroupDepth);
    const groupDepthGtVals = toNumArray(groupDepthGt);
    const groupDepthLtVals = toNumArray(groupDepthLt);
    const minMembersVals = toNumArray(minMembers);

    const treeResult = await buildADTree(ad, {
      ouName: null, // we'll filter locally
      groupName: null,
      minGroupDepth,
      minMembers,
      groupDepthGt,
      groupDepthLt
    });

    if (!treeResult || !treeResult.tree || treeResult.tree.length === 0) {
      return res.status(404).json({ message: "No matching organization tree found" });
    }

    function indexByDn(groups, map = new Map()) {
      for (const g of groups || []) {
        if (g.dn) map.set(g.dn, g);
        indexByDn(g.groups, map);
      }
      return map;
    }

    function cloneSubtree(original) {
      return {
        ...original,
        groups: (original.groups || []).map(cloneSubtree)
      };
    }

    function selectByName(groups, namesLC, originalIndex) {
      const out = [];
      for (const g of groups || []) {
        const gName = (g.name || "").toLowerCase();
        if (namesLC.includes(gName)) {
          const original = g.dn ? originalIndex.get(g.dn) : g;
          out.push(cloneSubtree(original));
          continue;
        }
        const selectedChildren = selectByName(g.groups || [], namesLC, originalIndex);
        if (selectedChildren.length) {
          out.push({ ...g, groups: selectedChildren });
        }
      }
      return out;
    }

    function annotateDepth(group) {
      if (!group || !Array.isArray(group.groups) || group.groups.length === 0) {
        group.__depth = 1;
        return 1;
      }
      const childDepths = group.groups.map(annotateDepth);
      const d = 1 + Math.max(...childDepths);
      group.__depth = d;
      return d;
    }

    function selectPromoted(groups, predicate, originalIndex) {
      const out = [];
      for (const g of groups || []) {
        const matchesHere = predicate(g.__depth);
        if (matchesHere) {
          const original = g.dn ? originalIndex.get(g.dn) : g;
          out.push(cloneSubtree(original));
          continue;
        }
        const selectedChildren = selectPromoted(g.groups || [], predicate, originalIndex);
        if (selectedChildren.length) {
          out.push({ ...g, groups: selectedChildren });
        }
      }
      return out;
    }

    let filteredTree = treeResult.tree;

    if (ouNames.length > 0) {
      filteredTree = filteredTree.filter(ou => ouNames.includes(String(ou.ou || "").toLowerCase()));
      if (!filteredTree.length) {
        return res.status(404).json({ message: `No such OU(s) found: ${ouNames.join(", ")}` });
      }
    }

    if (groupNames.length > 0) {
      filteredTree = filteredTree.map(ou => {
        const originalIndex = indexByDn(ou.groups || [], new Map());
        const selected = selectByName(ou.groups || [], groupNames, originalIndex);
        return { ou: ou.ou, groups: selected };
      }).filter(ou => (ou.groups && ou.groups.length));
      if (!filteredTree.length) {
        return res.status(404).json({ message: `No such group(s) found: ${groupNames.join(", ")}` });
      }
    }

    const enforceBoth = false;
    const depthFilterActive = ((groupNames.length === 0) || enforceBoth)
      && (minGroupDepthVals.length > 0 || groupDepthGtVals.length > 0 || groupDepthLtVals.length > 0);

    if (depthFilterActive) {
      const minD = minGroupDepthVals.length ? Math.max(...minGroupDepthVals) : null;
      const gtD = groupDepthGtVals.length ? Math.max(...groupDepthGtVals) : null;
      const ltD = groupDepthLtVals.length ? Math.min(...groupDepthLtVals) : null;

      const pred = d => {
        if (minD !== null && d < minD) return false;
        if (gtD !== null && d <= gtD) return false; 
        if (ltD !== null && d >= ltD) return false; 
        return true;
      };

      const annotated = filteredTree.map(ou => ({
        ...ou,
        groups: (ou.groups || []).map(g => JSON.parse(JSON.stringify(g)))
      }));

      annotated.forEach(ou => (ou.groups || []).forEach(annotateDepth));

      const result = annotated.map((ou, i) => {
        const originalIndex = indexByDn(filteredTree[i].groups || [], new Map());
        return {
          ...ou,
          groups: selectPromoted(ou.groups || [], pred, originalIndex)
        };
      });

      filteredTree = result.filter(ou => (ou.groups && ou.groups.length));
    }

    if (minMembersVals.length > 0) {
      const minM = Math.max(...minMembersVals);
      const pruneByMembers = groups => {
        const out = [];
        for (const g of groups || []) {
          const prunedChildren = pruneByMembers(g.groups);
          const ok = ((g.members?.length || 0) >= minM);
          if (ok || prunedChildren.length) {
            out.push({ ...g, groups: prunedChildren });
          }
        }
        return out;
      };
      filteredTree = filteredTree
        .map(ou => ({ ...ou, groups: pruneByMembers(ou.groups) }))
        .filter(ou => (ou.groups && ou.groups.length));
    }

    if (memberNames.length > 0) {
      const results = [];
      for (const ou of filteredTree) {
        const matchedGroups = [];
        for (const group of ou.groups || []) {
          const matchedMembers = (group.members || []).filter(m => {
            const mName = (m.name || "").toLowerCase();
            const mSam = (m.samAccountName || "").toLowerCase();
            const mEmail = (m.email || "").toLowerCase();
            return memberNames.some(n => mName.includes(n) || mSam.includes(n) || mEmail.includes(n));
          });
          if (matchedMembers.length) {
            matchedGroups.push({ name: group.name, dn: group.dn, members: matchedMembers });
          }
        }
        if (matchedGroups.length) {
          results.push({ ou: ou.ou, groups: matchedGroups });
        }
      }
      if (!results.length) {
        return res.status(404).json({ message: `No such member(s) found: ${memberNames.join(", ")}` });
      }
      filteredTree = results;
    }

    const finalTree = { domain: treeResult.domain, tree: filteredTree };
    return res.status(200).json({ message: "Organization tree fetched successfully", tree: finalTree });

  } catch (error) {
    console.error("Error fetching AD organization tree:", error);
    return res.status(500).json({ error: "Failed to fetch AD organization tree" });
  }
};

// exports.getADOrganizationTree = async (req, res) => {
//   try {
//     const { ouName, groupName,memberName, minGroupDepth, minMembers, groupDepthGt, groupDepthLt } = req.query;

//     const treeResult = await buildADTree(ad, { 
//       ouName, 
//       groupName: null, 
//       minGroupDepth, 
//       minMembers, 
//       groupDepthGt, 
//       groupDepthLt 
//     });

//     if (!treeResult || !treeResult.tree || treeResult.tree.length === 0) {
//       return res.status(404).json({ message: "No matching organization tree found" });
//     }

//     function getGroupDepth(group) {
//       if (!group || !Array.isArray(group.groups) || group.groups.length === 0) return 1;
//       return 1 + Math.max(...group.groups.map(getGroupDepth));
//     }

//     function annotateDepth(group) {
//       if (!group || !Array.isArray(group.groups) || group.groups.length === 0) {
//         group.__depth = 1;
//         return 1;
//       }
//       const childDepths = group.groups.map(annotateDepth);
//       const d = 1 + Math.max(...childDepths);
//       group.__depth = d;
//       return d;
//     }

//     function indexByDn(groups, map = new Map()) {
//       for (const g of groups || []) {
//         if (g.dn) map.set(g.dn, g);
//         indexByDn(g.groups, map);
//       }
//       return map;
//     }

//     function cloneSubtree(original) {
//       return {
//         ...original,
//         groups: (original.groups || []).map(cloneSubtree)
//       };
//     }

//     function selectPromoted(groups, predicate, originalIndex) {
//       const out = [];
//       for (const g of groups || []) {
//         const matchesHere = predicate(g.__depth);
//         if (matchesHere) {
//           const original = g.dn ? originalIndex.get(g.dn) : g;
//           out.push(cloneSubtree(original));
//           continue;
//         }
//         const selectedChildren = selectPromoted(g.groups || [], predicate, originalIndex);
//         if (selectedChildren.length) {
//           out.push({
//             ...g,
//             groups: selectedChildren
//           });
//         }
//       }
//       return out;
//     }

//     function buildDepthPredicate({ minGroupDepth, groupDepthGt, groupDepthLt }) {
//       const minD = Number.isFinite(parseInt(minGroupDepth, 10)) ? parseInt(minGroupDepth, 10) : null;
//       const gtD  = Number.isFinite(parseInt(groupDepthGt, 10))  ? parseInt(groupDepthGt, 10)  : null;
//       const ltD  = Number.isFinite(parseInt(groupDepthLt, 10))  ? parseInt(groupDepthLt, 10)  : null;

//       return d => {
//         if (minD !== null && d < minD) return false;
//         if (gtD  !== null && d <= gtD) return false;
//         if (ltD  !== null && d >= ltD) return false;
//         return true;
//       };
//     }

//     function selectByName(groups, nameLC, originalIndex) {
//       const out = [];
//       for (const g of groups || []) {
//         const gName = (g.name || '').toLowerCase();
//         if (gName === nameLC) {
//           const original = g.dn ? originalIndex.get(g.dn) : g;
//           out.push(cloneSubtree(original));
//           continue;
//         }
//         const selectedChildren = selectByName(g.groups || [], nameLC, originalIndex);
//         if (selectedChildren.length) {
//           out.push({
//             ...g,
//             groups: selectedChildren
//           });
//         }
//       }
//       return out;
//     }

//     let filteredTree = treeResult.tree;
//     // if (memberName) {
//     //       const nameLC = memberName.toLowerCase();
//     //       const results = [];

//     //       for (const ou of filteredTree) {
//     //         const matchedGroups = [];

//     //         for (const group of ou.groups || []) {
//     //           const matchedMembers = (group.members || []).filter(
//     //             m => (m.name || "").toLowerCase().includes(nameLC) || 
//     //                 (m.samAccountName || "").toLowerCase().includes(nameLC) || 
//     //                 (m.email || "").toLowerCase().includes(nameLC)
//     //           );

//     //           if (matchedMembers.length) {
//     //             matchedGroups.push({
//     //               name: group.name,
//     //               dn: group.dn,
//     //               members: matchedMembers
//     //             });
//     //           }
//     //         }

//     //         if (matchedGroups.length) {
//     //           results.push({
//     //             ou: ou.ou,
//     //             groups: matchedGroups
//     //           });
//     //         }
//     //       }

//     //       if (!results.length) {
//     //         return res.status(404).json({
//     //           message: `No such member '${memberName}' found in any OU`
//     //         });
//     //       }

//     //       return res.status(200).json({
//     //         message: "Organization tree fetched successfully",
//     //         tree: {
//     //           domain: treeResult.domain,
//     //           tree: results
//     //         }
//     //       });
//     //     }

//     if (ouName && groupName) {
//       const nameLC = groupName.toLowerCase();
//       const selectedOUs = filteredTree.filter(
//         ou => ou.ou.toLowerCase() === ouName.toLowerCase()
//       );

//       if (!selectedOUs.length) {
//         return res.status(404).json({ 
//           message: `No such OU found: ${ouName}` 
//         });
//       }

//       const resultOUs = selectedOUs.map(ou => {
//         const matchedGroups = (ou.groups || []).filter(
//           g => g.name.toLowerCase() === nameLC
//         );

//         return {
//           ou: ou.ou,
//           groups: matchedGroups
//         };
//       }).filter(ou => ou.groups && ou.groups.length);

//       if (!resultOUs.length) {
//         return res.status(404).json({ 
//           message: `No such group '${groupName}' found in '${ouName}'` 
//         });
//       }

//       filteredTree = resultOUs;
//     }


//     else if (groupName) {
//       const nameLC = groupName.toLowerCase();
//       filteredTree = filteredTree.map(ou => {
//         const originalIndex = indexByDn(ou.groups || [], new Map());
//         const selected = selectByName(ou.groups || [], nameLC, originalIndex);
//         return { ou: ou.ou, groups: selected };
//       });
//       filteredTree = filteredTree.filter(ou => (ou.groups && ou.groups.length));
//     }


//     const enforceBoth = false; 
//     const depthFilterActive = (!groupName || enforceBoth) && Boolean(minGroupDepth || groupDepthGt || groupDepthLt);
//     if (depthFilterActive) {
//       const pred = buildDepthPredicate({ minGroupDepth, groupDepthGt, groupDepthLt });

//       const annotated = filteredTree.map(ou => ({
//         ...ou,
//         groups: (ou.groups || []).map(g => JSON.parse(JSON.stringify(g)))
//       }));

//       annotated.forEach(ou => (ou.groups || []).forEach(annotateDepth));

//       const result = annotated.map((ou, i) => {
//         const originalIndex = indexByDn(filteredTree[i].groups || [], new Map());
//         return {
//           ...ou,
//           groups: selectPromoted(ou.groups || [], pred, originalIndex)
//         };
//       });

//       filteredTree = result.filter(ou => (ou.groups && ou.groups.length));
//     }

//     if (minMembers) {
//       const minM = parseInt(minMembers, 10);
//       const pruneByMembers = groups => {
//         const out = [];
//         for (const g of groups || []) {
//           const prunedChildren = pruneByMembers(g.groups);
//           const ok = ((g.members?.length || 0) >= minM);
//           if (ok || prunedChildren.length) {
//             out.push({ ...g, groups: prunedChildren });
//           }
//         }
//         return out;
//       };
//       filteredTree = filteredTree
//         .map(ou => ({ ...ou, groups: pruneByMembers(ou.groups) }))
//         .filter(ou => (ou.groups && ou.groups.length));
//     }

//     if (memberName) {
//   const nameLC = memberName.toLowerCase();
//   const results = [];

//   for (const ou of filteredTree) {
//     const matchedGroups = [];

//     for (const group of ou.groups || []) {
//       const matchedMembers = (group.members || []).filter(
//         m => (m.name || "").toLowerCase().includes(nameLC) || 
//              (m.samAccountName || "").toLowerCase().includes(nameLC) || 
//              (m.email || "").toLowerCase().includes(nameLC)
//       );

//       if (matchedMembers.length) {
//         matchedGroups.push({
//           name: group.name,
//           dn: group.dn,
//           members: matchedMembers
//         });
//       }
//     }

//     if (matchedGroups.length) {
//       results.push({
//         ou: ou.ou,
//         groups: matchedGroups
//       });
//     }
//   }

//   if (!results.length) {
//     return res.status(404).json({
//       message: `No such member '${memberName}' found`
//     });
//   }

//   filteredTree = results;
// }
//     const finalTree = {
//       domain: treeResult.domain,
//       tree: filteredTree
//     };

//     return res.status(200).json({
//       message: "Organization tree fetched successfully",
//       tree: finalTree
//     });

//   } catch (error) {
//     console.error("Error fetching AD organization tree:", error);
//     return res.status(500).json({ error: "Failed to fetch AD organization tree" });
//   }
// };


exports.getADUsersByStatus = async (req, res) => {
  try {
    const attributes = [
      'cn','mail','sAMAccountName','department','userPrincipalName',
      'lockoutTime','whenCreated','pwdLastSet','userAccountControl',
      'employeeID','description','sn','badPwdCount','lastLogonTimestamp',
      'accountExpires','memberOf','sidHistory','objectSid','primaryGroupID'
    ];

    const privilegedGroups = [
      'Domain Admins','Enterprise Admins','Administrators','Schema Admins',
      'Account Operators','Backup Operators','Server Operators','Print Operators'
    ];

    const fetchGroupMembers = (groupName) => {
      return new Promise((resolve, reject) => {
        ad.getUsersForGroup(groupName, (err, users) => {
          if (err) return reject(err);
          resolve(users || []);
        });
      });
    };

    const privilegedUsersSet = new Set();
    for (const group of privilegedGroups) {
      const members = await fetchGroupMembers(group);
      members.forEach(u => privilegedUsersSet.add((u.sAMAccountName || '').toLowerCase()));
    }
    privilegedUsersSet.add('administrator');
    privilegedUsersSet.add('root');

    const fetchUsers = (filter) => new Promise((resolve, reject) => {
      ad.findUsers(filter, attributes, (err, users) => err ? reject(err) : resolve(users || []));
    });

    const mapUser = (u) => ({
      email: u.mail,
      username: u.sAMAccountName,
      fullName: u.cn,
      memberOf: u.memberOf,
      lockoutTime: u.lockoutTime,
      lastLogonTimestamp: u.lastLogonTimestamp,
      userAccountControl: u.userAccountControl,
      pwdLastSet: u.pwdLastSet,
      accountExpires: u.accountExpires
    });

    const now = new Date();
    const fileTimeEpoch = new Date(1601,0,1).getTime();
    const nowFileTime = Math.floor((now.getTime() - fileTimeEpoch) * 10000);
    const ninetyDaysAgoFileTime = nowFileTime - (90*24*60*60*10000000);

    const filters = {
      disabled: '(&(objectClass=user)(userAccountControl:1.2.840.113556.1.4.803:=2))',
      stale: `(&(objectClass=user)(lastLogonTimestamp<=${ninetyDaysAgoFileTime}))`,
      expired: '(&(objectClass=user)(accountExpires<=1)(accountExpires>=0))',
      neverExpires: '(&(objectClass=user)(userAccountControl:1.2.840.113556.1.4.803:=65536))',
      oldPassword: `(&(objectClass=user)(pwdLastSet<=${ninetyDaysAgoFileTime}))`,
      badLogons: '(&(objectClass=user)(badPwdCount>=1))',
      neverChangedPassword: '(&(objectClass=user)(pwdLastSet=0))',
      sidHistory: '(&(objectClass=user)(sidHistory=*))'
    };

    const riskWeights = {
      disabled: 1,
      stale: 2,
      expired: 3,
      neverExpires: 2,
      oldPassword: 3,
      badLogons: 2,
      neverChangedPassword: 4,
      sidHistory: 5
    };

    const getSeverity = (percent) => {
      if (percent===0) return "None";
      if (percent<=20) return "Low";
      if (percent<=50) return "Medium";
      if (percent<=75) return "High";
      return "Critical";
    };

    const allUsersRaw = await fetchUsers('(&(objectClass=user)(!(objectClass=computer)))');
    const allMapped = allUsersRaw.map(mapUser);

    const privilegedUsersAll = allMapped.filter(u => privilegedUsersSet.has((u.username||'').toLowerCase()));
    const nonPrivilegedUsersAll = allMapped.filter(u => !privilegedUsersSet.has((u.username||'').toLowerCase()));

    const computeStatus = async (users) => {
      let weightedRisk = 0;
      const statusResults = {};

      const userMap = new Map(users.map(u => [ (u.username||'').toLowerCase(), u ]));

      for (const [status, filter] of Object.entries(filters)) {
        const matchedRaw = await fetchUsers(filter);
        const matchedMapped = matchedRaw.map(mapUser);

        const affectedUsers = matchedMapped.filter(u => userMap.has((u.username||'').toLowerCase()));
        const affectedCount = affectedUsers.length;
        weightedRisk += (riskWeights[status]||1) * affectedCount;

        const totalUsers = users.length;
        const riskExposure = totalUsers>0 ? (affectedCount/totalUsers)*100 : 0;

        statusResults[status] = {
          count: affectedCount,
          affected: `${affectedCount} of ${totalUsers}`,
          riskExposure,
          severity: getSeverity(riskExposure),
          users: affectedUsers
        };
      }

      const maxWeight = Math.max(...Object.values(riskWeights));
      const overallRisk = users.length>0 ? (weightedRisk / (users.length * maxWeight)) * 100 : 0;

      return { statusResults, overallRisk: Math.min(overallRisk, 100) };
    };

    const privilegedData = await computeStatus(privilegedUsersAll);
    const nonPrivilegedData = await computeStatus(nonPrivilegedUsersAll);

    return res.status(200).json({
      message: "Users by status fetched successfully with privileged groups",
      privileged: privilegedData.statusResults,
      nonPrivileged: nonPrivilegedData.statusResults,
      overallRiskScore: {
        privileged: { value: privilegedData.overallRisk.toFixed(2), severity: getSeverity(privilegedData.overallRisk) },
        nonPrivileged: { value: nonPrivilegedData.overallRisk.toFixed(2), severity: getSeverity(nonPrivilegedData.overallRisk) }
      },
      totalUsers: allMapped.length
    });

  } catch(err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Unexpected error occurred" });
  }
};


exports.getADComputersByStatus = async (req, res) => {
  try {
    const attributes = [
      'cn', 'name', 'sAMAccountName', 'operatingSystem', 'description',
      'lastLogonTimestamp', 'whenCreated', 'pwdLastSet', 'userAccountControl',
      'accountExpires', 'memberOf', 'dNSHostName'
    ];

    const fetchComputers = (filter) => {
      return new Promise((resolve, reject) => {
        ad.find({ baseDN: ad.baseDN, scope: 'sub', filter, attributes }, (err, result) => {
          if (err) return reject(err);
          const arr = Array.isArray(result) ? result
                    : (result?.entries && Array.isArray(result.entries)) ? result.entries
                    : (result?.other && Array.isArray(result.other)) ? result.other
                    : [];
          resolve(arr || []);
        });
      });
    };

    const mapComputer = (c) => ({
      name: c.cn,
      accountName: c.sAMAccountName,
      os: c.operatingSystem,
      description: c.description,
      lastLogonTimestamp: c.lastLogonTimestamp,
      whenCreated: c.whenCreated,
      pwdLastSet: c.pwdLastSet,
      accountExpires: c.accountExpires,
      dNSHostName: c.dNSHostName,
      userAccountControl: c.userAccountControl
    });

    const now = new Date();
    const fileTimeEpoch = new Date(1601, 0, 1).getTime();
    const nowFileTime = Math.floor((now.getTime() - fileTimeEpoch) * 10000);
    const ninetyDays = 90 * 24 * 60 * 60 * 10000000;
    const ninetyDaysAgoFileTime = nowFileTime - ninetyDays;

  const filters = {
    disabled: '(&(objectCategory=computer)(objectClass=computer)(userAccountControl:1.2.840.113556.1.4.803:=2))',
    neverLoggedOn: '(&(objectCategory=computer)(objectClass=computer)(!(lastLogonTimestamp=*)))',
    expired: '(&(objectCategory=computer)(objectClass=computer)(accountExpires<=1)(accountExpires>=0))',
    missingOS: '(&(objectCategory=computer)(objectClass=computer)(!(operatingSystem=*)))',
  };

  const riskWeights = {
    disabled: 4,
    neverLoggedOn: 3,
    expired: 5,
    missingOS: 2
  };


    const getSeverity = (percent) => {
      if (percent === 0) return "None";
      if (percent <= 20) return "Low";
      if (percent <= 50) return "Medium";
      if (percent <= 75) return "High";
      return "Critical";
    };

    const allComputers = await fetchComputers('(objectClass=computer)');
    const allMapped = allComputers.map(mapComputer);
    const totalComputers = allMapped.length;

    const results = [];
    let weightedRisk = 0;

    for (const [status, filter] of Object.entries(filters)) {
      const computers = await fetchComputers(filter);
      const mapped = computers.map(mapComputer);
      const count = mapped.length;

      const exposure = totalComputers > 0 ? (count / totalComputers) * 100 : 0;
      weightedRisk += (riskWeights[status] || 1) * count;

      results.push({
        status,
        count,
        affected: `${count} of ${totalComputers}`,
        riskExposure: parseFloat(exposure).toFixed(2),
        severity: getSeverity(exposure),
        computers: mapped
      });
    }

    const maxWeight = Math.max(...Object.values(riskWeights));
    const overallRisk = totalComputers > 0
      ? (weightedRisk / (totalComputers * maxWeight)) * 100
      : 0;

    return res.status(200).json({
      message: "Computers by status fetched successfully",
      totalComputers,
      results,
      overallRiskScore: {
        value: overallRisk.toFixed(2),
        severity: getSeverity(overallRisk)
      },
    });

  } catch (err) {
    console.error('Unexpected error:', err);
    return res.status(500).json({ error: 'An unexpected error occurred' });
  }
};








exports.getADGroupsWithMembers = async (req, res) => {
  try {
    const includeComputers = String(req.query.includeComputers || 'false') === 'true';

    const groupAttributes = ['cn', 'description', 'distinguishedName', 'objectCategory'];
    const memberAttributes = [
      'cn', 'name', 'mail', 'sAMAccountName', 'userPrincipalName',
      'objectClass', 'objectCategory', 'distinguishedName',
      'whenCreated', 'lastLogonTimestamp'
    ];

    const groups = await new Promise((resolve, reject) => {
      ad.findGroups({ filter: '(objectClass=group)', attributes: groupAttributes }, (err, list) => {
        if (err) return reject(err);
        const filtered = (list || []).filter(g =>
          g.distinguishedName && g.distinguishedName.includes('OU=')
        );
        resolve(filtered);
      });
    });

    const getOUName = (dn) => {
      const match = dn.match(/OU=([^,]+)/);
      return match ? match[1] : "Unknown OU";
    };

    const fetchMembers = async (groupDN) => {
      const userFilter = `(&(objectClass=user)(memberOf=${groupDN}))`;
      const computerFilter = `(&(objectClass=computer)(memberOf=${groupDN}))`;

      const users = await new Promise((resolve, reject) => {
        ad.find({ filter: userFilter, attributes: memberAttributes }, (err, result) => {
          if (err) return reject(err);
          resolve(result?.users || result?.other || []);
        });
      });

      if (includeComputers) {
        const comps = await new Promise((resolve, reject) => {
          ad.find({ filter: computerFilter, attributes: memberAttributes }, (err, result) => {
            if (err) return reject(err);
            resolve(result?.users || result?.other || []);
          });
        });
        return [...users, ...comps];
      }

      return users;
    };

    const ouWiseGroups = {};
    for (const g of groups) {
      const members = await fetchMembers(g.distinguishedName || g.dn || g.cn);
      const mappedMembers = members.map(u => ({
        cn: u.cn || u.name,
        sAMAccountName: u.sAMAccountName,
        userPrincipalName: u.userPrincipalName,
        mail: u.mail,
        distinguishedName: u.distinguishedName,
        objectClass: u.objectClass,
        objectCategory: u.objectCategory,
        whenCreated: u.whenCreated,
        lastLogonTimestamp: u.lastLogonTimestamp
      }));

      const ouName = getOUName(g.distinguishedName);
      if (!ouWiseGroups[ouName]) ouWiseGroups[ouName] = [];

      ouWiseGroups[ouName].push({
        cn: g.cn,
        description: g.description,
        distinguishedName: g.distinguishedName,
        objectCategory: g.objectCategory,
        memberCount: mappedMembers.length,
        members: mappedMembers
      });
    }

    let totalGroups = 0, groupsWithMembersCount = 0, emptyGroups = [];
    Object.entries(ouWiseGroups).forEach(([ou, grps]) => {
      totalGroups += grps.length;
      grps.forEach(g => {
        if (g.memberCount > 0) groupsWithMembersCount++;
        else emptyGroups.push({ ou, ...g });
      });
    });

    return res.status(200).json({
      message: "OU-wise Groups fetched successfully",
      totalGroups,
      groupsWithMembersCount,
      emptyGroupsCount: emptyGroups.length,
      emptyGroups,
      ouWiseGroups
    });
  } catch (err) {
    console.error('Error fetching OU groups:', err);
    return res.status(500).json({ error: 'Failed to fetch OU groups' });
  }
};


function asArray(result) {
  if (Array.isArray(result)) return result;
  if (result && Array.isArray(result.entries)) return result.entries;
  if (result && Array.isArray(result.objects)) return result.objects;
  return [];
}

function parseGpLink(gpLinkRaw) {
  if (!gpLinkRaw || typeof gpLinkRaw !== 'string') return [];
  const matches = gpLinkRaw.match(/\[LDAP:\/\/([^\]]+)\]/g) || [];
  return matches.map((m, idx) => {
    const inner = m.slice(7, -1);
    const parts = inner.split(';');
    const gpoDn = parts[0];
    const opt = Number(parts[1] || 0);
    const enforced = (opt & 2) === 2;
    const linkEnabled = (opt & 1) === 0;
    return { gpoDn, enforced, linkEnabled, order: idx + 1 };
  });
}

exports.getAllGPOs = async (req, res) => {
  try {
    const searchBase = ad.baseDN;
    const opts = {
      filter: '(objectClass=groupPolicyContainer)',
      scope: 'sub',
      attributes: ['displayName', 'name', 'cn', 'gPCFileSysPath', 'gPCWQLFilter', 'whenCreated'],
    };

    ad.find(opts, (err, results) => {
      if (err) {
        console.error('LDAP Search Error:', err);
        return res.status(500).json({ message: 'LDAP search failed', error: err });
      }

      const gpos = results.other || [];
      return res.status(200).json({
        message: 'GPOs fetched successfully',
        totalGPOs: gpos.length,
        gpos: gpos,
      });
    });
  } catch (error) {
    console.error('Error fetching GPOs:', error);
    res.status(500).json({ message: 'Unexpected error', error });
  }
};


exports.getDirectoryCounts = async (req, res) => {
  try {
    const includeComputers = String(req.query.includeComputers || 'false') === 'true';
    const inactiveDays = Number(req.query.inactiveDays || 30);

    const { domainou, tree } = await buildADTree(ad);
    const ouCount = tree.length;

    const domainDN = ad.baseDN || process.env.AD_BASE_DN || null;
    if (!domainDN) {
      return res.status(500).json({ error: 'baseDN is not configured on the AD client; set it in the AD config or AD_BASE_DN' });
    }

    const toDns = (dn) => {
      const m = String(dn).match(/DC=([^,]+)/gi);
      return m ? m.map(s => s.split('=')[1]).join('.') : dn;
    };
    const asArray = (x) =>
      Array.isArray(x) ? x
      : (x?.entries && Array.isArray(x.entries)) ? x.entries
      : (x?.users && Array.isArray(x.users)) ? x.users
      : (x?.groups && Array.isArray(x.groups)) ? x.groups
      : (x?.other && Array.isArray(x.other)) ? x.other
      : [];

    const getGroupOuPath = (dn) => {
      if (!dn) return null;
      const withoutFirstRdn = String(dn).replace(/^[^,]+,/, '');
      const parts = withoutFirstRdn.split(/,DC=/i);
      const ouPart = parts[0];
      return /(^|,)OU=/i.test(ouPart) ? ouPart : null;
    };

    const domain = toDns(domainDN);

    const allGroups = await new Promise((resolve, reject) => {
      ad.findGroups(
        { baseDN: domainDN, scope: 'sub', filter: '(objectCategory=group)', attributes: ['distinguishedName'] },
        (err, list) => err ? reject(err) : resolve(Array.isArray(list) ? list : [])
      );
    });

    const ouScopedGroups = (allGroups || []).filter(g =>
      (g.distinguishedName || g.dn || '').toUpperCase().includes('OU=')
    );

    const uniqueOuContainers = new Set();
    for (const g of ouScopedGroups) {
      const gDN = g.distinguishedName || g.dn;
      const ouPath = getGroupOuPath(gDN);
      if (ouPath) uniqueOuContainers.add(ouPath.toUpperCase());
    }
    const ouCountFromGroups = uniqueOuContainers.size;

    const fetchMemberCount = async (groupDN) => {
      const usersCount = await new Promise((resolve, reject) => {
        const filter = `(&(&(objectCategory=person)(objectClass=user))(memberOf=${groupDN}))`;
        ad.find({ baseDN: domainDN, scope: 'sub', filter, attributes: ['distinguishedName'] }, (err, result) => {
          if (err) return reject(err);
          resolve(asArray(result).length || 0);
        });
      });
      if (!includeComputers) return usersCount;
      const compsCount = await new Promise((resolve, reject) => {
        const filter = `(&(&(objectCategory=computer)(objectClass=computer))(memberOf=${groupDN}))`;
        ad.find({ baseDN: domainDN, scope: 'sub', filter, attributes: ['distinguishedName'] }, (err, result) => {
          if (err) return reject(err);
          resolve(asArray(result).length || 0);
        });
      });
      return usersCount + compsCount;
    };

    let groupsWithMembers = 0;
    let emptyGroups = 0;
    for (const g of ouScopedGroups) {
      const gDN = g.distinguishedName || g.dn;
      const count = await fetchMemberCount(gDN);
      if (count > 0) groupsWithMembers++;
      else emptyGroups++;
    }

    const totalUsersInDomain = await new Promise((resolve, reject) => {
      const filter = '(&(&(objectCategory=person)(objectClass=user))(sAMAccountName=*))';
      ad.find({ baseDN: domainDN, scope: 'sub', filter, attributes: ['distinguishedName'] }, (err, result) => {
        if (err) return reject(err);
        resolve(asArray(result).length || 0);
      });
    });

    const ouSearchCount = await new Promise((resolve, reject) => {
      ad.find(
        { baseDN: domainDN, scope: 'sub', filter: '(objectClass=organizationalUnit)', attributes: ['distinguishedName'] },
        (err, result) => err ? reject(err) : resolve(asArray(result).length || 0)
      );
    });
    const totalOUsInDomain = Math.max(ouSearchCount, ouCountFromGroups, ouCount);

    const fileTimeEpoch = new Date(1601, 0, 1).getTime();
    const toFileTime = (d) => Math.floor((d.getTime() - fileTimeEpoch) * 10000);
    const thresholdFT = toFileTime(new Date(Date.now() - inactiveDays * 86400000));

    const inactiveUsers30d = await new Promise((resolve, reject) => {
      const filter = `(&(&(objectCategory=person)(objectClass=user))(|(!(lastLogonTimestamp=*))(lastLogonTimestamp<=${thresholdFT})))`;
      ad.find({ baseDN: domainDN, scope: 'sub', filter, attributes: ['distinguishedName'] }, (err, result) => {
        if (err) return reject(err);
        resolve(asArray(result).length || 0);
      });
    });

    const inactiveComputers30d = await new Promise((resolve, reject) => {
      const filter = `(&(&(objectCategory=computer)(objectClass=computer))(|(!(lastLogonTimestamp=*))(lastLogonTimestamp<=${thresholdFT})))`;
      ad.find({ baseDN: domainDN, scope: 'sub', filter, attributes: ['distinguishedName'] }, (err, result) => {
        if (err) return reject(err);
        resolve(asArray(result).length || 0);
      });
    });

    const totalComputersInDomain = await (async (baseDN) => {
      const triedFilters = [
        '(&(objectCategory=computer)(objectClass=computer))',
        '(objectClass=computer)',
        '(objectCategory=computer)'
      ];

      const seen = new Set();

      for (const filter of triedFilters) {
        try {
          const res = await new Promise((resolve, reject) => {
            ad.find(
              { baseDN, scope: 'sub', filter, attributes: ['distinguishedName', 'sAMAccountName'] },
              (err, result) => (err ? reject(err) : resolve(result))
            );
          });

          const arr = Array.isArray(res) ? res
                    : (res?.entries && Array.isArray(res.entries)) ? res.entries
                    : (res?.other && Array.isArray(res.other)) ? res.other
                    : (res?.users && Array.isArray(res.users)) ? res.users
                    : [];

          arr.forEach(item => {
            const dn = item?.distinguishedName || item?.dn || item?.DN;
            if (dn) seen.add(String(dn).toLowerCase());
          });

          if (seen.size > 0) break; 
        } catch (err) {
          console.debug('computer-count search failed for filter', filter, err?.message || err);
        }
      }

      return seen.size;
    })(domainDN);


    const activeComputers30d = Math.max(0, totalComputersInDomain - inactiveComputers30d);

    return res.status(200).json({
      domain,
      totalOUsInDomain,
      totalUsersInDomain,
      totalGroupsUnderOUs: ouScopedGroups.length,
      groupsWithMembers,
      emptyGroups,
      totalComputersInDomain,
      inactiveUsers30d,
      inactiveComputers30d,
      activeComputers30d
    });
  } catch (err) {
    console.error('Error fetching directory counts:', err);
    return res.status(500).json({ error: 'Failed to fetch directory counts' });
  }
};


exports.getADUsersByLoginAndExpiry = (req, res) => {
  try {
    const attributes = [
      'cn', 'name', 'mail', 'sAMAccountName', 'department', 'userPrincipalName',
      'lastLogonTimestamp', 'badPwdCount', 'pwdLastSet', 'accountExpires'
    ];

    const fetchUsers = (filter) => {
      return new Promise((resolve, reject) => {
        ad.findUsers(filter, attributes, (err, users) => {
          if (err) return reject(err);
          resolve(users || []);
        });
      });
    };

    const mapUser = (u) => ({
      email: u.mail,
      username: u.sAMAccountName,
      department: u.department,
      accountName: u.sAMAccountName,
      principalName: u.userPrincipalName,
      fullName: u.cn,
      lastLogonTimestamp: u.lastLogonTimestamp,
      badPwdCount: u.badPwdCount,
      pwdLastSet: u.pwdLastSet,
      accountExpires: u.accountExpires
    });

    const now = new Date();
    const fileTimeEpoch = new Date(1601, 0, 1).getTime();
    const nowFileTime = Math.floor((now.getTime() - fileTimeEpoch) * 10000);

    const days30 = 30 * 24 * 60 * 60 * 10000000;
    const days7 = 7 * 24 * 60 * 60 * 10000000;

    const last30DaysFileTime = nowFileTime - days30;
    const next7DaysFileTime = nowFileTime + days7;

    const filters = {
      neverLoggedOn: '(&(objectClass=user)(!(lastLogonTimestamp=*)))',
      recentlyLoggedOn: `(&(objectClass=user)(lastLogonTimestamp>=${last30DaysFileTime}))`,
      recentlyBadLogons: `(&(objectClass=user)(badPwdCount>=1)(lastLogonTimestamp>=${last30DaysFileTime}))`,
      soonPasswordExpiry: `(&(objectClass=user)(pwdLastSet<=${last30DaysFileTime}))`, // This assumes pwdLastSet + policyDays = expiry
      soonAccountExpiry: `(&(objectClass=user)(accountExpires<=${next7DaysFileTime})(accountExpires>=${nowFileTime}))`
    };

    const promises = Object.keys(filters).map(async (key) => {
      const users = await fetchUsers(filters[key]);
      const mappedUsers = users.map(mapUser);
      return { status: key, count: mappedUsers.length, users: mappedUsers };
    });

    Promise.all(promises)
      .then((results) => {
        const response = {
          message: "Users by login and expiry details fetched successfully",
          statuses: results
        };
        if (results.every(r => r.count === 0)) {
          return res.status(404).json({ message: "No users found for the criteria" });
        }
        return res.status(200).json(response);
      })
      .catch((err) => {
        console.error("Error fetching AD users by login and expiry:", err);
        return res.status(500).json({ error: "Failed to fetch AD users by login and expiry" });
      });

  } catch (error) {
    console.error("Unexpected error:", error);
    res.status(500).json({ error: "An unexpected error occurred" });
  }
};

const PRIVILEGED_GROUPS = [
  "Domain Admins",
  "Enterprise Admins",
  "Administrators",
  "Schema Admins",
  "Account Operators",
  "Backup Operators",
  "Server Operators",
  "Print Operators"
];


exports.getUsersAttackPaths = async (req, res) => {
  try {
    const domainDN = ad.baseDN || process.env.AD_BASE_DN;
    if (!domainDN) return res.status(500).json({ error: 'baseDN not configured' });

    const allGroups = await new Promise((resolve, reject) => {
      ad.findGroups(
        {
          baseDN: domainDN,
          scope: 'sub',
          filter: '(objectCategory=group)',
          attributes: ['distinguishedName', 'sAMAccountName', 'member', 'description']
        },
        (err, groups) => err ? reject(err) : resolve(groups || [])
      );
    });

    const allUsers = await new Promise((resolve, reject) => {
      ad.findUsers(
        '(&(objectClass=user)(!(objectClass=computer)))',
        ['cn', 'sAMAccountName', 'mail', 'department', 'distinguishedName'],
        (err, users) => err ? reject(err) : resolve(users || [])
      );
    });

    const allComputers = await new Promise((resolve, reject) => {
      ad.find(
        {
          baseDN: domainDN,
          scope: 'sub',
          filter: '(objectClass=computer)',
          attributes: ['cn', 'distinguishedName', 'dNSHostName', 'operatingSystem', 'sAMAccountName']
        },
        (err, comps) => err ? reject(err) : resolve(comps?.other || comps || [])
      );
    });

    const userDNMap = {};
    allUsers.forEach(u => {
      if (u.distinguishedName) userDNMap[u.distinguishedName.toLowerCase()] = u;
    });

    const computerDNMap = {};
    (allComputers || []).forEach(c => {
      if (c.distinguishedName) computerDNMap[c.distinguishedName.toLowerCase()] = c;
    });

    const groupDNMap = {};
    allGroups.forEach(g => {
      const dn = (g.distinguishedName || g.dn || '').toLowerCase();
      if (!dn) return;
      groupDNMap[dn] = {
        dn: g.distinguishedName || g.dn,
        name: g.sAMAccountName || g.cn || '',
        description: g.description || '',
        members: Array.isArray(g.member) ? g.member : (g.member ? [g.member] : [])
      };
    });

    const memberToGroups = {};
    for (const [groupDNLower, gObj] of Object.entries(groupDNMap)) {
      for (const mem of (gObj.members || [])) {
        if (!mem) continue;
        const memLower = String(mem).toLowerCase();
        if (!memberToGroups[memLower]) memberToGroups[memLower] = new Set();
        memberToGroups[memLower].add(groupDNLower);
      }
    }

    const privilegedNames = ['Domain Admins','Enterprise Admins','Administrators','Schema Admins']
      .map(n => n.toLowerCase());

    const isGroupPrivileged = (groupDN) => {
      if (!groupDN) return false;
      const g = groupDNMap[String(groupDN).toLowerCase()];
      if (!g) return false;
      return privilegedNames.includes((g.name || '').toLowerCase());
    };
   
    const findPathsForUser = (userDNLower) => {
      const results = [];
      const seenGlobal = new Set(); 

      const dfs = (currentMemberDNLower, pathGroups = [], visitedGroups = new Set()) => {
        const parentGroups = memberToGroups[currentMemberDNLower];
        if (!parentGroups || parentGroups.size === 0) return;

        for (const parentGroupDNLower of parentGroups) {
          if (visitedGroups.has(parentGroupDNLower)) continue; 

          const newVisited = new Set(visitedGroups);
          newVisited.add(parentGroupDNLower);

          const newPath = [...pathGroups, parentGroupDNLower]; 

          if (isGroupPrivileged(parentGroupDNLower)) {
            const key = newPath.join('|');
            if (!seenGlobal.has(key)) {
              results.push(newPath.slice());
              seenGlobal.add(key);
            }
          }

          dfs(parentGroupDNLower, newPath, newVisited);
        }
      };

      dfs(userDNLower, [], new Set());
      return results;
    };

    const builtinIgnore = new Set(['administrator', 'krbtgt', 'guest']);

    const usersWithPaths = [];

    for (const u of allUsers) {
      if (!u.distinguishedName) continue;
      const userDnLower = u.distinguishedName.toLowerCase();

      const sam = (u.sAMAccountName || '').toLowerCase();
      if (builtinIgnore.has(sam)) continue;

      const directParentGroups = memberToGroups[userDnLower] || new Set();
      let isDirectPrivileged = false;
      for (const parentG of directParentGroups) {
        if (isGroupPrivileged(parentG)) {
          isDirectPrivileged = true;
          break;
        }
      }
      if (isDirectPrivileged) {
        continue;
      }

      const rawPaths = findPathsForUser(userDnLower);
      if (!rawPaths || rawPaths.length === 0) continue;

      const formattedPaths = rawPaths.map(pathGroupDNs => {
        const groupsDetailed = pathGroupDNs.map(gdnLower => {
          const g = groupDNMap[gdnLower] || null;
          return {
            dn: g?.dn || gdnLower,
            name: g?.name || (g?.dn ? g.dn.split(',')[0].replace(/^CN=/i, '') : gdnLower),
            description: g?.description || '',
            isPrivileged: privilegedNames.includes((g?.name || '').toLowerCase())
          };
        });

        const computersSet = new Set();
        for (const gdnLower of pathGroupDNs) {
          const g = groupDNMap[gdnLower];
          if (!g) continue;
          for (const mem of (g.members || [])) {
            const memLower = String(mem || '').toLowerCase();
            if (computerDNMap[memLower]) computersSet.add(memLower);
          }
        }
        const computersDetailed = Array.from(computersSet).map(cdnLower => {
          const cd = computerDNMap[cdnLower];
          return {
            dn: cd?.distinguishedName || cdnLower,
            name: cd?.cn || (cdnLower ? cdnLower.split(',')[0] : cdnLower),
            host: cd?.dNSHostName || null,
            os: cd?.operatingSystem || null,
            samAccountName: cd?.sAMAccountName || null
          };
        });

        const readablePath = groupsDetailed.map(g => `${g.name} [${g.description || 'no description'}]${g.isPrivileged ? ' (PRIV)' : ''}`);

        return {
          groups: groupsDetailed,
          computers: computersDetailed,
          readablePath
        };
      });

      usersWithPaths.push({
        username: u.sAMAccountName || null,
        fullName: u.cn || null,
        email: u.mail || null,
        distinguishedName: u.distinguishedName,
        department: u.department || null,
        paths: formattedPaths
      });
    }

    const usersWithAttackPathCount = usersWithPaths.length;

    return res.status(200).json({
      message: "User-centric attack/escalation paths fetched successfully",
      totalUsersProcessed: allUsers.length,
      usersWithAttackPathCount,
      users: usersWithPaths
    });

  } catch (err) {
    console.error("Error computing user attack paths:", err);
    return res.status(500).json({ error: "Failed to compute user attack paths" });
  }
};



exports.getADFilterStructure = async (req, res) => {
  try {
    const baseDN = ad.baseDN;

    function toArrayResults(results) {
      if (!results) return [];
      if (Array.isArray(results)) return results;
      if (typeof results === 'object') {
        const out = [];
        if (Array.isArray(results.users)) out.push(...results.users);
        if (Array.isArray(results.groups)) out.push(...results.groups);
        if (Array.isArray(results.other)) out.push(...results.other);
        if (Array.isArray(results.ous)) out.push(...results.ous);
        if (out.length > 0) return out;
        return [results];
      }
      return [];
    }

    function getAllOUs(callback) {
      ad.find(
        {
          baseDN,
          filter: '(objectClass=organizationalUnit)',
          attributes: ['ou', 'cn', 'name', 'distinguishedName'],
          scope: 'sub'
        },
        (err, results) => {
          if (err) return callback(err);
          const rawOUs = toArrayResults(results)
            .filter(r => r)
            .map(r => ({
              dn: r.distinguishedName || r.dn,
              name: r.ou || r.name || r.cn || (r.distinguishedName || '').split(',')[0].replace(/^OU=/i, '')
            }));
          callback(null, rawOUs);
        }
      );
    }

    function resolveGroupMembers(membersArg, callback) {
      const members = Array.isArray(membersArg) ? membersArg : (membersArg ? [membersArg] : []);
      if (!members || members.length === 0) return callback(null, []);

      const results = [];
      let pending = members.length;

      members.forEach(memberDN => {
        const cnMatch = String(memberDN).match(/CN=([^,]+)/i);
        const memberNameGuess = cnMatch ? cnMatch[1] : memberDN;

        ad.find(
          {
            baseDN: memberDN,
            filter: '(objectClass=group)',
            attributes: ['cn', 'member', 'distinguishedName'],
            scope: 'base'
          },
          (err, groupResult) => {
            const gArr = toArrayResults(groupResult);
            if (!err && gArr.length > 0) {
              const g = gArr[0];
              const innerMembers = Array.isArray(g.member) ? g.member : (g.member ? [g.member] : []);
              resolveGroupMembers(innerMembers, (err2, nested) => {
                results.push({
                  name: g.cn || (g.distinguishedName || '').split(',')[0].replace(/^CN=/i, ''),
                  members: nested.filter(m => typeof m === 'string'), // direct users
                  groups: nested.filter(m => typeof m === 'object')   // nested groups
                });
                if (--pending === 0) callback(null, results);
              });
            } else {
              results.push(memberNameGuess);
              if (--pending === 0) callback(null, results);
            }
          }
        );
      });
    }

    function getGroupsAndMembers(ouDN, callback) {
      ad.find(
        {
          baseDN: ouDN,
          filter: '(objectClass=group)',
          attributes: ['cn', 'member', 'distinguishedName'],
          scope: 'sub'
        },
        (err, groupsRes) => {
          if (err) return callback(err);

          const groupList = toArrayResults(groupsRes);
          if (groupList.length === 0) return callback(null, []);

          const formatted = [];
          let pending = groupList.length;

          groupList.forEach(g => {
            const members = Array.isArray(g.member) ? g.member : (g.member ? [g.member] : []);
            resolveGroupMembers(members, (err2, membersExpanded) => {
              const directUsers = membersExpanded.filter(m => typeof m === 'string');
              const nestedGroups = membersExpanded.filter(m => typeof m === 'object');
              formatted.push({
                name: g.cn || (g.distinguishedName || '').split(',')[0].replace(/^CN=/i, ''),
                members: directUsers,
                groups: nestedGroups
              });
              if (--pending === 0) callback(null, formatted);
            });
          });
        }
      );
    }

    function getUsers(ouDN, callback) {
      ad.find(
        {
          baseDN: ouDN,
          filter: '(objectClass=user)',
          attributes: ['cn', 'sAMAccountName', 'distinguishedName'],
          scope: 'sub'
        },
        (err, usersRes) => {
          if (err) return callback(err);
          const userList = toArrayResults(usersRes);
          const names = userList.map(
            u => u.sAMAccountName || u.cn || (u.distinguishedName || '').split(',')[0].replace(/^CN=/i, '')
          );
          callback(null, names);
        }
      );
    }

    function getComputers(ouDN, callback) {
      ad.find(
        {
          baseDN: ouDN,
          filter: '(objectClass=computer)',
          attributes: ['cn', 'distinguishedName'],
          scope: 'sub'
        },
        (err, compsRes) => {
          if (err) return callback(err);
          const compList = toArrayResults(compsRes);
          const names = compList.map(c => c.cn || (c.distinguishedName || '').split(',')[0].replace(/^CN=/i, ''));
          callback(null, names);
        }
      );
    }

    function getOthers(ouDN, callback) {
      ad.find(
        {
          baseDN: ouDN,
          filter:
            '(&(objectClass=*)(!(objectClass=organizationalUnit))(!(objectClass=group))(!(objectClass=user))(!(objectClass=computer)))',
          attributes: ['cn', 'name', 'objectClass', 'distinguishedName'],
          scope: 'sub'
        },
        (err, otherRes) => {
          if (err) return callback(err);
          const otherList = toArrayResults(otherRes);
          const names = otherList.map(o => o.cn || o.name || (o.distinguishedName || '').split(',')[0]);
          callback(null, names);
        }
      );
    }

    getAllOUs(async (err, ous) => {
      if (err) {
        console.error('Error fetching OUs:', err);
        return res.status(500).json({ error: 'Failed to fetch OUs' });
      }

      if (!ous || ous.length === 0) {
        return res.status(200).json([]);
      }

      const results = [];

      for (const ou of ous) {
        try {
          const [groups, users, computers, others] = await Promise.all([
            new Promise((resolve, reject) => getGroupsAndMembers(ou.dn, (err, data) => (err ? reject(err) : resolve(data)))),
            new Promise((resolve, reject) => getUsers(ou.dn, (err, data) => (err ? reject(err) : resolve(data)))),
            new Promise((resolve, reject) => getComputers(ou.dn, (err, data) => (err ? reject(err) : resolve(data)))),
            new Promise((resolve, reject) => getOthers(ou.dn, (err, data) => (err ? reject(err) : resolve(data))))
          ]);

          results.push({
            ou: ou.name,
            dn: ou.dn,
            groups,
            users,
            computers,
            others
          });
        } catch (e) {
          console.error(`Error processing OU ${ou.name}:`, e);
        }
      }

      return res.status(200).json(results);
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Unexpected error occurred' });
  }
};


