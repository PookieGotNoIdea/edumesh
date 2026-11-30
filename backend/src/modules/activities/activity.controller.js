import {
  getUserActivities,
  getRecentActivities,
} from "./activity.service.js";

export async function getMyActivitiesHandler(req, res, next) {
  try {
    const result = await getUserActivities(
      req.user.id,
      req.validatedQuery
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllActivitiesHandler(req, res, next) {
  try {
    const result = await getRecentActivities(req.validatedQuery);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}