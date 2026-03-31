const router = require("express").Router();
const pool = require("../db/pool");

// GET all maintenance records (uses VIEW)
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM maintenance_summary ORDER BY date DESC"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single maintenance record
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM maintenance_summary WHERE maintenance_id = $1",
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Record not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create maintenance record (triggers aircraft status update)
router.post("/", async (req, res) => {
  try {
    const { aircraft_id, date, status, description, engineer_id } = req.body;
    const result = await pool.query(
      `INSERT INTO Maintenance (aircraft_id, date, status, description, engineer_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        aircraft_id,
        date || new Date().toISOString().split("T")[0],
        status || "Pending",
        description || null,
        engineer_id || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update maintenance record (also triggers status update)
router.put("/:id", async (req, res) => {
  try {
    const { aircraft_id, date, status, description, engineer_id } = req.body;
    const result = await pool.query(
      `UPDATE Maintenance
       SET aircraft_id = $1, date = $2, status = $3, description = $4, engineer_id = $5
       WHERE maintenance_id = $6 RETURNING *`,
      [aircraft_id, date, status, description, engineer_id || null, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Record not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE maintenance record
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM Maintenance WHERE maintenance_id = $1 RETURNING *",
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Record not found" });
    res.json({ message: "Maintenance record deleted", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
