// userModel.js revisi
const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM admin WHERE username = ?', [email]);
    return rows[0] || null;
  }

  static async create({ email, password, role }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO admin (username, password_hash) VALUES (?, ?)',
      [email, hashedPassword]
    );
    return result.insertId;
  }

  static async updatePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const [result] = await db.query(
      'UPDATE admin SET password_hash = ? WHERE id_admin = ?',
      [hashedPassword, id]
    );
    return result.affectedRows > 0;
  }

  static async getById(id) {
    const [rows] = await db.query('SELECT * FROM admin WHERE id_admin = ?', [id]);
    return rows[0] || null;
  }
}

module.exports = User;