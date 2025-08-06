const db = require('../config/database');

class Gallery {

    static async createFolder({ nama_folder, tanggal_berangkat, jenis = 'umroh' }) {
        const [result] = await db.query(
            `INSERT INTO gallery_folders SET 
                nama_folder = ?,
                tanggal_berangkat = ?,
                jenis = ?`,
            [nama_folder, tanggal_berangkat, jenis]
        );
        return result.insertId;
    }

    // CREATE - Tambah gambar ke folder
    static async addImage({ id_folder, gambar }) {
        const [result] = await db.query(
            `INSERT INTO gallery_images SET 
                id_folder = ?,
                gambar = ?`,
            [id_folder, gambar]
        );
        return result.insertId;
    }


    static async getAllFolders(sortBy = 'tanggal_berangkat', order = 'DESC', year, jenis = 'umroh') {
        const validSortColumns = ['nama_folder', 'tanggal_berangkat'];
        const validOrders = ['ASC', 'DESC'];
        
        if (!validSortColumns.includes(sortBy)) sortBy = 'tanggal_berangkat';
        if (!validOrders.includes(order)) order = 'DESC';

        let query = `
            SELECT f.*, 
                   COUNT(i.id_gambar) AS jumlah_gambar,
                   (SELECT gambar FROM gallery_images WHERE id_folder = f.id_folder LIMIT 1) AS thumbnail
            FROM gallery_folders f
            LEFT JOIN gallery_images i ON f.id_folder = i.id_folder
            WHERE f.jenis = ?
        `;
        
        const params = [jenis];
        
        if (year) {
            query += ` AND YEAR(f.tanggal_berangkat) = ?`;
            params.push(year);
        }
        
        query += `
            GROUP BY f.id_folder
            ORDER BY ${sortBy} ${order}
        `;
        
        const [rows] = await db.query(query, params);
        return rows;
    }

    // READ - Ambil gambar dalam folder
    static async getImagesByFolder(id_folder) {
        const [rows] = await db.query(`
            SELECT * FROM gallery_images 
            WHERE id_folder = ?
            ORDER BY tanggal_upload DESC
        `, [id_folder]);
        return rows;
    }

    // READ - Ambil detail folder
    static async getFolderById(id_folder) {
        const [rows] = await db.query('SELECT * FROM gallery_folders WHERE id_folder = ?', [id_folder]);
        return rows[0];
    }

    // READ - Ambil detail gambar
    static async getImageById(id_gambar) {
        const [rows] = await db.query('SELECT * FROM gallery_images WHERE id_gambar = ?', [id_gambar]);
        return rows[0];
    }

    // DELETE - Hapus folder (beserta semua gambar di dalamnya)
    static async deleteFolder(id_folder) {
        // Hapus dulu semua gambar dalam folder
        const images = await this.getImagesByFolder(id_folder);
        for (const image of images) {
            await this.deleteImage(image.id_gambar);
        }
        
        // Kemudian hapus foldernya
        await db.query('DELETE FROM gallery_folders WHERE id_folder = ?', [id_folder]);
        return true;
    }

    // DELETE - Hapus gambar tertentu
    static async deleteImage(id_gambar) {
        const [result] = await db.query('DELETE FROM gallery_images WHERE id_gambar = ?', [id_gambar]);
        return result.affectedRows > 0;
    }
}

module.exports = Gallery;