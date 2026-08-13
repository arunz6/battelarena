import express from "express";
import runGraph from "./service/graph.ai.js";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  }),
);

app.get("/a", async (req, res) => {
  const result = await runGraph("Write an code for Factorial function in js");

  res.json(result);
});

app.post("/invoke", async (req, res) => {
  const { input } = req.body;
  const result = await runGraph(input);

  res.status(200).json({
    message: "Graph executed successfully",
    success: true,
    result,
  });
});

app.use(express.static("./public"))
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);


app.use("*name",(req,res)=>{
  res.sendFile("index.html",{root:"public"})
})

export default app;
