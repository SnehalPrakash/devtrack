import { getDBStatus } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

export function healthCheck(_req, res) {
  return sendSuccess(res, 200, {
    status: 'ok',
    db: getDBStatus(),
  });
}
