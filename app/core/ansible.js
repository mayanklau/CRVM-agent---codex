const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();

const connectToAnsibleServer = async () => {
  try {
    await ssh.connect({
      host: process.env.ANSIBLE_HOST,         
      username: process.env.ANSIBLE_USER,      
      password: process.env.ANSIBLE_PASSWORD 
    });
    return ssh;
  } catch (err) {
    console.error('SSH Connection Error:', err);
    throw err;
  }
};

module.exports = { connectToAnsibleServer };
