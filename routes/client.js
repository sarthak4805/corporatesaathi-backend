import express from "express";
import pool from "../db.js";

const router = express.Router();

// Get all clients
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM clients");
  res.json(rows);
});

// Get single client by ID (with services + documents)
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  // Uses the correct column name: client_id
  const [[client]] = await pool.query(
    "SELECT * FROM clients WHERE client_id = ?",
    [id]
  );

  if (!client) return res.status(404).json({ message: "Client not found" });

  const [services] = await pool.query(
    "SELECT * FROM client_services WHERE client_id = ?",
    [id]
  );
  const [documents] = await pool.query(
    "SELECT * FROM client_documents WHERE client_id = ?",
    [id]
  );

  res.json({ client, services, documents });
});


// Add new client
router.post("/", async (req, res) => {
  const { name, organization, email, phone, first_seen, status } = req.body;
  const [result] = await pool.query(
    "INSERT INTO clients (name, organization, email, phone, first_seen, status) VALUES (?,?,?,?,?,?)",
    [name, organization, email, phone, first_seen, status]
  );
  res.json({ client_id: result.insertId, ...req.body });
});

// Update client (CORRECTED)
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, organization, email, phone, status } = req.body;
  
  // FIX: Using client_id to correctly target the row for update
  await pool.query(
    "UPDATE clients SET name=?, organization=?, email=?, phone=?, status=? WHERE client_id=?",
    [name, organization, email, phone, status, id]
  );
  res.json({ message: "Client updated successfully." });
});

// Delete client (CORRECTED)
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  
  // FIX: Using client_id to correctly target the row for deletion
  await pool.query("DELETE FROM clients WHERE client_id=?", [id]);
  res.json({ message: "Client deleted successfully." });
});

export default router;