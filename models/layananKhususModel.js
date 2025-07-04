const db = require('../config/database');

class LayananKhusus {
  // CREATE - Tambah Layanan Baru
  static async create(data) {
    // Validasi sebelum insert
    if (!data.gambar_banner) {
      throw new Error('Gambar banner wajib diisi');
    }
    if (!data.jenis || !['badal_haji', 'badal_umroh'].includes(data.jenis)) {
      throw new Error('Jenis layanan tidak valid');
    }
    if (!data.harga || data.harga <= 0) {
      throw new Error('Harga harus lebih dari 0');
    }
      if (!data.link_wa) {
    throw new Error('Link WA wajib diisi');
  }

    try {
      const [result] = await db.query(
        `INSERT INTO paket_layanan_khusus SET 
          jenis = ?,
          gambar_banner = ?,
          harga = ?,
          deskripsi = ?,
          jumlah_jamaah_minimal = ?,
          link_wa = ?`,
        [
          data.jenis,
          data.gambar_banner,
          data.harga,
          data.deskripsi,
          data.jumlah_jamaah_minimal,
          data.link_wa
        ]
      );
      return result.insertId;
    } catch (error) {
      console.error('Error in create:', error);
      throw new Error('Gagal menambahkan layanan');
    }
  }

  // READ - Ambil by ID
  static async getById(id) {
    try {
      const [rows] = await db.query(`
        SELECT * FROM paket_layanan_khusus 
        WHERE id_layanan = ?
      `, [id]);
      
      if (rows.length === 0) {
        throw new Error('Layanan tidak ditemukan');
      }
      return rows[0];
    } catch (error) {
      console.error('Error in getById:', error);
      throw error;
    }
  }

  // UPDATE - Edit Layanan
  static async update(id, data) {
    try {
      // Validasi sebelum update
      if (data.harga && data.harga <= 0) {
        throw new Error('Harga harus lebih dari 0');
      }
      if (data.jumlah_jamaah_minimal && data.jumlah_jamaah_minimal < 1) {
        throw new Error('Jumlah minimal jamaah harus lebih dari 0');
      }

      const [result] = await db.query(
        'UPDATE paket_layanan_khusus SET ? WHERE id_layanan = ?', 
        [data, id]
      );
      
      if (result.affectedRows === 0) {
        throw new Error('Layanan tidak ditemukan atau tidak ada perubahan');
      }
      return result;
    } catch (error) {
      console.error('Error in update:', error);
      throw error;
    }
  }

  // DELETE - Hapus Layanan
  static async delete(id) {
    try {
      const [result] = await db.query(
        'DELETE FROM paket_layanan_khusus WHERE id_layanan = ?', 
        [id]
      );
      
      if (result.affectedRows === 0) {
        throw new Error('Layanan tidak ditemukan');
      }
      return result;
    } catch (error) {
      console.error('Error in delete:', error);
      throw error;
    }
  }

  // Ambil semua layanan
  static async getAll() {
    try {
      const [rows] = await db.query(`
        SELECT * FROM paket_layanan_khusus
        ORDER BY jenis, harga
      `);
      return rows;
    } catch (error) {
      console.error('Error in getAll:', error);
      throw error;
    }
  }

  static async getByJenis(jenis) {
    try {
        const [rows] = await db.query(`
            SELECT * FROM paket_layanan_khusus 
            WHERE jenis = ?
            ORDER BY harga ASC
            LIMIT 1
        `, [jenis]);
        
        return rows.length > 0 ? rows[0] : null;
    } catch (error) {
        console.error('Error in getByJenis:', error);
        throw error;
    }
}

}


module.exports = LayananKhusus;