import express from "express";
import { getHotelsByDistrict } from "../controllers/travelAdvisorController.js";

const router = express.Router();

router.get("/search", getHotelsByDistrict);

export default router;
