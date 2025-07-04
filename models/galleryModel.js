const db = require('../config/database');

class Gallery {
  // CREATE - Tambah Gallery Baru
  static async create({ gambar, kategori, orientasi }) {
    const [result] = await db.query(
      `INSERT INTO gallery SET 
        gambar = ?,
        kategori = ?,
        orientasi = ?`,
      [gambar, kategori, orientasi]
    );
    return result.insertId;
  }

  // READ - Ambil Semua Gallery
static async getAll() {
  const [rows] = await db.query(`
    SELECT g.*, DATE_FORMAT(g.tanggal_dibuat, '%d %M %Y %H:%i') as tanggal_upload 
    FROM gallery g
    ORDER BY g.tanggal_dibuat DESC
  `);
  return rows;
}

  // READ - Ambil by ID
  static async getById(id) {
    const [rows] = await db.query(`
      SELECT * FROM gallery 
      WHERE id_gallery = ?
    `, [id]);
    return rows[0];
  }

  // UPDATE - Edit Gallery
  static async update(id, data) {
    const [result] = await db.query(
      'UPDATE gallery SET ? WHERE id_gallery = ?', 
      [data, id]
    );
    return result;
  }

  // DELETE - Hapus Gallery
  static async delete(id) {
    const [result] = await db.query(
      'DELETE FROM gallery WHERE id_gallery = ?', 
      [id]
    );
    return result;
  }

  // Ambil semua kategori yang tersedia
  static async getKategoriOptions() {
    const [rows] = await db.query(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'gallery' AND COLUMN_NAME = 'kategori'
    `);
    
    if (rows.length === 0) return [];
    
    const options = rows[0].COLUMN_TYPE
      .replace(/enum\(|\)|'/g, '')
      .split(',');
    
    return options;
  }

  // DELETE - Hapus Banyak Gallery
  static async deleteMultiple(ids) {
    const [result] = await db.query(
      'DELETE FROM gallery WHERE id_gallery IN (?)', 
      [ids]
    );
    return result;
  }

}


module.exports = Gallery;