import  express from "express";
import { adminMiddleware } from "../middleware/adminMiddleware.js";
import { getStates, getStateBySlug, getStateById, createState, updateState, deleteState } from "../controllers/location/stateController.js";
import { getCities, updateCity, deleteCity, getCityById, getCityBySlug, createCity } from "../controllers/location/cityController.js";
import { getTouristSpotById, createTouristSpot, deleteTouristSpot, getTouristSpots,updateTouristSpot } from "../controllers/location/touristSpotController.js";
const locationRouter = express.Router();

locationRouter.get("/states", getStates);
locationRouter.get("/states/slug/:slug", getStateBySlug);
locationRouter.get("/states/:stateSlug/cities/:citySlug", getCityBySlug);
locationRouter.get("/states/:id", getStateById);
locationRouter.post("/states", adminMiddleware, createState);
locationRouter.patch("/states/:id", adminMiddleware, updateState);
locationRouter.delete("/states/:id", adminMiddleware, deleteState);

// ---- Cities ----
locationRouter.get("/cities", getCities);
locationRouter.get("/cities/:id", getCityById);
locationRouter.post("/cities", adminMiddleware, createCity);
locationRouter.patch("/cities/:id", adminMiddleware, updateCity);
locationRouter.delete("/cities/:id", adminMiddleware, deleteCity);

locationRouter.get("/tourist-spots", getTouristSpots);
locationRouter.get("/tourist-spots/:id", getTouristSpotById);
locationRouter.post("/tourist-spots", adminMiddleware, createTouristSpot);
locationRouter.patch("/tourist-spots/:id", adminMiddleware, updateTouristSpot);
locationRouter.delete("/tourist-spots/:id", adminMiddleware, deleteTouristSpot);

export default locationRouter;