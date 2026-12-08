import { ApiError } from "./api/client";
import { ErrorTexts } from "./types/types";

export function getApiErrorMessage(err: unknown, text: ErrorTexts): string {
    if (!(err instanceof ApiError)) {
        return text.failed;
    }

    if (err.isNetworkError) {
        return text.network;
    }

    if (err.status === 401 && text.unauthorized) {
        return text.unauthorized;
    }

    return err.message.trim() || text.failed;
}