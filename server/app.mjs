import express from "express";
import connectionPool from "./utils/db.mjs";

const app = express();
const port = 4001;

app.use(express.json());

app.get("/test", (req, res) => {
  return res.json("Server API is working 🚀");
});


app.get("/assignments", async (req, res) => {
  try {
    const assignments = await connectionPool.query("SELECT * FROM assignments");
    return res.status(200).json({data:assignments.rows});
  } catch (error) {
    return res.status(500).json({"message": "Server could not read assignment because database connection"});
  }
});

app.get("/assignments/:assignmentId", async (req, res) => {
  const assignmentIdFromClient = req.params.assignmentId;

  try {
    const assignment = await connectionPool.query(
      `
      SELECT * FROM assignments WHERE assignment_id = $1
      `, [assignmentIdFromClient]);

    if (!assignment.rows[0]) {
      return res.status(404).json({ "message": "Server could not find a requested assignment" });
    }

    return res.status(200).json({data:assignment.rows[0]});

  } catch (error) {
    return res.status(500).json(
      { 
        "message": "Server could not read assignment because database connection" 
      })
  }
});

app.put("/assignments/:assignmentId", async (req, res) => {
  const assignmentIdFromClient = req.params.assignmentId;
  const {title,content,category} = req.body;
  
  try {
    const assignment = await connectionPool.query(
    `
    UPDATE assignments SET title = $1, content = $2, category = $3 WHERE assignment_id = $4
    RETURNING *
    `, [title,content,category,assignmentIdFromClient]);
    
    if (!assignment.rows[0]) {
      return res.status(404).json({ "message": "Server could not find a requested assignment to update" });
    }

    return res.status(200).json({ "message": "Updated assignment successfully" });

  } catch (error) {
    return res.status(500).json({ "message": "Server could not update assignment because database connection" });
  }
});

app.delete("/assignments/:assignmentId", async(req,res) => {
  const assignmentIdFromClient = req.params.assignmentId;

  try {
    const assignment = await connectionPool.query(
    `
    DELETE FROM assignments
    WHERE assignment_id = $1
    RETURNING *
    `,[assignmentIdFromClient]);
    if (!assignment.rows[0]) {
      return res.status(404).json({ "message": "Server could not find a requested assignment to delete" });
    }

    return res.status(200).json({ "message": "Deleted assignment successfully" });
  } catch (error) {
    return res.status(500).json({ "message": "Server could not delete assignment because database connection" });
  }
});

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
