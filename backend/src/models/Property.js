const pool = require('../config/db');

class Property {
    static async findById(id) {
        const res = await pool.query('SELECT * FROM properties WHERE id = $1', [id]);
        return res.rows[0];
    }

    static async updateWithOptimisticLock(id, price, version) {
        const query = `
      UPDATE properties
      SET price = $1, version = version + 1, updated_at = NOW()
      WHERE id = $2 AND version = $3
      RETURNING *
    `;
        const res = await pool.query(query, [price, id, version]);
        return res.rows[0];
    }

    static async applyReplicationUpdate(payload) {
        const query = `
      UPDATE properties
      SET price = $1, bedrooms = $2, bathrooms = $3, version = $4, updated_at = $5, region_origin = $6
      WHERE id = $7
    `;
        const values = [
            payload.price,
            payload.bedrooms,
            payload.bathrooms,
            payload.version,
            payload.updated_at,
            payload.region_origin,
            payload.id
        ];
        await pool.query(query, values);
    }
}

module.exports = Property;
