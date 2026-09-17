const ContactInfo = require('../models/ContactInfo');

class ContactService {
  async get() {
    return ContactInfo.findOne();
  }

  async upsert(data) {
    let contact = await ContactInfo.findOne();
    if (contact) {
      Object.assign(contact, data);
      await contact.save();
    } else {
      contact = await ContactInfo.create(data);
    }
    return contact;
  }
}

module.exports = new ContactService();
