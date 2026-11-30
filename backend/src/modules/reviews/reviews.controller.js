import {
  createReview,
  getResourceReviews,
  getMyReviews,
  updateReview,
  getPendingReviews,
  moderateReview,
} from "./reviews.service.js";

export async function createReviewHandler(req, res, next) {
  try {
    const review = await createReview(
      req.user.id,
      req.params.resourceId,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully and is awaiting moderation",
      review,
    });
  } catch (error) {
    next(error);
  }
}

export async function listResourceReviews(req, res, next) {
  try {
    const result = await getResourceReviews(
      req.params.resourceId,
      req.validatedQuery
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function listMyReviews(req, res, next) {
  try {
    const reviews = await getMyReviews(req.user.id);

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateReviewHandler(req, res, next) {
  try {
    const review = await updateReview(
      req.params.id,
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Review updated and sent for moderation",
      review,
    });
  } catch (error) {
    next(error);
  }
}

export async function listPendingReviews(req, res, next) {
  try {
    const reviews = await getPendingReviews();

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
}

export async function moderateReviewHandler(req, res, next) {
  try {
    const review = await moderateReview(
      req.params.id,
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Review moderation completed successfully",
      review,
    });
  } catch (error) {
    next(error);
  }
}
