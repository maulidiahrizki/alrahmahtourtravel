const db = require('../config/database');

class PaketInformasi {
  // CREATE - Tambah Paket Informasi Baru
static async create({ 
  gambar_banner, judul_program, deskripsi, 
  fasilitas, non_fasilitas, link_wa
}) {
  try {
    // Pastikan fasilitas dan non_fasilitas berupa array
    const fasilitasArray = Array.isArray(fasilitas) ? fasilitas : 
                          typeof fasilitas === 'string' ? fasilitas.split(',') : [];
    const nonFasilitasArray = Array.isArray(non_fasilitas) ? non_fasilitas : 
                             typeof non_fasilitas === 'string' ? non_fasilitas.split(',') : [];

    const [result] = await db.query(
      `INSERT INTO paket_informasi SET 
        gambar_banner = ?,
        judul_program = ?,
        deskripsi = ?,
        fasilitas = ?,
        non_fasilitas = ?,
        link_wa = ?,
        is_aktif = TRUE`,
      [
        gambar_banner, 
        judul_program, 
        deskripsi,
        JSON.stringify(fasilitasArray.map(item => item.trim())),
        JSON.stringify(nonFasilitasArray.map(item => item.trim())),
        link_wa
      ]
    );
    return result.insertId;
  } catch (error) {
    console.error('Error creating paket informasi:', error);
    throw new Error('Gagal menambahkan paket informasi: ' + error.message);
  }
}

// READ - Ambil Semua Paket Informasi Aktif
static async getAll() {
  try {
    const [rows] = await db.query(`
      SELECT * FROM paket_informasi 
      WHERE is_aktif = TRUE
      ORDER BY id_informasi DESC
    `);
    
    return rows.map(row => {
      // Handle parsing fasilitas dan non_fasilitas
      let fasilitas = [];
      let nonFasilitas = [];
      
      try {
        fasilitas = typeof row.fasilitas === 'string' ? 
                   (row.fasilitas.startsWith('[') ? 
                    JSON.parse(row.fasilitas) : 
                    row.fasilitas.split(',').map(item => item.trim())) : 
                   row.fasilitas || [];
                   
        nonFasilitas = typeof row.non_fasilitas === 'string' ? 
                       (row.non_fasilitas.startsWith('[') ? 
                        JSON.parse(row.non_fasilitas) : 
                        row.non_fasilitas.split(',').map(item => item.trim())) : 
                       row.non_fasilitas || [];
      } catch (e) {
        console.error('Error parsing data:', e);
        fasilitas = Array.isArray(row.fasilitas) ? row.fasilitas : [row.fasilitas];
        nonFasilitas = Array.isArray(row.non_fasilitas) ? row.non_fasilitas : [row.non_fasilitas];
      }
      
      return {
        ...row,
        fasilitas,
        nonFasilitas
      };
    });
  } catch (error) {
    console.error('Error getting all paket informasi:', error);
    throw new Error('Gagal mengambil data paket informasi');
  }
}


// READ - Ambil by ID
static async getById(id) {
  try {
    const [rows] = await db.query(`
      SELECT * FROM paket_informasi 
      WHERE id_informasi = ? AND is_aktif = TRUE
    `, [id]);
    
    if (rows.length === 0) return null;
    
    const paket = rows[0];
    
    // Handle parsing fasilitas dan non_fasilitas
    let fasilitas = [];
    let nonFasilitas = [];
    
    try {
      fasilitas = typeof paket.fasilitas === 'string' ? 
                 (paket.fasilitas.startsWith('[') ? 
                  JSON.parse(paket.fasilitas) : 
                  paket.fasilitas.split(',').map(item => item.trim())) : 
                 paket.fasilitas || [];
                 
      nonFasilitas = typeof paket.non_fasilitas === 'string' ? 
                     (paket.non_fasilitas.startsWith('[') ? 
                      JSON.parse(paket.non_fasilitas) : 
                      paket.non_fasilitas.split(',').map(item => item.trim())) : 
                     paket.non_fasilitas || [];
    } catch (e) {
      console.error("Error parsing data:", e);
      fasilitas = Array.isArray(paket.fasilitas) ? paket.fasilitas : [paket.fasilitas];
      nonFasilitas = Array.isArray(paket.non_fasilitas) ? paket.non_fasilitas : [paket.non_fasilitas];
    }
    
    return {
      ...paket,
      fasilitas,
      nonFasilitas
    };
  } catch (error) {
    console.error('Error getting paket informasi by id:', error);
    throw new Error('Gagal mengambil data paket informasi');
  }
}

// UPDATE - Edit Paket Informasi
static async update(id, data) {
  try {
    // Handle JSON fields
    const prepareData = (field) => {
      if (!field) return [];
      if (Array.isArray(field)) return field;
      if (typeof field === 'string') {
        return field.split(',').map(item => item.trim());
      }
      return [];
    };

    const updateData = {
      ...data,
      fasilitas: JSON.stringify(prepareData(data.fasilitas)),
      non_fasilitas: JSON.stringify(prepareData(data.non_fasilitas))
    };

    const [result] = await db.query(
      'UPDATE paket_informasi SET ? WHERE id_informasi = ?', 
      [updateData, id]
    );
    
    return result;
  } catch (error) {
    console.error('Error updating paket informasi:', error);
    throw new Error('Gagal mengupdate paket informasi');
  }
}

  // DELETE - Soft Delete (is_aktif = FALSE)
  static async delete(id) {
    try {
      const [result] = await db.query(
        'UPDATE paket_informasi SET is_aktif = FALSE WHERE id_informasi = ?', 
        [id]
      );
      return result;
    } catch (error) {
      console.error('Error deleting paket informasi:', error);
      throw new Error('Gagal menghapus paket informasi');
    }
  }
}

module.exports = PaketInformasi;