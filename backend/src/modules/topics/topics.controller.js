import {
  createTopic,
  updateTopic,
  deleteTopic,
} from "./topics.service.js";

export async function createTopicHandler(req, res, next) {
  try {
    const topic = await createTopic(req.params.subjectId, req.body);

    return res.status(201).json({
      success: true,
      message: "Topic created successfully",
      topic,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTopicHandler(req, res, next) {
  try {
    const topic = await updateTopic(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Topic updated successfully",
      topic,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTopicHandler(req, res, next) {
  try {
    await deleteTopic(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Topic deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}
