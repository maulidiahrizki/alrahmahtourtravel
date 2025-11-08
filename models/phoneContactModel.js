const db = require('../config/database');

class PhoneContact {
  static async getAll() {
    const [rows] = await db.query(
      'SELECT * FROM phone_contacts ORDER BY created_at DESC'
    );
    return rows;
  }

  static async getById(id) {
    const [rows] = await db.query(
      'SELECT * FROM phone_contacts WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  static async create({ name, phone, latitude, longitude, address, notes }) {
    const [result] = await db.query(
      `INSERT INTO phone_contacts (name, phone, latitude, longitude, address, notes) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, phone, latitude, longitude, address, notes]
    );
    return result.insertId;
  }

  static async update(id, { name, phone, latitude, longitude, address, notes }) {
    const [result] = await db.query(
      `UPDATE phone_contacts 
       SET name = ?, phone = ?, latitude = ?, longitude = ?, address = ?, notes = ?
       WHERE id = ?`,
      [name, phone, latitude, longitude, address, notes, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query(
      'DELETE FROM phone_contacts WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async search(keyword) {
    const [rows] = await db.query(
      `SELECT * FROM phone_contacts 
       WHERE name LIKE ? OR phone LIKE ? OR address LIKE ?
       ORDER BY created_at DESC`,
      [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`]
    );
    return rows;
  }
}

module.exports = PhoneContact;
