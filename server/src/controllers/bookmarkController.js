import {
  addBookmark,
  changeBookmarkStatus,
  getBookmarks,
  removeBookmark,
} from '../services/bookmarkService.js';

export async function list(req, res, next) {
  try {
    const items = await getBookmarks(req.user.id);
    res.json({ items });
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const result = await addBookmark(req.user.id, req.validated.issue, req.validated.status);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const result = await changeBookmarkStatus(req.user.id, req.params.id, req.validated.status);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    await removeBookmark(req.user.id, req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
