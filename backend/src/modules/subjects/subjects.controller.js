import {
  getAllSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
} from "./subjects.service.js";

export async function listSubjects(req, res, next) {
  try {
    const subjects = await getAllSubjects();

    return res.status(200).json({
      success: true,
      count: subjects.length,
      subjects,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSubject(req, res, next) {
  try {
    const subject = await getSubjectById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    return res.status(200).json({ success: true, subject });
  } catch (error) {
    next(error);
  }
}

export async function createSubjectHandler(req, res, next) {
  try {
    const subject = await createSubject(req.body);

    return res.status(201).json({
      success: true,
      message: "Subject created successfully",
      subject,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateSubjectHandler(req, res, next) {
  try {
    const subject = await updateSubject(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      subject,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteSubjectHandler(req, res, next) {
  try {
    await deleteSubject(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Subject deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}
