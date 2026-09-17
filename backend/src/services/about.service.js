const About = require('../models/About');

class AboutService {
  async get() {
    return About.findOne();
  }

  async upsert(data) {
    let about = await About.findOne();
    if (about) {
      Object.assign(about, data);
      await about.save();
    } else {
      about = await About.create(data);
    }
    return about;
  }
}

module.exports = new AboutService();
