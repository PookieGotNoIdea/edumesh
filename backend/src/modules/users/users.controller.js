import { updateUserProfile } from "./users.service.js";

export function getProfile(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}

export async function updateProfile(req, res, next) {
  try {
    const user = await updateUserProfile(req.user.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    next(error);
  }
}
