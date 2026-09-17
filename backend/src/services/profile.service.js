const Profile = require('../models/Profile');
const ApiError = require('../utils/ApiError');

class ProfileService {
  async get() {
    let profile = await Profile.findOne();
    return profile;
  }

  async upsert(data) {
    let profile = await Profile.findOne();
    if (profile) {
      Object.assign(profile, data);
      await profile.save();
    } else {
      profile = await Profile.create(data);
    }
    return profile;
  }
}

module.exports = new ProfileService();
