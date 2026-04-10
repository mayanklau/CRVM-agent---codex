const ActiveDirectory = require('activedirectory2');

const config = {
  url: "ldap://10.20.40.102",
  baseDN: "dc=crvm-project,dc=com",
  username: "root@crvm-project",
  password: "Project@123",
};

const ad = new ActiveDirectory(config);

module.exports = ad;
