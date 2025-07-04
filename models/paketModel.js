const db = require('../config/database');

// Pindahkan helper function ke atas sebelum class
const ensureArray = (data) => {
  if (Array.isArray(data)) return data;
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) || [];
    } catch {
      return data.split(',').map(item => item.trim());
    }
  }
  return [];
};


class Paket {

  
    // CREATE - Tambah Paket Baru
    static async create({ 
      gambar_banner, nama_paket, tanggal_berangkat, 
      hotel_madinah, bintang_madinah, hotel_mekah, bintang_mekah,
      sisa_seat, harga_asli, harga_promo, 
      itinerary, fasilitas, non_fasilitas
    }) {
      const [result] = await db.query(
        `INSERT INTO paket SET 
          gambar_banner = ?,
          nama_paket = ?,
          tanggal_berangkat = ?,
          hotel_madinah = ?,
          bintang_madinah = ?,
          hotel_mekah = ?,
          bintang_mekah = ?,
          sisa_seat = ?,
          harga_asli = ?,
          harga_promo = ?,
          itinerary = ?,
          fasilitas = ?,
          non_fasilitas = ?,
          is_aktif = TRUE`,
        [
          gambar_banner, nama_paket, tanggal_berangkat,
          hotel_madinah, bintang_madinah, hotel_mekah, bintang_mekah,
          sisa_seat, harga_asli, harga_promo,
          JSON.stringify(itinerary), 
          JSON.stringify(fasilitas),
          JSON.stringify(non_fasilitas)
        ]
      );
      return result.insertId;
    }

    // READ - Ambil Semua Paket Aktif
    static async getAll() {
      const [rows] = await db.query(`
        SELECT * FROM paket 
        WHERE is_aktif = TRUE
        ORDER BY tanggal_berangkat DESC
      `);
      return rows;
    }

  static async getById(id) {
    const [rows] = await db.query('SELECT * FROM paket WHERE id_paket = ?', [id]);
    if (!rows[0]) return null;

    const paket = rows[0];

    // Handle itinerary kosong
    if (!paket.itinerary || paket.itinerary === '') {
      paket.itinerary = {
        "1": ["Jadwal perjalanan akan diberikan saat pendaftaran"],
        "note": "*Dapat berubah sesuai kondisi"
      };
    } else if (typeof paket.itinerary === 'string') {
      try {
        paket.itinerary = JSON.parse(paket.itinerary);
      } catch (e) {
        // Jika parsing gagal, gunakan default
        paket.itinerary = {
          "1": [paket.itinerary], // Masukkan sebagai aktivitas hari pertama
          "note": "*Dapat berubah sesuai kondisi"
        };
      }
    }

    // Pastikan setiap hari berisi array
    if (paket.itinerary && typeof paket.itinerary === 'object') {
      for (const day in paket.itinerary) {
        if (day !== "note" && !Array.isArray(paket.itinerary[day])) {
          paket.itinerary[day] = [paket.itinerary[day]];
        }
      }
    }

    // Handle fasilitas dan non_fasilitas
    paket.fasilitas = ensureArray(paket.fasilitas);
    paket.non_fasilitas = ensureArray(paket.non_fasilitas);

    return paket;
  }

    // UPDATE - Edit Paket
    static async update(id, data) {
      // Stringify JSON fields if they exist
      if (data.itinerary && typeof data.itinerary !== 'string') {
        data.itinerary = JSON.stringify(data.itinerary);
      }
      if (data.fasilitas && typeof data.fasilitas !== 'string') {
        data.fasilitas = JSON.stringify(data.fasilitas);
      }
      if (data.non_fasilitas && typeof data.non_fasilitas !== 'string') {
        data.non_fasilitas = JSON.stringify(data.non_fasilitas);
      }

      await db.query('UPDATE paket SET ? WHERE id_paket = ?', [data, id]);
    }

  static async toggleStatus(id) {
    const [result] = await db.query(
      `UPDATE paket 
      SET is_aktif = NOT is_aktif 
      WHERE id_paket = ?`, 
      [id]
    );
    return result;
  }

  // Ubah method delete untuk hard delete
  static async delete(id) {
    // Pilih salah satu:
    // Untuk soft delete (saat ini):
    // await db.query('UPDATE paket SET is_aktif = FALSE WHERE id_paket = ?', [id]);
    
    // Untuk hard delete:
    await db.query('DELETE FROM paket WHERE id_paket = ?', [id]);
  }

  // Tambahkan method untuk get all termasuk non-aktif
  static async getAllWithInactive() {
    const [rows] = await db.query(`
      SELECT * FROM paket 
      ORDER BY is_aktif DESC, tanggal_berangkat DESC
    `);
    return rows;
  }

  static async hardDelete(id) {
  await db.query('DELETE FROM paket WHERE id_paket = ?', [id]);
}

}

module.exports = Paket;