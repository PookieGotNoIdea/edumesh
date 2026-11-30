import {
  createResource,
  getApprovedResources,
  getApprovedResourceById,
  getMyResources,
  getPendingResources,
  reviewResource,
} from "./resources.service.js";

export async function createResourceHandler(req, res, next) {
  try {
    const resource = await createResource(req.user.id, req.body);

    return res.status(201).json({
      success: true,
      message: "Resource submitted successfully and is awaiting moderation",
      resource,
    });
  } catch (error) {
    next(error);
  }
}

export async function listResources(req, res, next) {
  try {
    const result = await getApprovedResources(req.validatedQuery);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getResource(req, res, next) {
  try {
    const resource = await getApprovedResourceById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found",
      });
    }

    return res.status(200).json({
      success: true,
      resource,
    });
  } catch (error) {
    next(error);
  }
}

export async function listMyResources(req, res, next) {
  try {
    const resources = await getMyResources(req.user.id);

    return res.status(200).json({
      success: true,
      count: resources.length,
      resources,
    });
  } catch (error) {
    next(error);
  }
}

export async function listPendingResources(req, res, next) {
  try {
    const resources = await getPendingResources();

    return res.status(200).json({
      success: true,
      count: resources.length,
      resources,
    });
  } catch (error) {
    next(error);
  }
}

export async function reviewResourceHandler(req, res, next) {
  try {
    const resource = await reviewResource(
      req.params.id,
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Resource review completed successfully",
      resource,
    });
  } catch (error) {
    next(error);
  }
}
