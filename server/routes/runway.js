const router = require("express").Router();
const pool = require("../db/pool");

// GET all runway schedules (with aircraft info)
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT rs.*, a.model AS aircraft_model, s.squadron_name
      FROM Runway_Schedule rs
      JOIN Aircraft a ON rs.aircraft_id = a.aircraft_id
      LEFT JOIN Squadron s ON a.squadron_id = s.squadron_id
      ORDER BY rs.takeoff_time DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single schedule
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT rs.*, a.model AS aircraft_model
       FROM Runway_Schedule rs
       JOIN Aircraft a ON rs.aircraft_id = a.aircraft_id
       WHERE rs.schedule_id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Schedule not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create schedule
router.post("/", async (req, res) => {
  try {
    const { aircraft_id, runway_no, takeoff_time, landing_time, operation_type } =
      req.body;
    const result = await pool.query(
      `INSERT INTO Runway_Schedule (aircraft_id, runway_no, takeoff_time, landing_time, operation_type)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [aircraft_id, runway_no, takeoff_time, landing_time, operation_type || "Routine"]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update schedule
router.put("/:id", async (req, res) => {
  try {
    const { aircraft_id, runway_no, takeoff_time, landing_time, operation_type } =
      req.body;
    const result = await pool.query(
      `UPDATE Runway_Schedule
       SET aircraft_id = $1, runway_no = $2, takeoff_time = $3, landing_time = $4, operation_type = $5
       WHERE schedule_id = $6 RETURNING *`,
      [aircraft_id, runway_no, takeoff_time, landing_time, operation_type, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Schedule not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE schedule
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM Runway_Schedule WHERE schedule_id = $1 RETURNING *",
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Schedule not found" });
    res.json({ message: "Schedule deleted", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
