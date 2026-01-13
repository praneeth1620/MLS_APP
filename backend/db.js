const fs = require('fs').promises;

class JSONDB {
  constructor(filePath) {
    this.file = filePath;
    this.data = null;
  }

  async read() {
    try {
      const txt = await fs.readFile(this.file, 'utf8');
      this.data = txt ? JSON.parse(txt) : {};
    } catch (err) {
      if (err.code === 'ENOENT') {
        this.data = {};
        await this.write();
      } else {
        throw err;
      }
    }
  }

  async write() {
    const txt = JSON.stringify(this.data || {}, null, 2);
    await fs.writeFile(this.file, txt, 'utf8');
  }
}

module.exports = JSONDB;
