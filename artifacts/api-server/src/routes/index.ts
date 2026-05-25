import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import contactsRouter from "./contacts";
import alertsRouter from "./alerts";
import reportsRouter from "./reports";
import locationsRouter from "./locations";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/contacts", contactsRouter);
router.use("/alerts", alertsRouter);
router.use("/reports", reportsRouter);
router.use("/locations", locationsRouter);
router.use("/dashboard", dashboardRouter);

export default router;
