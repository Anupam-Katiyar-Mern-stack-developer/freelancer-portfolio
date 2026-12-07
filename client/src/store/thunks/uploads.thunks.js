import * as service from "../../services/uploads.service.js";
import createApiThunk from "./createApiThunk.js";

export const uploadImage = createApiThunk("uploads/uploadImage", service.uploadImage);
export const uploadDocument = createApiThunk("uploads/uploadDocument", service.uploadDocument);
