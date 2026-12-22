import  express from "express";
import { adminMiddleware } from "../middleware/adminMiddleware.js";
import { upload } from "../middleware/multer.js";
import { getStates, getStateBySlug, getStateById, createState, updateState, deleteState } from "../controllers/location/stateController.js";
import { getCities, updateCity, deleteCity, getCityById, getCityBySlug, createCity, getCitiesByStateSlug, getProductsByCity } from "../controllers/location/cityController.js";
import { getTouristSpotById, createTouristSpot, deleteTouristSpot, getTouristSpots,updateTouristSpot } from "../controllers/location/touristSpotController.js";
import { searchLocations } from "../controllers/location/locationSearchController.js";
const locationRouter = express.Router();

locationRouter.get("/states", getStates);
locationRouter.get("/states/slug/:slug", getStateBySlug);
locationRouter.get("/states/:stateSlug/cities/:citySlug", getCityBySlug);
locationRouter.get("/states/:id", getStateById);
locationRouter.post("/states", adminMiddleware, upload.single("image"), createState);
locationRouter.patch("/states/:id", adminMiddleware, upload.single("image"), updateState);
locationRouter.delete("/states/:id", adminMiddleware, deleteState);

// ---- Cities ----
locationRouter.get("/cities", getCities);
locationRouter.get("/cities/:id", getCityById);
// after /states, /cities and the other GET routes
locationRouter.get("/states/:stateSlug/cities", getCitiesByStateSlug);
locationRouter.post("/cities", adminMiddleware, upload.single("image"), createCity);
locationRouter.patch("/cities/:id", adminMiddleware, upload.single("image"), updateCity);
locationRouter.delete("/cities/:id", adminMiddleware, deleteCity);


locationRouter.get("/tourist-spots", getTouristSpots);
locationRouter.get("/tourist-spots/:id", getTouristSpotById);
locationRouter.post("/tourist-spots", adminMiddleware, upload.single("image"), createTouristSpot);
locationRouter.patch("/tourist-spots/:id", adminMiddleware, upload.single("image"), updateTouristSpot);
locationRouter.delete("/tourist-spots/:id", adminMiddleware, deleteTouristSpot);


locationRouter.get("/states/:stateSlug/cities/:citySlug/products", getProductsByCity);
locationRouter.get("/search", searchLocations);

export default locationRouter;