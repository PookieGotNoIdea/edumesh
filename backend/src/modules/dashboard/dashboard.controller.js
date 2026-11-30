import { getModeratorDashboard } from "./dashboard.service.js";
import { getStudentDashboard } from "./dashboard.service.js";

export async function getStudentDashboardHandler(req, res, next) {
  try {
    const dashboard = await getStudentDashboard(req.user.id);

    res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
}
export async function getModeratorDashboardHandler(req, res, next) {
  try {
    const dashboard = await getModeratorDashboard();

    res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
}