import express from "express";
import connectionPool from "./utils/db.mjs";

const app = express();
const port = 4001;

app.use(express.json());

app.get("/test", (req, res) => {
  return res.json("Server API is working 🚀");
});

app.post("/assignments", async (req, res) => {
  try {
    const newAssignment = {
      ...req.body
    };

    await connectionPool.query(
      `INSERT INTO assignments (title, content, category, length, user_id, status)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        newAssignment.title,
        newAssignment.content,
        newAssignment.category,
        newAssignment.length,
        newAssignment.user_id,
        newAssignment.status
      ]
    );

    res.status(201).json({
      message: "Created assignment successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Server could not create assignment because database connection"
    });
  }
});


app.get("/assignments", async (req, res) => {
  try {
    const result = await connectionPool.query(`
      SELECT * 
      FROM assignments
    `);

    const formattedData = result.rows.map((assignment, index) => {
      return {
        [`assignment_data_${index + 1}`]: assignment
      };
    });

    res.status(200).json({
      data: formattedData
    });
  } catch (error) {
    res.status(500).json({
      message: "Server could not read assignment because database connection"
    });
  }
});


app.get("/assignments/:assignmentId", async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId
    const result = await connectionPool.query(`
      SELECT * 
      FROM assignments
      WHERE assignment_id = $1
    `, [assignmentId]);

    if (!result.rows[0]) {
      return res.status(404).json({
        message: "Server could not find a requested assignment"
      });
    }
    res.status(200).json({
      data: {
        assignment_data_1
          : result.rows[0]
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Server could not read assignment because database connection"
    });
  }
})

app.put("/assignments/:assignmentId", async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId

    const {
      title,
      content,
      category,
      length,
      user_id,
      status
    } = req.body

    const result = await connectionPool.query(
      `
      UPDATE assignments
      SET
        title = $1,
        content = $2,
        category = $3,
        length = $4,
        user_id = $5,
        status = $6,
        updated_at = NOW()
      WHERE assignment_id = $7
      RETURNING *
      `,
      [
        title,
        content,
        category,
        length,
        user_id,
        status,
        assignmentId
      ]
    )

    if (!result.rows[0]) {
      return res.status(404).json({
        message: "Server could not find a requested assignment to update"
      })
    }

    res.status(200).json({
      message: "Updated assignment successfully"
    })

  } catch (error) {
    res.status(500).json({
      message: "Server could not update assignment because database connection"
    })
  }
})

app.delete("/assignments/:assignmentId", async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId

    const result = await connectionPool.query(
      `
      DELETE FROM assignments
      WHERE assignment_id = $1
      RETURNING *
      `,
      [assignmentId]
    )

    if (!result.rows[0]) {
      return res.status(404).json({
        message: "Server could not find a requested assignment to delete"
      })
    }

    res.status(200).json({
      message: "Deleted assignment successfully"
    })

  } catch (error) {
    res.status(500).json({
      message: "Server could not delete assignment because database connection"
    })
  }
})



app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
