import axios from 'axios';

/**
 * Every failure in the app becomes one of these, so screens never have to
 * inspect raw Axios errors or guess at the backend's response shape.
 */
export class ApiError extends Error {
  readonly status: number;
  /** Backend error code, when provided. */
  readonly code?: string;
  /** Per-field validation messages, keyed by field name. */
  readonly fieldErrors?: Record<string, string>;
  /** True when the request never reached the server. */
  readonly isNetwork: boolean;

  constructor(params: {
    message: string;
    status: number;
    code?: string;
    fieldErrors?: Record<string, string>;
    isNetwork?: boolean;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors;
    this.isNetwork = params.isNetwork ?? false;
  }
}

const STATUS_MESSAGES: Record<number, string> = {
  400: 'اطلاعات ارسالی معتبر نیست.',
  401: 'نام کاربری یا رمز عبور اشتباه است.',
  403: 'شما به این بخش دسترسی ندارید.',
  404: 'موردی یافت نشد.',
  409: 'این اطلاعات قبلاً ثبت شده است.',
  422: 'اطلاعات ارسالی معتبر نیست.',
  429: 'تعداد درخواست‌ها زیاد بود. کمی صبر کنید.',
  500: 'خطای سرور. لطفاً بعداً تلاش کنید.',
  502: 'سرور در دسترس نیست.',
  503: 'سرور موقتاً در دسترس نیست.',
};

/**
 * NestJS returns either `message: string` or `message: string[]`
 * (the latter from class-validator). Both are handled here.
 */
function extractMessage(data: unknown): {
  message?: string;
  fieldErrors?: Record<string, string>;
} {
  if (!data || typeof data !== 'object') return {};
  const body = data as { message?: unknown; error?: unknown };

  if (typeof body.message === 'string') return { message: body.message };

  if (Array.isArray(body.message)) {
    const list = body.message.filter((m): m is string => typeof m === 'string');
    if (list.length === 0) return {};
    // class-validator messages look like "phone must be a valid number"
    const fieldErrors: Record<string, string> = {};
    for (const item of list) {
      const field = item.split(' ')[0];
      if (field && !fieldErrors[field]) fieldErrors[field] = item;
    }
    return { message: list[0], fieldErrors };
  }

  if (typeof body.error === 'string') return { message: body.error };
  return {};
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      const timedOut = error.code === 'ECONNABORTED';
      return new ApiError({
        status: 0,
        isNetwork: true,
        message: timedOut
          ? 'پاسخی از سرور دریافت نشد. اتصال اینترنت خود را بررسی کنید.'
          : 'اتصال به سرور برقرار نشد. اینترنت خود را بررسی کنید.',
      });
    }

    const status = error.response.status;
    const { message, fieldErrors } = extractMessage(error.response.data);

    return new ApiError({
      status,
      fieldErrors,
      message: message ?? STATUS_MESSAGES[status] ?? 'خطای ناشناخته رخ داد.',
    });
  }

  return new ApiError({ status: 0, message: 'خطای ناشناخته رخ داد.' });
}