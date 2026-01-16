import db from '../db/mysql_connect.js';

export const getCandidateLocations = async (id = null) => {
    try {
        let query = `
            SELECT 
                id,
                nufus,
                rakip_sayisi_1km,
                genc_nufus_yuzde
            FROM aday_subeler
        `;

        const params = [];

        if (id) {
            query += ' WHERE id = ?';
            params.push(id);
        }

        const [rows] = await db.execute(query, params);
        return rows;
    } catch (error) {
        console.error('getCandidateLocations hatası:', error);
        throw error;
    }
};

export const getCandidateById = async (id) => {
    try {
        const [rows] = await db.execute(
            'SELECT * FROM aday_subeler WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return null;
        }

        return rows[0];
    } catch (error) {
        console.error('getCandidateById hatası:', error);
        throw error;
    }
};

export const createCandidate = async (candidateData) => {
    try {
        const { nufus, rakip_sayisi_1km, genc_nufus_yuzde, yatirim_maliyeti, adres, sehir, ilce } = candidateData;

        const [result] = await db.execute(
            `INSERT INTO aday_subeler 
             (nufus, rakip_sayisi_1km, genc_nufus_yuzde, yatirim_maliyeti, adres, sehir, ilce) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [nufus || null, rakip_sayisi_1km || null, genc_nufus_yuzde || null, 
             yatirim_maliyeti || null, adres || null, sehir || null, ilce || null]
        );

        const newCandidate = await getCandidateById(result.insertId);
        return newCandidate;
    } catch (error) {
        console.error('createCandidate hatası:', error);
        throw error;
    }
};

export const updateCandidate = async (id, candidateData) => {
    try {
        const fields = [];
        const values = [];

        if (candidateData.nufus !== undefined) {
            fields.push('nufus = ?');
            values.push(candidateData.nufus);
        }
        if (candidateData.rakip_sayisi_1km !== undefined) {
            fields.push('rakip_sayisi_1km = ?');
            values.push(candidateData.rakip_sayisi_1km);
        }
        if (candidateData.genc_nufus_yuzde !== undefined) {
            fields.push('genc_nufus_yuzde = ?');
            values.push(candidateData.genc_nufus_yuzde);
        }
        if (candidateData.yatirim_maliyeti !== undefined) {
            fields.push('yatirim_maliyeti = ?');
            values.push(candidateData.yatirim_maliyeti);
        }
        if (candidateData.adres !== undefined) {
            fields.push('adres = ?');
            values.push(candidateData.adres);
        }
        if (candidateData.sehir !== undefined) {
            fields.push('sehir = ?');
            values.push(candidateData.sehir);
        }
        if (candidateData.ilce !== undefined) {
            fields.push('ilce = ?');
            values.push(candidateData.ilce);
        }

        if (fields.length === 0) {
            return await getCandidateById(id);
        }

        values.push(id);

        const [result] = await db.execute(
            `UPDATE aday_subeler SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        if (result.affectedRows === 0) {
            return null;
        }

        return await getCandidateById(id);
    } catch (error) {
        console.error('updateCandidate hatası:', error);
        throw error;
    }
};

export const deleteCandidate = async (id) => {
    try {
        const [result] = await db.execute(
            'DELETE FROM aday_subeler WHERE id = ?',
            [id]
        );

        return result.affectedRows > 0;
    } catch (error) {
        console.error('deleteCandidate hatası:', error);
        throw error;
    }
};

export const getGymPerformance = async () => {
    try {
        const [rows] = await db.execute(`
            SELECT 
                id,
                sube_id,
                ortalama_aylik_ciro,
                uye_sayisi,
                aylik_gelir
            FROM sube_performans
            ORDER BY ortalama_aylik_ciro DESC
        `);

        return rows;
    } catch (error) {
        console.error('getGymPerformance hatası:', error);
        throw error;
    }
};

export const getAverageMonthlyRevenue = async () => {
    try {
        const [rows] = await db.execute(`
            SELECT AVG(ortalama_aylik_ciro) as ortalama_ciro
            FROM sube_performans
        `);

        if (rows.length === 0 || !rows[0].ortalama_ciro) {
            return 0;
        }

        return parseFloat(rows[0].ortalama_ciro) || 0;
    } catch (error) {
        console.error('getAverageMonthlyRevenue hatası:', error);
        throw error;
    }
};
