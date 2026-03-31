const router = require("express").Router();
const pool = require("../db/pool");

// GET all aircraft (with squadron info)
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*, s.squadron_name, s.base_location
      FROM Aircraft a
      LEFT JOIN Squadron s ON a.squadron_id = s.squadron_id
      ORDER BY a.aircraft_id
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET active aircraft (uses SQL VIEW)
router.get("/active", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM active_aircraft");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET aircraft needing maintenance (complex LEFT JOIN query)
router.get("/needs-maintenance", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.aircraft_id, a.model, a.status, a.last_serviced,
             s.squadron_name
      FROM Aircraft a
      LEFT JOIN Maintenance m ON a.aircraft_id = m.aircraft_id
        AND m.status IN ('Pending', 'In Progress')
      LEFT JOIN Squadron s ON a.squadron_id = s.squadron_id
      WHERE m.maintenance_id IS NOT NULL
         OR a.status = 'Under Maintenance'
      GROUP BY a.aircraft_id, a.model, a.status, a.last_serviced, s.squadron_name
      ORDER BY a.aircraft_id
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single aircraft
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.*, s.squadron_name
       FROM Aircraft a
       LEFT JOIN Squadron s ON a.squadron_id = s.squadron_id
       WHERE a.aircraft_id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Aircraft not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create aircraft
router.post("/", async (req, res) => {
  try {
    const { model, status, squadron_id, last_serviced } = req.body;
    const result = await pool.query(
      `INSERT INTO Aircraft (model, status, squadron_id, last_serviced)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [model, status || "Active", squadron_id || null, last_serviced || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update aircraft
router.put("/:id", async (req, res) => {
  try {
    const { model, status, squadron_id, last_serviced } = req.body;
    const result = await pool.query(
      `UPDATE Aircraft SET model = $1, status = $2, squadron_id = $3, last_serviced = $4
       WHERE aircraft_id = $5 RETURNING *`,
      [model, status, squadron_id || null, last_serviced || null, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Aircraft not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE aircraft
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM Aircraft WHERE aircraft_id = $1 RETURNING *",
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Aircraft not found" });
    res.json({ message: "Aircraft deleted", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
