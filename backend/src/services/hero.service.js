const Hero = require('../models/Hero');

class HeroService {
  async get() {
    return Hero.findOne({ isActive: true });
  }

  async getAdmin() {
    return Hero.findOne();
  }

  async upsert(data) {
    let hero = await Hero.findOne();
    if (hero) {
      Object.assign(hero, data);
      await hero.save();
    } else {
      hero = await Hero.create(data);
    }
    return hero;
  }
}

module.exports = new HeroService();
