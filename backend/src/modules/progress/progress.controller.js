import {
  getLearningProgress,
  updateTopicProgress,
  resetTopicProgress,
} from "./progress.service.js";

export async function getProgressHandler(req, res, next) {
  try {
    const progress = await getLearningProgress(req.user.id);

    return res.status(200).json({
      success: true,
      ...progress,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProgressHandler(req, res, next) {
  try {
    const progress = await updateTopicProgress(
      req.user.id,
      req.params.topicId,
      req.body.status
    );

    return res.status(200).json({
      success: true,
      message: "Learning progress updated successfully",
      progress,
    });
  } catch (error) {
    next(error);
  }
}

export async function resetProgressHandler(req, res, next) {
  try {
    const progress = await resetTopicProgress(
      req.user.id,
      req.params.topicId
    );

    return res.status(200).json({
      success: true,
      message: "Topic progress reset successfully",
      progress,
    });
  } catch (error) {
    next(error);
  }
}
